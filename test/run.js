// Runs the API against a test database and a stand-in for Codeforces.
// Usage: TEST_DATABASE_URL=postgres://... npm test   (use an empty database: its tables are wiped)
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import http from 'node:http';
import { pointsFor, weekScore, weekStart } from '../lib/score.js';
import { serve } from './dev.js';

// Scoring
assert.equal(weekStart(Date.UTC(2027, 0, 1, 12)).toISOString(), '2026-12-28T00:00:00.000Z');
assert.equal(weekStart(Date.UTC(2027, 0, 4)).toISOString(), '2027-01-04T00:00:00.000Z');
assert.equal(weekStart(Date.UTC(2027, 0, 3, 23, 59)).toISOString(), '2026-12-28T00:00:00.000Z');
assert.deepEqual([pointsFor(800, 756), pointsFor(1000, 756), pointsFor(3500, 800), pointsFor(800, 3000), pointsFor(800, null)], [10, 14, 30, 1, 10]);
const now = Date.UTC(2027, 0, 1, 12), t = now / 1000;
const sub = (name, rating, at, verdict = 'OK', extra = {}) => ({ verdict, creationTimeSeconds: at, problem: { contestId: 1, index: 'A', name, rating, ...extra }, author: { members: [{}] } });
const team = { ...sub('Team', 800, t), author: { members: [{}, {}] } };
assert.deepEqual(weekScore([sub('a', 800, t), sub('a', 800, t - 5), sub('b', 1000, t), sub('c', 800, t, 'WRONG_ANSWER'), sub('old', 800, t), sub('old', 800, t - 30 * 86400), sub('gym', 800, t, 'OK', { contestId: 100001 }), sub('new', undefined, t), team], 756, now), { points: 34, solved: 3 });

// Stand-in Codeforces
const SECRET = 'test-secret', base = 'http://localhost:4701', site = 'http://localhost:4700';
const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url');
const sign = (c, key = SECRET, alg = 'HS256') => { const m = `${b64({ alg })}.${b64(c)}`; return `${m}.${createHmac('sha256', key).update(m).digest('base64url')}`; };
const claims = (sub, handle, o = {}) => ({ iss: base, aud: 'test-client', sub, handle, rating: 756, exp: Date.now() / 1000 + 600, ...o });
const tokens = {
  alice: sign(claims('1', 'alice')), bob: sign(claims('2', '<b>bob</b>')), forged: sign(claims('1', 'alice'), 'wrong'),
  expired: sign(claims('1', 'alice', { exp: 1 })), audience: sign(claims('1', 'alice', { aud: 'other' })), none: sign(claims('1', 'alice'), SECRET, 'none'),
};
let calls = 0;
const solves = { alice: [sub('a', 800, Date.now() / 1000), sub('b', 1000, Date.now() / 1000)], '<b>bob</b>': [sub('a', 800, Date.now() / 1000)] };
const fake = http.createServer(async (req, res) => {
  const u = new URL(req.url, base); let body = ''; for await (const c of req) body += c;
  const send = (x, s = 200) => { res.statusCode = s; res.end(JSON.stringify(x)); };
  if (u.pathname === '/oauth/token') {
    const p = new URLSearchParams(body);
    assert.equal(p.get('redirect_uri'), `${site}/api/callback`);
    return p.get('client_secret') === SECRET && tokens[p.get('code')] ? send({ id_token: tokens[p.get('code')] }) : send({}, 400);
  }
  calls++;
  if (u.pathname === '/api/user.info') return send({ status: 'OK', result: [{ handle: u.searchParams.get('handles'), rating: 756 }] });
  if (u.pathname === '/api/user.status') return send({ status: 'OK', result: solves[u.searchParams.get('handle')] });
  send({}, 404);
}).listen(4701);

Object.assign(process.env, { CF_BASE: base, CF_CLIENT_ID: 'test-client', CF_CLIENT_SECRET: SECRET, DATABASE_URL: process.env.TEST_DATABASE_URL });
const { query } = await import('../lib/db.js');
await query('delete from users');
const app = await serve(4700);
const go = (path, o = {}) => fetch(site + path, { redirect: 'manual', ...o });
const jar = r => r.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ');
async function login(code) {
  const a = await go('/api/login'), state = new URL(a.headers.get('location')).searchParams.get('state');
  return go(`/api/callback?code=${code}&state=${state}`, { headers: { cookie: jar(a) } });
}
for (const bad of ['forged', 'expired', 'audience', 'none', 'missing']) {
  const r = await login(bad); assert.equal(r.headers.get('location'), '/?login=failed', bad); assert.equal(jar(r), '', bad);
}
assert.equal((await go('/api/callback?code=alice&state=x')).headers.get('location'), '/?login=failed');
assert.equal((await query('select * from users')).length, 0);

const r = await login('alice'), alice = { cookie: jar(r) }, bob = { cookie: jar(await login('bob')) };
assert.equal(r.headers.get('location'), '/');
assert.match(r.headers.getSetCookie().join(), /session=.*HttpOnly; SameSite=Lax/);
assert.equal((await (await go('/api/me', { headers: alice })).json()).user.handle, 'alice');
assert.equal((await (await go('/api/me', { headers: { cookie: alice.cookie.slice(0, -2) + 'xx' } })).json()).user, null);
const sync = h => go('/api/sync', { method: 'POST', headers: h }).then(r => r.json());
assert.equal((await sync(alice)).updated, true);
assert.equal((await sync({})).updated, true);   // a visitor refreshes bob, the stalest
calls = 0; assert.equal((await sync(alice)).updated, false); assert.equal(calls, 0); // throttled
const lb = await (await go('/api/leaderboard', { headers: alice })).json();
assert.deepEqual(lb.rows, [
  { handle: 'alice', rating: 756, points: 24, solved: 2, place: 1, me: true },
  { handle: '<b>bob</b>', rating: 756, points: 10, solved: 1, place: 2, me: false }]);
assert.equal((await go('/api/sync')).status, 405);
assert.equal((await go('/api/me', { method: 'DELETE' })).status, 401);
assert.equal((await go('/api/me', { method: 'DELETE', headers: bob })).status, 200);
assert.equal((await query('select * from scores')).length, 1);
console.log('All API tests passed');
if (process.env.KEEP) console.log(alice.cookie); else process.exit();
