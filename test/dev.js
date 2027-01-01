// Serves public/ and api/ locally, the way Vercel does.
import http from 'node:http';
import { readFile } from 'node:fs/promises';

export const serve = port => new Promise(ok => {
  const s = http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname, api = path.match(/^\/api\/([a-z]+)$/);
    req.headers['x-forwarded-proto'] = 'http';
    if (api) { try { return await (await import(`../api/${api[1]}.js`)).default(req, res); } catch { res.statusCode = 404; return res.end(); } }
    if (path !== '/') { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(await readFile(new URL('../public/index.html', import.meta.url)));
  }).listen(port, () => ok(s));
});
