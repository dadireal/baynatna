import { db, handler, hashSecret, HttpError, newId, str } from '../_lib/core.js';

export default handler(['GET', 'POST'], async (req) => {
  if (req.method === 'GET') {
    const now = Date.now();
    const [chSnap, pSnap] = await Promise.all([
      db.collection('challenges_public').limit(200).get(),
      db.collection('participants').limit(1000).get(),
    ]);

    const byChallenge = new Map<string, Array<{ nickname: string; avatar: string; score: number; at: number }>>();
    for (const d of pSnap.docs) {
      const p = d.data();
      if (!p || !p.finished || typeof p.score !== 'number' || typeof p.challengeId !== 'string') continue;
      const list = byChallenge.get(p.challengeId) ?? [];
      list.push({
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
      .filter((d) => {
        const c = d.data();
        return c && !c.hiddenFromHome && typeof c.expiresAt === 'number' && c.expiresAt > now;
      })
      .sort(
        (a, b) =>
          Number(!!b.data().pinned) - Number(!!a.data().pinned) ||
          (b.data().createdAt ?? 0) - (a.data().createdAt ?? 0)
      )
      .slice(0, 30)
      .map((d) => {
        const c = d.data();
        const leaderboardEnabled = c.settings?.leaderboard !== false;
        const rows = byChallenge.get(d.id) ?? [];
        return {
          id: d.id,
          creatorName: String(c.creatorName ?? ''),
          avatar: String(c.avatar ?? 'p1'),
          createdAt: typeof c.createdAt === 'number' ? c.createdAt : 0,
          pinned: !!c.pinned,
          leaderboardEnabled,
          totalPlayers: rows.length,
          rows: leaderboardEnabled ? rows : [],
        };
      });

    return { challenges };
  }

  const b = req.body ?? {};
  const qs = b.questions, ans = b.answers;
  if (!Array.isArray(qs) || qs.length !== 10 || !Array.isArray(ans) || ans.length !== 10) throw new HttpError(400, 'التحدي لازم يكون فيه 10 أسئلة');
  const questions = qs.map((x: any, i: number) => {
    const options = Array.isArray(x.options) && x.options.length === 4 ? x.options.map((o: unknown) => str(o, 60)) : (() => { throw new HttpError(400, 'لازم 4 خيارات لكل سؤال'); })();
    if (!Number.isInteger(ans[i]) || ans[i] < 0 || ans[i] > 3) throw new HttpError(400, 'اختار الإجابة الصح لكل سؤال');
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
