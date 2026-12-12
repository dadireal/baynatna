import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
import create from './api/challenges/index'; import getOne from './api/challenges/[id]'; import answer from './api/challenges/[id]/answer';
import board from './api/challenges/[id]/leaderboard'; import manage from './api/challenges/[id]/manage'; import join_ from './api/participants/index'; import admin from './api/admin/index';
const DIST = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const routes: [string, RegExp, (req: any, res: any) => Promise<unknown>][] = [
  ['GET', /^\/api\/challenges$/, create], ['POST', /^\/api\/challenges$/, create], ['GET', /^\/api\/challenges\/([\w-]+)$/, getOne], ['POST', /^\/api\/challenges\/([\w-]+)\/answer$/, answer],
  ['GET', /^\/api\/challenges\/([\w-]+)\/leaderboard$/, board], ['POST', /^\/api\/challenges\/([\w-]+)\/manage$/, manage], ['POST', /^\/api\/participants$/, join_], ['POST', /^\/api\/admin$/, admin]];
http.createServer(async (req, res: any) => {
  const url = new URL(req.url ?? '/', 'http://x'); const path = url.pathname;
  res.status = (n: number) => { res.statusCode = n; return res; };
  res.json = (o: unknown) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  if (path.startsWith('/api/')) {
    const r = routes.find(([m, re]) => re.test(path) && (m === req.method || true));
    if (!r) return res.status(404).json({ error: 'مش موجود' });
    let raw = ''; for await (const ch of req) { raw += ch; if (raw.length > 200_000) return res.status(413).json({ error: 'الطلب كبير بزيادة' }); }
    try { (req as any).body = raw ? JSON.parse(raw) : {}; } catch { return res.status(400).json({ error: 'البيانات مش مضبوطة' }); }
    (req as any).query = { ...Object.fromEntries(url.searchParams), id: path.match(r[1])?.[1] };
    return r[2](req, res);
  }
  const safe = normalize(path).replace(/^(\.\.[/\\])+/, ''); let file = join(DIST, safe);
  let buf: Buffer; try { buf = await readFile(file); } catch { file = join(DIST, 'index.html'); buf = await readFile(file); }
  res.setHeader('Content-Type', MIME[extname(file)] ?? 'application/octet-stream');
  res.setHeader('Cache-Control', file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'); res.end(buf);
}).listen(Number(process.env.PORT) || 3000, '0.0.0.0', () => console.log('baynatna listening'));
