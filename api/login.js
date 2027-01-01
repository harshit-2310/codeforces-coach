import { randomBytes } from 'node:crypto';
import { CF, configured, cookie, origin, redirect, safe } from '../lib/session.js';

export default safe(async (req, res) => {
  if (!configured()) return redirect(res, '/?login=setup');
  const state = randomBytes(24).toString('base64url');
  res.setHeader('Set-Cookie', cookie(req, 'state', state, 600));
  redirect(res, `${CF}/oauth/authorize?` + new URLSearchParams({
    response_type: 'code', scope: 'openid', client_id: process.env.CF_CLIENT_ID,
    redirect_uri: `${origin(req)}/api/callback`, state,
  }));
});
