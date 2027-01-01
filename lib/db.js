import pg from 'pg';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let pool, ready;

// Creates the tables the first time a function runs, so there is no setup step.
export async function query(text, values) {
  if (!url) throw new Error('DATABASE_URL is not set');
  pool ||= new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5000 });
  ready ||= pool.query(`
    create table if not exists users (
      id text primary key,
      handle text not null,
      rating integer,
      joined timestamptz not null default now(),
      synced timestamptz
    );
    create table if not exists scores (
      user_id text not null references users(id) on delete cascade,
      week date not null,
      points integer not null,
      solved integer not null,
      primary key (user_id, week)
    );
    create index if not exists scores_week on scores (week, points desc);
  `).catch(e => { ready = null; throw e; });
  await ready;
  return (await pool.query(text, values)).rows;
}
