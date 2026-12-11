import { db, handler, HttpError, secretMatches, str } from '../../_lib/core.js';
// Owner-only. Secret arrives in the POST body (from the URL fragment), never in the URL or logs.
export default handler('POST', async (req) => {
  const id = str(req.query.id, 30), secret = str(req.body?.secret, 80);
  const [pub, priv] = await Promise.all([db.collection('challenges_public').doc(id).get(), db.collection('challenges_private').doc(id).get()]);
  if (!pub.exists || !priv.exists || !secretMatches(secret, priv.data()!.ownerHash)) throw new HttpError(403, 'رابط الإدارة غير صالح');
  const action = req.body?.action;
  if (action === 'delete') {
    const ps = await db.collection('participants').where('challengeId', '==', id).get();
    const b = db.batch(); ps.docs.forEach(d => b.delete(d.ref)); b.delete(pub.ref); b.delete(priv.ref); await b.commit(); return { deleted: true };
  }
  if (action === 'settings') {
    const s = req.body?.settings ?? {}; const cur = pub.data()!.settings;
    const settings = { ...cur, leaderboard: typeof s.leaderboard === 'boolean' ? s.leaderboard : cur.leaderboard,
      allowReplay: typeof s.allowReplay === 'boolean' ? s.allowReplay : cur.allowReplay, timer: [0, 15, 30].includes(s.timer) ? s.timer : cur.timer,
      expiresInDays: Math.min(Math.max(Number(s.expiresInDays) || cur.expiresInDays, 1), 365) };
    await pub.ref.update({ settings, expiresAt: pub.data()!.createdAt + settings.expiresInDays * 864e5 });
  }
  const snap = await db.collection('participants').where('challengeId', '==', id).limit(500).get();
  const fin = snap.docs.map(d => d.data()).filter(p => p.finished).sort((a, b) => b.score - a.score);
  const p = (await pub.ref.get()).data()!;
  return { creatorName: p.creatorName, createdAt: p.createdAt, expiresAt: p.expiresAt, settings: p.settings, total: fin.length,
    average: fin.length ? Math.round(fin.reduce((s, x) => s + x.score, 0) / fin.length) : 0,
    results: fin.map(x => ({ nickname: x.nickname, avatar: x.avatar, score: x.score, correct: x.score / 10, at: x.finishedAt })) };
});
