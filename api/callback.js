import { query } from '../lib/db.js';
import { CF, cookie, cookies, origin, redirect, safe, secret, sessionCookie, verifyIdToken } from '../lib/session.js';

export default safe(async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams, clear = cookie(req, 'state', '', 0);
  const fail = why => { res.setHeader('Set-Cookie', clear); redirect(res, `/?login=${why}`); };
  if (q.get('error')) return fail('cancelled');
  const state = cookies(req).state;
  if (!state || state !== q.get('state') || !q.get('code')) return fail('failed');
  let who;
  try {
    const r = await fetch(`${CF}/oauth/token`, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({
        grant_type: 'authorization_code', code: q.get('code'), redirect_uri: `${origin(req)}/api/callback`,
        client_id: process.env.CF_CLIENT_ID, client_secret: secret(),
      }),
    });
    if (!r.ok) throw new Error(`Token endpoint answered ${r.status}`);
    who = verifyIdToken((await r.json()).id_token);
  } catch (e) { console.error('Login failed:', e.message); return fail('failed'); }
  await query(`insert into users (id, handle, rating) values ($1, $2, $3)
    on conflict (id) do update set handle = excluded.handle, rating = excluded.rating`,
    [String(who.sub), who.handle, Number.isInteger(who.rating) ? who.rating : null]);
  res.setHeader('Set-Cookie', [clear, sessionCookie(req, String(who.sub))]);
  redirect(res, '/');
});
