import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { db, handler, HttpError, str } from '../_lib/core.js';

const safeEq = (a: string, b: string): boolean => {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return ha.length === hb.length && timingSafeEqual(ha, hb);
};

const signToken = (username: string, secret: string): string => {
  const payload = Buffer.from(
    JSON.stringify({ sub: username, exp: Date.now() + 7 * 864e5 })
  ).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
};

const verifyToken = (authHeader: unknown, secret: string): string => {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    throw new HttpError(401, 'انتهت جلسة الأدمن، سجل دخول مرة ثانية');
  }
  const token = authHeader.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) {
    throw new HttpError(401, 'انتهت جلسة الأدمن، سجل دخول مرة ثانية');
  }
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEq(sig, expected)) {
    throw new HttpError(401, 'انتهت جلسة الأدمن، سجل دخول مرة ثانية');
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof data?.sub !== 'string' || typeof data?.exp !== 'number' || data.exp <= Date.now()) {
      throw new Error('expired');
    }
    return data.sub;
  } catch {
    throw new HttpError(401, 'انتهت جلسة الأدمن، سجل دخول مرة ثانية');
  }
};

export default handler('POST', async (req) => {
  const adminPass = process.env.ADMIN_PASSWORD;
  if (!adminPass) {
    throw new HttpError(503, 'حساب الأدمن مش مفعّل بعد');
  }
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const action = req.body?.action;

  if (action === 'login') {
    const username = str(req.body?.username, 60);
    const password = str(req.body?.password, 120);
    if (!safeEq(username, adminUser) || !safeEq(password, adminPass)) {
      throw new HttpError(401, 'اسم المستخدم أو كلمة المرور غلط');
    }
    return { token: signToken(adminUser, adminPass), username: adminUser };
  }

  verifyToken(req.headers.authorization, adminPass);

  if (action === 'list') {
    const now = Date.now();
    const [chSnap, pSnap] = await Promise.all([
      db.collection('challenges_public').limit(500).get(),
      db.collection('participants').limit(1000).get(),
    ]);

    const byChallenge = new Map<
      string,
      Array<{ id: string; nickname: string; avatar: string; score: number; at: number }>
    >();

    for (const d of pSnap.docs) {
      const p = d.data();
      if (!p || !p.finished || typeof p.score !== 'number' || typeof p.challengeId !== 'string') continue;
      const list = byChallenge.get(p.challengeId) ?? [];
      list.push({
        id: d.id,
        nickname: String(p.nickname ?? ''),
        avatar: String(p.avatar ?? 'p1'),
        score: p.score,
        at: typeof p.finishedAt === 'number' ? p.finishedAt : 0,
      });
      byChallenge.set(p.challengeId, list);
    }

    for (const list of byChallenge.values()) {
      list.sort((a, b) => b.score - a.score || a.at - b.at);
    }

    const challenges = chSnap.docs
      .map((d) => {
        const c = d.data() ?? {};
        const expiresAt = typeof c.expiresAt === 'number' ? c.expiresAt : 0;
        const createdAt = typeof c.createdAt === 'number' ? c.createdAt : 0;
        const rows = byChallenge.get(d.id) ?? [];
        return {
          id: d.id,
          creatorName: String(c.creatorName ?? ''),
          avatar: String(c.avatar ?? 'p1'),
          createdAt,
          expiresAt,
          expired: expiresAt <= now,
          hiddenFromHome: !!c.hiddenFromHome,
          pinned: !!c.pinned,
          leaderboardEnabled: c.settings?.leaderboard !== false,
          totalPlayers: rows.length,
          rows,
        };
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);

    return { challenges };
  }

  if (action === 'update_challenge') {
    const id = str(req.body?.id, 30);
    const ref = db.collection('challenges_public').doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpError(404, 'التحدي مش موجود');

    const patch: Record<string, unknown> = {};
    if (req.body?.creatorName !== undefined) {
      patch.creatorName = str(req.body.creatorName, 24);
    }
    if (typeof req.body?.hiddenFromHome === 'boolean') {
      patch.hiddenFromHome = req.body.hiddenFromHome;
    }
    if (typeof req.body?.pinned === 'boolean') {
      patch.pinned = req.body.pinned;
    }
    if (Object.keys(patch).length > 0) {
      await ref.update(patch);
    }
    return { ok: true, id };
  }

  if (action === 'delete_challenge') {
    const id = str(req.body?.id, 30);
    const ps = await db.collection('participants').where('challengeId', '==', id).get();
    const b = db.batch();
    ps.docs.forEach((d) => b.delete(d.ref));
    b.delete(db.collection('challenges_public').doc(id));
    b.delete(db.collection('challenges_private').doc(id));
    await b.commit();
    return { deleted: true, id };
  }

  if (action === 'delete_participant') {
    const participantId = str(req.body?.participantId, 40);
    const pRef = db.collection('participants').doc(participantId);
    const pSnap = await pRef.get();
    if (!pSnap.exists) throw new HttpError(404, 'المشارك مش موجود');
    await pRef.remove();
    return { deleted: true, participantId };
  }

  if (action === 'cleanup_expired') {
    const now = Date.now();
    const chSnap = await db.collection('challenges_public').limit(500).get();
    const expiredDocs = chSnap.docs.filter((d) => {
      const c = d.data();
      return typeof c?.expiresAt === 'number' && c.expiresAt <= now;
    });
    if (expiredDocs.length > 0) {
      const b = db.batch();
      const partSnaps = await Promise.all(
        expiredDocs.map((d) => db.collection('participants').where('challengeId', '==', d.id).get())
      );
      for (let i = 0; i < expiredDocs.length; i++) {
        partSnaps[i].docs.forEach((p) => b.delete(p.ref));
        b.delete(expiredDocs[i].ref);
        b.delete(db.collection('challenges_private').doc(expiredDocs[i].id));
      }
      await b.commit();
    }
    return { deletedCount: expiredDocs.length };
  }

  throw new HttpError(400, 'الأمر مش معروف');
});
