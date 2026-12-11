import { db, handler, HttpError, loadPublic, str } from '../../_lib/core.js';
export default handler('GET', async (req) => {
  const id = str(req.query.id, 30); const c = await loadPublic(id);
  if (!c.settings.leaderboard) throw new HttpError(403, 'لوحة الصدارة غير مفعلة');
  const s = await db.collection('participants').where('challengeId', '==', id).limit(500).get();
  const rows = s.docs.map(d => d.data()).filter(p => p.finished)
    .map(p => ({ nickname: p.nickname, avatar: p.avatar, score: p.score as number, at: p.finishedAt as number }))
    .sort((a, b) => b.score - a.score || a.at - b.at);
  return { creatorName: c.creatorName, rows };
});
