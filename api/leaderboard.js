import { query } from '../lib/db.js';
import { configured, json, safe, userId } from '../lib/session.js';
import { weekStart } from '../lib/score.js';

export default safe(async (req, res) => {
  if (!configured()) return json(res, 200, { ready: false, rows: [] });
  const start = weekStart(), id = userId(req);
  const rows = await query(`
    select * from (
      select u.id, u.handle, u.rating, coalesce(s.points, 0) as points, coalesce(s.solved, 0) as solved,
        rank() over (order by coalesce(s.points, 0) desc)::int as place
      from users u left join scores s on s.user_id = u.id and s.week = $1
    ) t where place <= 50 or id = $2
    order by place, lower(handle) limit 100`, [start.toISOString().slice(0, 10), id]);
  json(res, 200, {
    ready: true, resets: start.getTime() + 7 * 864e5,
    rows: rows.map(({ id: rowId, ...r }) => ({ ...r, me: rowId === id })),
  });
});
