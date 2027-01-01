import { query } from '../lib/db.js';
import { configured, cookie, json, safe, userId } from '../lib/session.js';

// GET: who is logged in. POST: log out. DELETE: leave the leaderboard and erase stored data.
export default safe(async (req, res) => {
  if (!configured()) return json(res, 200, { ready: false, user: null });
  const id = userId(req);
  if (req.method === 'GET') {
    const [u] = id ? await query('select handle from users where id = $1', [id]) : [];
    return json(res, 200, { ready: true, user: u || null });
  }
  if (req.method !== 'POST' && req.method !== 'DELETE') return json(res, 405, { error: 'Not allowed' });
  if (req.method === 'DELETE') {
    if (!id) return json(res, 401, { error: 'Log in first.' });
    await query('delete from users where id = $1', [id]);
  }
  res.setHeader('Set-Cookie', cookie(req, 'session', '', 0));
  json(res, 200, { ok: true });
});
