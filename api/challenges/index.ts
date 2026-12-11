import { db, handler, hashSecret, HttpError, newId, str } from '../_lib/core.js';
export default handler('POST', async (req) => {
  const b = req.body ?? {};
  const qs = b.questions, ans = b.answers;
  if (!Array.isArray(qs) || qs.length !== 10 || !Array.isArray(ans) || ans.length !== 10) throw new HttpError(400, 'يجب أن يحتوي التحدي على 10 أسئلة');
  const questions = qs.map((x: any, i: number) => {
    const options = Array.isArray(x.options) && x.options.length === 4 ? x.options.map((o: unknown) => str(o, 60)) : (() => { throw new HttpError(400, 'أربعة خيارات لكل سؤال'); })();
    if (!Number.isInteger(ans[i]) || ans[i] < 0 || ans[i] > 3) throw new HttpError(400, 'اختر الإجابة الصحيحة لكل سؤال');
    return { id: str(x.id, 20), category: str(x.category, 20), text: str(x.text, 160), options };
  });
  const s = b.settings ?? {};
  const settings = { timer: [0, 15, 30].includes(s.timer) ? s.timer : 15, leaderboard: s.leaderboard !== false,
    expiresInDays: Math.min(Math.max(Number(s.expiresInDays) || 30, 1), 365), allowReplay: !!s.allowReplay };
  const id = newId(9), ownerSecret = newId(32), now = Date.now();
  const batch = db.batch();
  batch.set(db.collection('challenges_public').doc(id), { creatorName: str(b.creatorName, 24), avatar: str(b.avatar ?? '😊', 8),
    questions, settings, createdAt: now, expiresAt: now + settings.expiresInDays * 864e5 });
  batch.set(db.collection('challenges_private').doc(id), { answerKey: ans, ownerHash: hashSecret(ownerSecret) });
  await batch.commit();
  // Secret returned once; client builds /manage/<id>#<secret> (fragment never reaches servers).
  return { id, ownerSecret };
});
