import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import pg from 'pg';
import type { VercelRequest, VercelResponse } from '@vercel/node';
// Postgres (JSONB) store exposing the small Firestore-like surface the handlers use.
const dbUrl = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
const pool = dbUrl
  ? new pg.Pool({
      connectionString: dbUrl,
      max: Number(process.env.PG_POOL_MAX) || 5,
      ssl: !/localhost|127\.0\.0\.1/.test(dbUrl) ? { rejectUnauthorized: false } : undefined,
    })
  : null;
let init: Promise<unknown> | null = null;
const getPool = () => {
  if (!pool) throw new HttpError(503, 'قاعدة البيانات لسه مش متوصلة على Vercel');
  return pool;
};
const ready = () => {
  const p = getPool();
  return (init ??= p
    .query('CREATE TABLE IF NOT EXISTS docs (coll text NOT NULL, id text NOT NULL, data jsonb NOT NULL, PRIMARY KEY (coll, id))')
    .catch((e) => {
      init = null;
      throw e;
    }));
};
type Q = { query: (t: string, v?: unknown[]) => Promise<pg.QueryResult> };
export interface Snap { exists: boolean; id: string; ref: Ref; data(): any }
const snap = (ref: Ref, data: any): Snap => ({ exists: data !== undefined, id: ref.id, ref, data: () => data });
export class Ref {
  constructor(public coll: string, public id: string) {}
  async get(q?: Q, lock = false): Promise<Snap> {
    await ready();
    const runner = q ?? getPool();
    const r = await runner.query(`SELECT data FROM docs WHERE coll=$1 AND id=$2${lock ? ' FOR UPDATE' : ''}`, [this.coll, this.id]);
    return snap(this, r.rows[0]?.data);
  }
  async set(d: object, q?: Q) {
    await ready();
    const runner = q ?? getPool();
    await runner.query('INSERT INTO docs(coll,id,data) VALUES($1,$2,$3) ON CONFLICT (coll,id) DO UPDATE SET data=EXCLUDED.data', [
      this.coll,
      this.id,
      JSON.stringify(d),
    ]);
  }
  async update(p: object, q?: Q) {
    await ready();
    const runner = q ?? getPool();
    await runner.query('UPDATE docs SET data = data || $3::jsonb WHERE coll=$1 AND id=$2', [this.coll, this.id, JSON.stringify(p)]);
  }
  async remove(q?: Q) {
    await ready();
    const runner = q ?? getPool();
    await runner.query('DELETE FROM docs WHERE coll=$1 AND id=$2', [this.coll, this.id]);
  }
}
class Query {
  private w: [string, string][] = []; private n = 1000;
  constructor(private coll: string) {}
  where(f: string, _op: '==', v: unknown) { if (!/^\w+$/.test(f)) throw new Error('bad field'); this.w.push([f, String(v)]); return this; }
  limit(n: number) { this.n = n; return this; }
  async get() {
    await ready();
    const conds = this.w.map(([f], i) => `data->>'${f}' = $${i + 2}`).join(' AND ');
    const r = await getPool().query(`SELECT id, data FROM docs WHERE coll=$1${conds ? ' AND ' + conds : ''} LIMIT ${Math.min(this.n, 1000)}`, [
      this.coll,
      ...this.w.map((x) => x[1]),
    ]);
    const docs = r.rows.map((x) => snap(new Ref(this.coll, x.id), x.data));
    return { docs, empty: docs.length === 0 };
  }
}
export const db = {
  collection: (c: string) => ({
    doc: (id: string) => new Ref(c, id),
    where: (f: string, o: '==', v: unknown) => new Query(c).where(f, o, v),
    limit: (n: number) => new Query(c).limit(n),
    get: () => new Query(c).get(),
  }),
  batch() {
    const ops: ((q: Q) => Promise<void>)[] = [];
    return {
      set: (r: Ref, d: object) => {
        ops.push((q) => r.set(d, q));
      },
      delete: (r: Ref) => {
        ops.push((q) => r.remove(q));
      },
      commit: () =>
        db.runTransaction(async (t) => {
          for (const o of ops) await o((t as any).c);
        }),
    };
  },
  async runTransaction<T>(fn: (t: { get(r: Ref): Promise<Snap>; update(r: Ref, p: object): void }) => Promise<T>): Promise<T> {
    await ready();
    const c = await getPool().connect();
    const pending: Promise<void>[] = [];
    try {
      await c.query('BEGIN');
      const t = {
        c,
        get: (r: Ref) => r.get(c, true),
        update: (r: Ref, p: object) => {
          pending.push(r.update(p, c));
        },
      };
      const out = await fn(t as any);
      await Promise.all(pending);
      await c.query('COMMIT');
      return out;
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {});
      throw e;
    } finally {
      c.release();
    }
  },
};
export const newId = (n = 9) => randomBytes(n).toString('base64url');
export const sha = (s: string) => createHash('sha256').update(s).digest();
export const hashSecret = (s: string) => sha(s).toString('hex');
export const secretMatches = (given: string, hex: string) => {
  const a = sha(given), b = Buffer.from(hex, 'hex'); return a.length === b.length && timingSafeEqual(a, b); };
const hits = new Map<string, number[]>();
export function limited(req: VercelRequest, key: string, max = 40, ms = 60_000) {
  const ip = String(req.headers['x-forwarded-for'] ?? 'x').split(',')[0].trim();
  const k = key + ip, now = Date.now(), l = (hits.get(k) ?? []).filter(t => now - t < ms);
  l.push(now); hits.set(k, l); return l.length > max;
}
export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export const str = (v: unknown, max: number, min = 1) => {
  if (typeof v !== 'string') throw new HttpError(400, 'البيانات مش مضبوطة');
  const s = v.trim(); if (s.length < min || s.length > max) throw new HttpError(400, 'البيانات مش مضبوطة'); return s; };
export function handler(method: string | string[], fn: (req: VercelRequest, res: VercelResponse) => Promise<unknown>) {
  return async (req: VercelRequest, res: VercelResponse) => {
    try {
      if (Array.isArray(method) ? !method.includes(req.method ?? '') : req.method !== method) throw new HttpError(405, 'الطريقة هذي مش مسموحة');
      if (limited(req, (req.url ?? '').split('?')[0].replace(/[\w-]{10,}/g, ':id'))) throw new HttpError(429, 'محاولات كثير، جرّب بعد شوي');
      res.status(200).json(await fn(req, res));
    } catch (e) {
      if (!(e instanceof HttpError)) console.error('api error:', (e as Error).message);
      const s = e instanceof HttpError ? e.status : 500;
      res.status(s).json({ error: e instanceof HttpError ? e.message : 'صار خطأ مش متوقع' });
    }
  };
}
export async function loadPublic(id: string) {
  const d = await db.collection('challenges_public').doc(id).get();
  if (!d.exists) throw new HttpError(404, 'التحدي مش موجود');
  const c = d.data(); if (c.expiresAt < Date.now()) throw new HttpError(410, 'التحدي خلصت صلاحيته');
  return c;
}
