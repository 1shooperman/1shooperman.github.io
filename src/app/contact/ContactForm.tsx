'use client';

import Script from 'next/script';
import { FormEvent, useState } from 'react';

const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? '';
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          message: fd.get('message'),
          website: fd.get('website'),
          token: fd.get('cf-turnstile-response'),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <p role="status">Thanks, your message was sent.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
        <input id="name" name="name" required maxLength={100} className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
        <input id="email" name="email" type="email" required maxLength={200} className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
        <textarea id="message" name="message" required maxLength={5000} rows={6} className="w-full border rounded px-3 py-2" />
      </div>
      {/* Honeypot: hidden from users and assistive tech */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="cf-turnstile" data-sitekey={SITE_KEY} />
      <button
        type="submit"
        disabled={status === 'sending'}
        className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 disabled:opacity-50"
      >
        {status === 'sending' ? 'Sending...' : 'Send'}
      </button>
      {status === 'error' && (
        <p role="alert" className="text-red-700">Something went wrong. Please try again.</p>
      )}
    </form>
  );
}
