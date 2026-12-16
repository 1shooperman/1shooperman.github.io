/** @jest-environment node */
import worker from '../index';

const env = {
  TURNSTILE_SECRET: 'secret',
  RESEND_API_KEY: 'rk',
  ALLOWED_ORIGIN: 'https://brandonshoop.com',
  TO_EMAIL: 'to@example.com',
  FROM_EMAIL: 'from@example.com',
};

const valid = { name: 'Ann', email: 'ann@example.com', message: 'Hi', token: 't', website: '' };

function req(body: unknown, init: { method?: string; origin?: string | null } = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const origin = init.origin === undefined ? env.ALLOWED_ORIGIN : init.origin;
  if (origin) headers.Origin = origin;
  return new Request('https://worker.example.com/', {
    method: init.method ?? 'POST',
    headers,
    body: init.method === 'OPTIONS' || init.method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}

let fetchMock: jest.Mock;

function mockUpstream(turnstile: object = { success: true, hostname: 'brandonshoop.com' }, resendOk = true) {
  fetchMock.mockImplementation(async (url: string) =>
    url.includes('turnstile')
      ? new Response(JSON.stringify(turnstile))
      : new Response('{}', { status: resendOk ? 200 : 500 }),
  );
}

beforeEach(() => {
  fetchMock = jest.fn();
  global.fetch = fetchMock as unknown as typeof fetch;
});

describe('contact worker', () => {
  it('answers CORS preflight for the allowed origin', async () => {
    const res = await worker.fetch(req(null, { method: 'OPTIONS' }), env);
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(env.ALLOWED_ORIGIN);
  });

  it('rejects non-POST methods', async () => {
    const res = await worker.fetch(req(null, { method: 'GET' }), env);
    expect(res.status).toBe(405);
  });

  it('rejects a wrong or missing origin', async () => {
    expect((await worker.fetch(req(valid, { origin: 'https://evil.example' }), env)).status).toBe(403);
    expect((await worker.fetch(req(valid, { origin: null }), env)).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects malformed JSON', async () => {
    const res = await worker.fetch(req('{nope'), env);
    expect(res.status).toBe(400);
  });

  it.each([
    ['missing token', { ...valid, token: undefined }],
    ['blank name', { ...valid, name: '  ' }],
    ['blank message', { ...valid, message: '' }],
    ['bad email', { ...valid, email: 'not-an-email' }],
    ['non-string field', { ...valid, name: 5 }],
    ['oversized message', { ...valid, message: 'x'.repeat(5001) }],
    ['oversized name', { ...valid, name: 'x'.repeat(101) }],
  ])('rejects invalid input: %s', async (_label, body) => {
    const res = await worker.fetch(req(body), env);
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('silently succeeds on a filled honeypot without calling upstream', async () => {
    const res = await worker.fetch(req({ ...valid, website: 'http://spam' }), env);
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects when Turnstile verification fails', async () => {
    mockUpstream({ success: false });
    const res = await worker.fetch(req(valid), env);
    expect(res.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects when the Turnstile hostname does not match', async () => {
    mockUpstream({ success: true, hostname: 'other.example' });
    const res = await worker.fetch(req(valid), env);
    expect(res.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends the email on success', async () => {
    mockUpstream();
    const res = await worker.fetch(req(valid), env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer rk');
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({ to: env.TO_EMAIL, from: env.FROM_EMAIL, reply_to: valid.email });
    expect(sent.text).toContain('Hi');
  });

  it('strips newlines from the subject (header injection)', async () => {
    mockUpstream();
    await worker.fetch(req({ ...valid, name: 'Ann\r\nBcc: x@evil.example' }), env);
    const sent = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(sent.subject).not.toMatch(/[\r\n]/);
  });

  it('returns 502 when the email provider fails', async () => {
    mockUpstream(undefined, false);
    const res = await worker.fetch(req(valid), env);
    expect(res.status).toBe(502);
  });
});
