import { pickQuestions } from './shared/questions';
import type { Question, Settings } from './shared/types';

// DEMO ONLY: in-memory stand-in for /api so the UI can be previewed without Firebase.
interface ParticipantRecord {
  nickname: string;
  nickKey: string;
  avatar: string;
  answers: Record<number, number>;
  finished: boolean;
  finishedAt?: number;
  score?: number;
}

interface ChallengeRecord {
  pub: {
    creatorName: string;
    avatar: string;
    questions: Question[];
    settings: Settings;
    createdAt: number;
    expiresAt: number;
    hiddenFromHome?: boolean;
    pinned?: boolean;
  };
  key: number[];
  secret: string;
  parts: Record<string, ParticipantRecord>;
}

const now = Date.now();
const demoCreated = now - 2 * 864e5;
const demoSettings: Settings = { timer: 15, leaderboard: true, expiresInDays: 30, allowReplay: true };

const makeSeededPart = (
  nickname: string,
  avatar: string,
  score: number,
  offsetMs: number,
  key: number[]
): ParticipantRecord => {
  const correctCount = Math.min(10, Math.max(0, Math.round(score / 10)));
  const wrongCount = 10 - correctCount;
  const wrongIndices = new Set<number>();
  let cursor = (nickname.charCodeAt(0) + Math.floor(offsetMs / 3600_000)) % 10;
  while (wrongIndices.size < wrongCount) {
    wrongIndices.add(cursor);
    cursor = (cursor + 3) % 10;
  }
  const answers: Record<number, number> = {};
  for (let i = 0; i < 10; i++) {
    const correct = key[i] ?? 0;
    answers[i] = wrongIndices.has(i) ? (correct + 1 + (i % 2)) % 3 : correct;
  }
  return {
    nickname,
    nickKey: nickname.toLowerCase(),
    avatar,
    answers,
    finished: true,
    finishedAt: now - offsetMs,
    score,
  };
};

const demoKey = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0];
const saraDemoKey = [1, 2, 0, 1, 2, 0, 1, 2, 0, 1];

const challenges: Record<string, ChallengeRecord> = {
  demo: {
    pub: {
      creatorName: 'أحمد',
      avatar: 'p1',
      questions: pickQuestions(['m1', 'm3', 'x28', 'x30']),
      settings: demoSettings,
      createdAt: demoCreated,
      expiresAt: demoCreated + demoSettings.expiresInDays * 864e5,
    },
    key: demoKey,
    secret: 'demo',
    parts: {
      'seed-sara': makeSeededPart('سارة', 'p3', 90, 3600_000, demoKey),
      'seed-khaled': makeSeededPart('خالد', 'p2', 80, 7200_000, demoKey),
      'seed-maryam': makeSeededPart('مريم', 'a1', 70, 10800_000, demoKey),
      'seed-youssef': makeSeededPart('يوسف', 'p7', 50, 14400_000, demoKey),
    },
  },
  'sara-demo': {
    pub: {
      creatorName: 'سارة',
      avatar: 'p3',
      questions: pickQuestions(['m1', 'm3', 'x28', 'x30']),
      settings: demoSettings,
      createdAt: demoCreated + 3600_000,
      expiresAt: demoCreated + demoSettings.expiresInDays * 864e5,
    },
    key: saraDemoKey,
    secret: 'sara-demo',
    parts: {
      'seed-nour': makeSeededPart('نور', 'p5', 100, 1800_000, saraDemoKey),
      'seed-omar': makeSeededPart('عمر', 'p4', 80, 5400_000, saraDemoKey),
      'seed-rami': makeSeededPart('رامي', 'a2', 40, 9000_000, saraDemoKey),
    },
  },
};

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

const err = (m: string, s = 400) => json({ error: m }, s);

const stats = (c: ChallengeRecord) => {
  const f = Object.values(c.parts)
    .filter((p): p is ParticipantRecord & { finished: true; score: number; finishedAt: number } => p.finished && typeof p.score === 'number')
    .sort((a, b) => b.score - a.score || (a.finishedAt ?? 0) - (b.finishedAt ?? 0));
  return {
    ...c.pub,
    total: f.length,
    average: f.length ? Math.round(f.reduce((s, x) => s + x.score, 0) / f.length) : 0,
    results: f.map(x => ({
      nickname: x.nickname,
      avatar: x.avatar,
      score: x.score,
      correct: Math.round(x.score / 10),
      at: x.finishedAt ?? Date.now(),
    })),
  };
};

