import { query } from './db.js';
import { CF } from './session.js';
import { weekScore, weekStart } from './score.js';

async function cf(path) {
  const r = await fetch(`${CF}/api/${path}`, { signal: AbortSignal.timeout(8000) });
  const j = await r.json();
  if (j.status !== 'OK') throw new Error(`Codeforces: ${j.comment}`);
  return j.result;
}

// Scores come from Codeforces, never from the browser, so they can't be faked.
// "synced" is claimed in one statement, so repeated calls can't flood Codeforces.
export async function sync(id) {
  const rows = id
    ? await query(`update users set synced = now() where id = $1 and (synced is null or synced < now() - interval '45 seconds') returning *`, [id])
    : await query(`update users set synced = now() where id = (
        select id from users where synced is null or synced < now() - interval '15 minutes'
        order by synced nulls first limit 1 for update skip locked) returning *`);
  const u = rows[0];
  if (!u) return false;
  const h = encodeURIComponent(u.handle);
  const [info] = await cf(`user.info?handles=${h}`);
  const { points, solved } = weekScore(await cf(`user.status?handle=${h}&from=1&count=5000`), info.rating);
  await query(`update users set rating = $2, handle = $3 where id = $1`, [u.id, info.rating ?? null, info.handle]);
  await query(`insert into scores (user_id, week, points, solved) values ($1, $2, $3, $4)
    on conflict (user_id, week) do update set points = excluded.points, solved = excluded.solved`,
    [u.id, weekStart().toISOString().slice(0, 10), points, solved]);
  return true;
}
