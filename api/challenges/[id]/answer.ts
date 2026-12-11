import { db, handler, HttpError, loadPublic, str } from '../../_lib/core.js';
// Locks ONE answer per call; reveals only that question's key. Unanswered/timeouts send choice = -1.
export default handler('POST', async (req) => {
  const id = str(req.query.id, 30), pid = str(req.body?.participantId, 30);
  const qi = Number(req.body?.questionIndex), choice = Number(req.body?.choice);
  if (!Number.isInteger(qi) || qi < 0 || qi > 9 || !Number.isInteger(choice) || choice < -1 || choice > 3) throw new HttpError(400, 'البيانات مش مضبوطة');
  await loadPublic(id);
  const pRef = db.collection('participants').doc(pid), kRef = db.collection('challenges_private').doc(id);
  return db.runTransaction(async (t) => {
    const [p, k] = await Promise.all([t.get(pRef), t.get(kRef)]);
    if (!p.exists || p.data()!.challengeId !== id) throw new HttpError(404, 'المشارك مش موجود');
    const answers = p.data()!.answers as Record<string, number>;
    if (String(qi) in answers) throw new HttpError(409, 'الإجابة هذي مسجلة من قبل');
    const correctIndex = k.data()!.answerKey[qi] as number;
    answers[String(qi)] = choice;
    const done = Object.keys(answers).length === 10;
    const score = done ? Object.entries(answers).filter(([i, c]) => k.data()!.answerKey[+i] === c).length * 10 : undefined;
    t.update(pRef, { answers, finished: done, ...(done ? { score, finishedAt: Date.now() } : {}) });
    return { correct: choice === correctIndex, correctIndex, ...(done ? { score } : {}) };
  });
});