window.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
  await new Promise(r => setTimeout(r, 150));
  const b = init?.body ? JSON.parse(init.body as string) : {};
  const u = String(url);

  if (u === '/api/challenges' && (!init?.method || init.method === 'GET')) {
    const t = Date.now();
    const list = Object.entries(challenges)
      .filter(([, c]) => !c.pub.hiddenFromHome && c.pub.expiresAt > t)
      .sort(
        (a, b) =>
          Number(!!b[1].pub.pinned) - Number(!!a[1].pub.pinned) ||
          b[1].pub.createdAt - a[1].pub.createdAt
      )
      .slice(0, 30)
      .map(([id, c]) => {
        const rows = Object.values(c.parts)
          .filter((p): p is ParticipantRecord & { finished: true; score: number; finishedAt: number } => p.finished && typeof p.score === 'number')
          .sort((a, b) => b.score - a.score || (a.finishedAt ?? 0) - (b.finishedAt ?? 0))
          .map(x => ({ nickname: x.nickname, avatar: x.avatar, score: x.score, at: x.finishedAt ?? 0 }));
        const leaderboardEnabled = c.pub.settings.leaderboard !== false;
        return {
          id,
          creatorName: c.pub.creatorName,
          avatar: c.pub.avatar,
          createdAt: c.pub.createdAt,
          pinned: !!c.pub.pinned,
          leaderboardEnabled,
          totalPlayers: rows.length,
          rows: leaderboardEnabled ? rows : [],
        };
      });
    return json({ challenges: list });
  }

  if (u === '/api/challenges') {
    const t = Date.now();
    const s = b.settings ?? {};
    const st: Settings = {
      timer: [0, 15, 30].includes(s.timer) ? s.timer : 15,
      leaderboard: s.leaderboard !== false,
      expiresInDays: Math.min(Math.max(Number(s.expiresInDays) || 30, 1), 365),
      allowReplay: !!s.allowReplay,
    };
    const id = 'demo-' + Math.random().toString(36).slice(2, 7);
    const ownerSecret = 'sec-' + Math.random().toString(36).slice(2, 10);
    challenges[id] = {
      pub: {
        creatorName: b.creatorName,
        avatar: b.avatar,
        questions: b.questions,
        settings: st,
        createdAt: t,
        expiresAt: t + st.expiresInDays * 864e5,
      },
      key: b.answers,
      secret: ownerSecret,
      parts: {},
    };
    return json({ id, ownerSecret });
  }

  if (u === '/api/participants') {
    const c = challenges[b.challengeId];
    if (!c) return err('التحدي مش موجود', 404);
    const nickname = String(b.nickname ?? '').trim();
    const nickKey = nickname.toLowerCase();
    if (!c.pub.settings.allowReplay && Object.values(c.parts).some(p => p.nickKey === nickKey)) {
      return err('الاسم هذا شارك قبل كذا، اختار اسم ثاني', 409);
    }
    const id = 'p' + Math.random().toString(36).slice(2, 10);
    c.parts[id] = { nickname, nickKey, avatar: b.avatar, answers: {}, finished: false };
    return json({ participantId: id });
  }

  const mAns = u.match(/^\/api\/challenges\/([\w-]+)\/answer$/);
  if (mAns) {
    const c = challenges[mAns[1]];
    if (!c) return err('التحدي مش موجود', 404);
    const p = c.parts[b.participantId];
    if (!p) return err('المشارك مش موجود', 404);
    p.answers[b.questionIndex] = b.choice;
    const ci = c.key[b.questionIndex];
    const done = Object.keys(p.answers).length === 10;
    if (done) {
      p.finished = true;
      p.finishedAt = Date.now();
      p.score = Object.entries(p.answers).filter(([i, ch]) => c.key[+i] === ch).length * 10;
    }
    return json({ correct: b.choice === ci, correctIndex: ci, ...(done ? { score: p.score } : {}) });
  }

  const mBoard = u.match(/^\/api\/challenges\/([\w-]+)\/leaderboard(?:\?(.*))?$/);
  if (mBoard) {
    const c = challenges[mBoard[1]];
    if (!c) return err('التحدي مش موجود', 404);
    if (!c.pub.settings.leaderboard) return err('لوحة الصدارة مش مفعلة', 403);
    const params = new URLSearchParams(mBoard[2] ?? '');
    const isReview = params.get('review') === '1';
    const finished = Object.entries(c.parts)
      .filter(([, p]) => p.finished && typeof p.score === 'number')
      .sort((a, b) => (b[1].score as number) - (a[1].score as number) || (a[1].finishedAt ?? 0) - (b[1].finishedAt ?? 0));
    const rows = finished.map(([pid, p]) => ({
      id: pid,
      nickname: p.nickname,
      avatar: p.avatar,
      score: p.score as number,
      at: p.finishedAt ?? 0,
      ...(isReview
        ? {
            answers: Array.from({ length: 10 }, (_, i) => {
              const v = p.answers[i];
              return typeof v === 'number' ? v : -1;
            }),
          }
        : {}),
    }));
    if (isReview) {
      return json({
        creatorName: c.pub.creatorName,
        rows,
        questions: c.pub.questions.map((q, i) => ({
          text: q.text,
          options: q.options,
          correctIndex: c.key[i],
        })),
      });
    }
    return json({ creatorName: c.pub.creatorName, rows });
  }

  const mManage = u.match(/^\/api\/challenges\/([\w-]+)\/manage$/);
  if (mManage) {
    const id = mManage[1];
    const c = challenges[id];
    if (!c || b.secret !== c.secret) return err('رابط الإدارة مش مضبوط', 403);
    if (b.action === 'delete') {
      delete challenges[id];
      return json({ deleted: true });
    }
    if (b.action === 'settings') {
      const s = b.settings ?? {};
      const cur = c.pub.settings;
      const next: Settings = {
        ...cur,
        leaderboard: typeof s.leaderboard === 'boolean' ? s.leaderboard : cur.leaderboard,
        allowReplay: typeof s.allowReplay === 'boolean' ? s.allowReplay : cur.allowReplay,
        timer: [0, 15, 30].includes(s.timer) ? s.timer : cur.timer,
        expiresInDays: Math.min(Math.max(Number(s.expiresInDays) || cur.expiresInDays, 1), 365),
      };
      c.pub.settings = next;
      c.pub.expiresAt = c.pub.createdAt + next.expiresInDays * 864e5;
    }
    return json(stats(c));
  }

  if (u === '/api/admin' && init?.method === 'POST') {
    const action = b.action;
    if (action === 'login') {
      const username = String(b.username ?? '').trim();
      const password = String(b.password ?? '').trim();
      if (username !== 'admin' || password !== 'admin123') {
        return err('اسم المستخدم أو كلمة المرور غلط', 401);
      }
      return json({ token: 'demo-admin-token', username: 'admin' });
    }

    const hdrs = init?.headers;
    let auth = '';
    if (hdrs instanceof Headers) {
      auth = hdrs.get('authorization') ?? hdrs.get('Authorization') ?? '';
    } else if (Array.isArray(hdrs)) {
      const found = hdrs.find(([k]) => k.toLowerCase() === 'authorization');
      auth = found ? found[1] : '';
    } else if (hdrs && typeof hdrs === 'object') {
      const rec = hdrs as Record<string, string>;
      auth = rec.authorization ?? rec.Authorization ?? '';
    }
    if (auth !== 'Bearer demo-admin-token') {
      return err('انتهت جلسة الأدمن، سجل دخول مرة ثانية', 401);
    }

    if (action === 'list') {
      const t = Date.now();
      const list = Object.entries(challenges)
        .map(([id, c]) => {
          const rows = Object.entries(c.parts)
            .filter(([, p]) => p.finished && typeof p.score === 'number')
            .sort((a, b) => (b[1].score as number) - (a[1].score as number) || (a[1].finishedAt ?? 0) - (b[1].finishedAt ?? 0))
            .map(([pid, p]) => ({
              id: pid,
              nickname: p.nickname,
              avatar: p.avatar,
              score: p.score as number,
              at: p.finishedAt ?? 0,
            }));
          return {
            id,
            creatorName: c.pub.creatorName,
            avatar: c.pub.avatar,
            createdAt: c.pub.createdAt,
            expiresAt: c.pub.expiresAt,
            expired: c.pub.expiresAt <= t,
            hiddenFromHome: !!c.pub.hiddenFromHome,
            pinned: !!c.pub.pinned,
            leaderboardEnabled: c.pub.settings.leaderboard !== false,
            totalPlayers: rows.length,
            rows,
          };
        })
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);
      return json({ challenges: list });
    }

    if (action === 'update_challenge') {
      const id = String(b.id ?? '').trim();
      const c = challenges[id];
      if (!c) return err('التحدي مش موجود', 404);
      if (typeof b.creatorName === 'string') {
        const name = b.creatorName.trim();
        if (!name || name.length > 24) return err('البيانات مش مضبوطة', 400);
        c.pub.creatorName = name;
      }
      if (typeof b.hiddenFromHome === 'boolean') c.pub.hiddenFromHome = b.hiddenFromHome;
      if (typeof b.pinned === 'boolean') c.pub.pinned = b.pinned;
      return json({ ok: true, id });
    }

    if (action === 'delete_challenge') {
      const id = String(b.id ?? '').trim();
      delete challenges[id];
      return json({ deleted: true, id });
    }

    if (action === 'delete_participant') {
      const participantId = String(b.participantId ?? '').trim();
      let found = false;
      for (const c of Object.values(challenges)) {
        if (participantId in c.parts) {
          delete c.parts[participantId];
          found = true;
          break;
        }
      }
      if (!found) return err('المشارك مش موجود', 404);
      return json({ deleted: true, participantId });
    }

    if (action === 'cleanup_expired') {
      const t = Date.now();
      let deletedCount = 0;
      for (const [id, c] of Object.entries(challenges)) {
        if (c.pub.expiresAt <= t) {
          delete challenges[id];
          deletedCount++;
        }
      }
      return json({ deletedCount });
    }

    return err('الأمر مش معروف', 400);
  }

  const mGet = u.match(/^\/api\/challenges\/([\w-]+)$/);
  if (mGet) {
    const c = challenges[mGet[1]];
    if (!c) return err('التحدي مش موجود', 404);
    return json(c.pub);
  }

  return err('مش موجود', 404);
}) as typeof fetch;

export {};
