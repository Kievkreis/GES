// Password gate for the whole deployment. Runs on Vercel before any file is
// served, so the prototype is never sent to a visitor who has not signed in.
// The password lives in the DEMO_PASSWORD environment variable, not in the repo.

export const config = { matcher: '/((?!_vercel/).*)' };

const COOKIE = 've_gate';
const DAYS = 14;

async function token(password) {
  const data = new TextEncoder().encode(`visit-engage:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const page = (message = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta property="og:title" content="Visit Engage · working concept"><meta property="og:description" content="Password-protected prototype for the UX workshop."><meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#123D1D"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>Visit Engage · working concept</title>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;display:grid;place-items:center;font-family:Geist,system-ui,sans-serif;color:#16181D;background:#ECEDF0;padding:24px}
form{width:min(380px,100%);background:#fff;border:1px solid rgba(22,24,29,.08);border-radius:28px;padding:28px;display:grid;gap:14px;box-shadow:0 30px 70px -36px rgba(36,44,66,.45)}
i{width:44px;height:44px;border-radius:14px;background:#16181D;color:#fff;display:grid;place-items:center;font:600 20px Geist,sans-serif;font-style:normal}
h1{font:600 27px/1.1 Geist,sans-serif;letter-spacing:-.03em;margin-top:6px}p{color:rgba(22,24,29,.62);font-size:14.5px;line-height:1.45}
label{font-size:12.5px;font-weight:500;color:rgba(22,24,29,.62);display:grid;gap:6px;margin-top:6px}
input{height:50px;border-radius:14px;border:1px solid rgba(22,24,29,.14);background:#fff;padding:0 14px;font:inherit;font-size:16px;color:#16181D}
input:focus-visible,button:focus-visible{outline:2px solid #FF5A36;outline-offset:2px}
button{height:50px;border-radius:14px;border:0;background:#16181D;color:#fff;font:600 15px Geist,sans-serif;cursor:pointer}
.e{color:#B3260E;font-weight:500;font-size:13.5px}</style></head><body>
<form method="post" action="/__enter"><i>VE</i><h1>Visit Engage</h1><p>Working concept for the UX workshop. Enter the password you were given to open it.</p>
<label>Password<input type="password" name="password" autocomplete="current-password" autofocus required></label>
${message ? `<span class="e" role="alert">${message}</span>` : ''}<button type="submit">Open the prototype</button></form></body></html>`;

const gate = (message, status = 401) =>
  new Response(page(message), { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

export default async function middleware(request) {
  const password = process.env.DEMO_PASSWORD;
  if (!password) return gate('This preview has no password configured yet.', 503);
  const expected = await token(password);
  const url = new URL(request.url);

  if (url.pathname === '/__enter' && request.method === 'POST') {
    const form = await request.formData();
    if (form.get('password') !== password) return gate('That password didn’t match. Try again.');
    return new Response(null, {
      status: 303,
      headers: {
        location: '/',
        'set-cookie': `${COOKIE}=${expected}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  if (['/og.png', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png', '/favicon.ico'].includes(url.pathname)) return new Response(null, { headers: { 'x-middleware-next': '1' } });
  const cookies = request.headers.get('cookie') || '';
  const ok = cookies.split(/;\s*/).some((c) => c === `${COOKIE}=${expected}`);
  if (!ok) return gate();
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
