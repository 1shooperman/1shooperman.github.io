// Cloudflare Worker: verifies a Turnstile token, then sends the message via Resend.
// Deploy from this directory: `npx wrangler deploy`.
// Secrets: `npx wrangler secret put TURNSTILE_SECRET` and `... RESEND_API_KEY`.

interface Env {
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  ALLOWED_ORIGIN: string;
  TO_EMAIL: string;
  FROM_EMAIL: string;
}

const MAX = { name: 100, email: 200, message: 5000 };

function json(body: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin,
      Vary: 'Origin',
    },
  });
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = env.ALLOWED_ORIGIN;

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          Vary: 'Origin',
        },
      });
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);
    if (request.headers.get('Origin') !== origin) return json({ error: 'Forbidden' }, 403, origin);

    let data: Record<string, unknown>;
    try {
      data = await request.json();
    } catch {
      return json({ error: 'Invalid JSON' }, 400, origin);
    }

    // Honeypot: bots fill this, humans never see it. Pretend success.
    if (typeof data.website === 'string' && data.website !== '') return json({ ok: true }, 200, origin);

    const { name, email, message, token } = data;
    if (
      typeof name !== 'string' || typeof email !== 'string' ||
      typeof message !== 'string' || typeof token !== 'string' ||
      !name.trim() || !message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      name.length > MAX.name || email.length > MAX.email || message.length > MAX.message
    ) {
      return json({ error: 'Invalid input' }, 400, origin);
    }

    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    });
    const result = (await verify.json()) as { success: boolean; hostname?: string };
    if (!result.success || result.hostname !== new URL(origin).hostname) {
      return json({ error: 'Verification failed' }, 403, origin);
    }

    const send = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: env.TO_EMAIL,
        reply_to: email,
        subject: `Contact form: ${name.replace(/[\r\n]+/g, ' ').slice(0, 80)}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
    });
    if (!send.ok) return json({ error: 'Could not send message' }, 502, origin);

    return json({ ok: true }, 200, origin);
  },
};

export default worker;
