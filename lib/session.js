import { createHmac, timingSafeEqual } from 'node:crypto';

export const CF = process.env.CF_BASE || 'https://codeforces.com';
export const secret = () => process.env.CF_CLIENT_SECRET;
export const configured = () => Boolean(process.env.CF_CLIENT_ID && secret() && (process.env.DATABASE_URL || process.env.POSTGRES_URL));

const MONTH = 30 * 24 * 3600;
const mac = (key, text) => createHmac('sha256', key).update(text).digest('base64url');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
// A separate key for our own cookies, derived from the client secret.
const cookieKey = () => mac(secret(), 'codeforces-coach session v1');

export function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(p => p.length === 2));
}
export function cookie(req, name, value, seconds) {
  const https = (req.headers['x-forwarded-proto'] || 'https').split(',')[0] === 'https';
  return `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${https ? '; Secure' : ''}`;
}
export function sessionCookie(req, id) {
  const body = Buffer.from(JSON.stringify({ id, exp: Math.floor(Date.now() / 1000) + MONTH })).toString('base64url');
  return cookie(req, 'session', `${body}.${mac(cookieKey(), body)}`, MONTH);
}
export function userId(req) {
  if (!secret()) return null;
  const [body, sig] = (cookies(req).session || '').split('.');
  if (!body || !sig || !same(sig, mac(cookieKey(), body))) return null;
  const { id, exp } = JSON.parse(Buffer.from(body, 'base64url'));
  return exp > Date.now() / 1000 ? id : null;
}

// Codeforces signs ID tokens with HS256, using the client secret as the key.
export function verifyIdToken(token) {
  const [head, body, sig] = String(token).split('.');
  if (!head || !body || !sig) throw new Error('Malformed ID token');
  if (JSON.parse(Buffer.from(head, 'base64url')).alg !== 'HS256') throw new Error('Unexpected algorithm');
  if (!same(sig, mac(secret(), `${head}.${body}`))) throw new Error('Bad signature');
  const c = JSON.parse(Buffer.from(body, 'base64url'));
  if (c.iss !== CF) throw new Error('Wrong issuer');
  if (![].concat(c.aud).includes(process.env.CF_CLIENT_ID)) throw new Error('Wrong audience');
  if (!(c.exp > Date.now() / 1000)) throw new Error('Expired');
  if (!c.sub || !c.handle) throw new Error('Missing claims');
  return c;
}

export const origin = req => `${(req.headers['x-forwarded-proto'] || 'https').split(',')[0]}://${req.headers['x-forwarded-host'] || req.headers.host}`;
export function redirect(res, to) { res.statusCode = 302; res.setHeader('Location', to); res.end(); }
export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}
// Wraps a handler so an unexpected failure is logged and never leaks details.
export const safe = fn => async (req, res) => {
  try { await fn(req, res); } catch (e) { console.error(e); json(res, 500, { error: 'Something went wrong. Try again in a minute.' }); }
};
