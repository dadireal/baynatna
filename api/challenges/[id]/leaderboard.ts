import { db, handler, HttpError, loadPublic, str } from '../../_lib/core.js';
export default handler('GET', async (req) => {
  const id = str(req.query.id, 30); const c = await loadPublic(id);
  if (!c.settings.leaderboard) throw new HttpError(403, 'لوحة الصدارة مش مفعلة');
  const review = String(req.query.review ?? '') === '1';
  const s = await db.collection('participants').where('challengeId', '==', id).limit(500).get();
  const finished = s.docs
    .map(d => ({ id: d.id, p: d.data() }))
    .filter(({ p }) => p.finished)
    .sort((a, b) => (b.p.score as number) - (a.p.score as number) || (a.p.finishedAt as number) - (b.p.finishedAt as number));
  const rows = finished.map(({ id: pid, p }) => ({
    id: pid,
    nickname: p.nickname,
    avatar: p.avatar,
    score: p.score as number,
    at: p.finishedAt as number,
    ...(review
      ? {
          answers: Array.from({ length: 10 }, (_, i) => {
            const v = p.answers?.[String(i)];
            return typeof v === 'number' ? v : -1;
          }),
        }
      : {}),
  }));
  if (review) {
    const kSnap = await db.collection('challenges_private').doc(id).get();
    const answerKey = (kSnap.data()?.answerKey ?? []) as number[];
    return {
      creatorName: c.creatorName,
      rows,
      questions: c.questions.map((q: any, i: number) => ({
        text: q.text,
        options: q.options,
        correctIndex: answerKey[i],
      })),
    };
  }
  return { creatorName: c.creatorName, rows };
});
