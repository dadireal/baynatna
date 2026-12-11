import { db, handler, HttpError, loadPublic, newId, str } from '../_lib/core.js';
export default handler('POST', async (req) => {
  const challengeId = str(req.body?.challengeId, 30); const c = await loadPublic(challengeId);
  const nick = str(req.body?.nickname, 24), nickKey = nick.toLowerCase();
  if (!c.settings.allowReplay) {
    const dup = await db.collection('participants').where('challengeId', '==', challengeId).where('nickKey', '==', nickKey).limit(1).get();
    if (!dup.empty) throw new HttpError(409, 'هذا الاسم شارك في التحدي من قبل. اختر اسماً آخر');
  }
  const pid = newId(12);
  await db.collection('participants').doc(pid).set({ challengeId, nickname: nick, nickKey,
    avatar: str(req.body?.avatar ?? '🙂', 8), answers: {}, finished: false, createdAt: Date.now() });
  return { participantId: pid };
});
