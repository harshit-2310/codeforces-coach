import { configured, json, safe, userId } from '../lib/session.js';
import { sync } from '../lib/sync.js';

// Updates the caller's score, or whoever was updated longest ago.
export default safe(async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Not allowed' });
  if (!configured()) return json(res, 200, { updated: false });
  const id = userId(req);
  let updated = false;
  try { updated = (id && await sync(id)) || await sync(); } catch (e) { console.error('Sync failed:', e.message); }
  json(res, 200, { updated });
});
