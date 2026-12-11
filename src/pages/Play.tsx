import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Confetti,
  IconBack,
  IconCheck,
  IconClock,
  IconClose,
  IconCrown,
  IconFlame,
  IconHeart,
  IconShare,
  IconStar,
  IconTrophy,
  Popper,
  Ring,
  SparkleBurst,
} from '../Deco';
import { makeCard } from '../cardImage';
import { api, AVATARS, titleFor } from '../api';
import { showToast } from '../components/Toast';
import { SummitLadder, type LadderRow } from '../components/SummitLadder';
import { setMusicScene } from '../music';
import { sfx } from '../sound';
import { getAnswerComment, getFinalVerdict } from '../shared/comments';
import type { Question, Settings } from '../shared/types';

interface Pub {
  creatorName: string;
  avatar: string;
  questions: Question[];
  settings: Settings;
}

interface Rev {
  qi: number;
  choice: number;
  correctIndex: number;
  note: string;
}

const OPTION_DELAYS = [0, 40, 70, 95] as const;

const AVATAR_LABEL: Record<string, string> = {
  p1: 'شخصية بهودي مرجاني',
  p2: 'شخصية بلحية وبلوزة خضراء',
  p3: 'شخصية بشعر مموج وبنسة نجمة',
  p4: 'شخصية بشعر كيرلي ونظارة',
  p5: 'شخصية بحجاب أخضر',
  p6: 'شخصية بكعكة شعر',
  p7: 'شخصية بكاب رياضي',
  p8: 'شخصية بسماعات',
  a1: 'ثعلب لطيف',
  a2: 'قطة لطيفة',
  a3: 'دب عسلي',
  a4: 'باندا لطيف',
};

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function Play({ id, go }: { id: string; go: (p: string) => void }) {
  const [c, setC] = useState<Pub>();
  const [err, setErr] = useState('');
  const [joinErr, setJoinErr] = useState('');
  const [joining, setJoining] = useState(false);
  const [nick, setNick] = useState('');
  const [av, setAv] = useState(AVATARS[1]);
  const [pid, setPid] = useState('');
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(-1);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState<{
    correct: boolean;
    correctIndex: number;
    headline: string;
    note: string;
  } | null>(null);
  const [score, setScore] = useState<number>();
  const [displayScore, setDisplayScore] = useState(0);
  const [left, setLeft] = useState(0);
  const [locking, setLocking] = useState(false);
  const lockingRef = useRef(false);
  const review = useRef<Rev[]>([]);
  const [img, setImg] = useState('');
  const [makingImg, setMakingImg] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const streakRef = useRef(0);
  const wrongStreakRef = useRef(0);
  const timeoutsRef = useRef(0);
  const fastAnswersRef = useRef(0);
  const usedCommentsRef = useRef<Set<string>>(new Set());
  const [confettiKey, setConfettiKey] = useState(0);
  const [pokedCreator, setPokedCreator] = useState(false);
  const [outcomes, setOutcomes] = useState<('ok' | 'bad' | null)[]>(() => Array(10).fill(null));
  const [lobbyDismissed, setLobbyDismissed] = useState(false);
  const [ladderRows, setLadderRows] = useState<LadderRow[]>([]);
  const [ladderLoading, setLadderLoading] = useState(false);
  const [ladderErr, setLadderErr] = useState<string | null>(null);
  const pokeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setMusicScene(done ? 'result' : pid ? 'play' : 'lobby');
  }, [pid, done]);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setC(undefined);
    setErr('');
    setJoinErr('');
    setPid('');
    setI(0);
    setSel(-1);
    setDone(false);
    setFb(null);
    setScore(undefined);
    setDisplayScore(0);
    setLeft(0);
    setLocking(false);
    lockingRef.current = false;
    review.current = [];
    setImg('');
    setStreak(0);
    setBestStreak(0);
    streakRef.current = 0;
    wrongStreakRef.current = 0;
    timeoutsRef.current = 0;
    fastAnswersRef.current = 0;
    usedCommentsRef.current = new Set();
    setConfettiKey(0);
    setPokedCreator(false);
    setOutcomes(Array(10).fill(null));
    setLobbyDismissed(false);
    setLadderRows([]);
    setLadderLoading(false);
    setLadderErr(null);

    api<Pub>('/challenges/' + id)
      .then(data => {
        if (!active) return;
        setC(data);
        if (data.settings.timer) setLeft(data.settings.timer);
        if (data.settings.leaderboard) {
          setLadderLoading(true);
          api<{ creatorName: string; rows: LadderRow[] }>(
            `/challenges/${id}/leaderboard`
          )
            .then(lb => {
              if (!active) return;
              setLadderRows(lb.rows);
            })
            .catch(e => {
              if (!active) return;
              setLadderErr((e as Error).message);
            })
            .finally(() => {
              if (active) setLadderLoading(false);
            });
        }
      })
      .catch(e => {
        if (active) setErr((e as Error).message);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const lock = async (choice: number) => {
    if (fb || !c || lockingRef.current) return;
    lockingRef.current = true;
    setLocking(true);
    setSel(choice);
    const timeLeftAtAnswer = left;
    try {
      const r = await api<{ correct: boolean; correctIndex: number; score?: number }>(
        `/challenges/${id}/answer`,
        { participantId: pid, questionIndex: i, choice }
      );
      const prevStreak = streakRef.current;
      const prevWrongStreak = wrongStreakRef.current;
      const nextStreak = r.correct ? prevStreak + 1 : 0;
      const nextWrongStreak = r.correct ? 0 : prevWrongStreak + 1;
      streakRef.current = nextStreak;
      wrongStreakRef.current = nextWrongStreak;
      setStreak(nextStreak);

      if (r.correct) {
        setBestStreak(b => Math.max(b, nextStreak));
        sfx.correct(nextStreak);
        if (
          c.settings.timer >= 15 &&
          c.settings.timer - timeLeftAtAnswer <= 2
        ) {
          fastAnswersRef.current += 1;
        }
      } else {
        if (choice < 0) {
          timeoutsRef.current += 1;
          sfx.timeout();
        } else {
          sfx.wrong();
        }
      }

      const comment = getAnswerComment({
        question: c.questions[i],
        choice,
        correctIndex: r.correctIndex,
        creatorName: c.creatorName,
        questionIndex: i,
        streak: nextStreak,
        prevStreak,
        wrongStreak: nextWrongStreak,
        prevWrongStreak,
        timeLeft: timeLeftAtAnswer,
        timerTotal: c.settings.timer,
        used: usedCommentsRef.current,
      });

      review.current.push({
        qi: i,
        choice,
        correctIndex: r.correctIndex,
        note: comment.note,
      });
      setFb({
        correct: r.correct,
        correctIndex: r.correctIndex,
        headline: comment.headline,
        note: comment.note,
      });
      setOutcomes(prev => prev.map((v, idx) => (idx === i ? (r.correct ? 'ok' : 'bad') : v)));
      if (r.score !== undefined) setScore(r.score);
    } catch (e) {
      showToast((e as Error).message, 'err');
      setSel(-1);
    } finally {
      lockingRef.current = false;
      setLocking(false);
    }
  };

  const advance = () => {
    if (!c) return;
    if (i < 9) {
      if (c.settings.timer) setLeft(c.settings.timer);
      setI(i + 1);
      setSel(-1);
      setFb(null);
    } else {
      setDone(true);
      scrollTo(0, 0);
    }
  };

  useEffect(() => {
    if (!pid || done || !c) return;
    const keyMap: Record<string, number> = {
      '1': 0,
      '2': 1,
      '3': 2,
      '4': 3,
      '١': 0,
      '٢': 1,
      '٣': 2,
      '٤': 3,
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const active = document.activeElement?.tagName;
      if (active === 'INPUT' || active === 'TEXTAREA' || active === 'SELECT') return;
      if (!fb && !locking) {
        if (e.key in keyMap) {
          e.preventDefault();
          void lock(keyMap[e.key]);
        }
      } else if (fb && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advance();
      }
    };
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, [pid, done, c, fb, locking, i]);

  useEffect(() => {
    if (pid && c?.settings.timer) setLeft(c.settings.timer);
  }, [pid, i, c]);

  useEffect(() => {
    if (!pid || fb || !c?.settings.timer || done) return;
    if (left <= 0) {
      lock(-1);
      return;
    }
    if (left <= 5) sfx.tick(left <= 3);
    const t = window.setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
  }, [pid, fb, done, left, c?.settings.timer]);

  useEffect(() => {
    if (!done || score === undefined || !pid) return;
    try {
      localStorage.setItem(
        'batati_played_' + id,
        JSON.stringify({
          participantId: pid,
          nickname: nick.trim(),
          score,
          at: Date.now(),
        })
      );
    } catch {
      // Ignore storage restrictions
    }
  }, [done, score, pid, id, nick]);

  useEffect(() => {
    if (!done || score === undefined) return;
    sfx.fanfare(score);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || score === 0) {
      setDisplayScore(score);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 680;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done, score]);

  if (err) {
    return (
      <div className="wrap">
        <div className="navRow">
          <button
            type="button"
            className="iconBtn"
            onClick={() => go('/')}
            aria-label="رجوع"
          >
            <IconBack size={20} />
          </button>
        </div>
        <div className="err" role="alert">
          {err}
        </div>
        <button type="button" className="btn" onClick={() => go('/')}>
          الصفحة الرئيسية
        </button>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="wrap" aria-busy="true" aria-label="قاعدين نحمّل التحدي">
        <div className="skelCard">
          <div
            className="skel"
            style={{ width: 96, height: 96, borderRadius: '50%', margin: '0 auto 14px' }}
          />
          <div className="skel" style={{ width: '70%', height: 24, margin: '0 auto 10px' }} />
          <div className="skel" style={{ width: '48%', height: 16, margin: '0 auto' }} />
        </div>
        <div className="skelCard">
          <div className="skel" style={{ width: '100%', height: 48, marginBottom: 12 }} />
          <div className="skel" style={{ width: '100%', height: 54 }} />
        </div>
      </div>
    );
  }

  if (!pid) {
    if (c.settings.leaderboard && !lobbyDismissed) {
      let savedPlay: { participantId?: string } | null = null;
      try {
        const raw = localStorage.getItem('batati_played_' + id);
        if (raw) savedPlay = JSON.parse(raw) as { participantId?: string };
      } catch {
        savedPlay = null;
      }

      return (
        <div className="wrap">
          <div className="navRow">
            <button
              type="button"
              className="iconBtn"
              onClick={() => go('/')}
              aria-label="رجوع"
            >
              <IconBack size={20} />
            </button>
          </div>

          <SummitLadder
            creatorName={c.creatorName}
            rows={ladderRows}
            loading={ladderLoading}
            error={ladderErr}
            showStartCta={true}
            myRowId={savedPlay?.participantId ?? null}
            onStartChallenge={() => setLobbyDismissed(true)}
          />

          {savedPlay?.participantId && (
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                sfx.tap();
                go('/leaderboard/' + id + '#me=' + savedPlay?.participantId);
              }}
            >
              مراجعة أجوبتي وأجوبة الأصحاب
            </button>
          )}
        </div>
      );
    }

    const startPlay = async () => {
      const trimmed = nick.trim();
      if (!trimmed || joining) return;
      setJoining(true);
      setJoinErr('');
      try {
        const res = await api<{ participantId: string }>('/participants', {
          challengeId: id,
          nickname: trimmed,
          avatar: av,
        });
        if (c.settings.timer) setLeft(c.settings.timer);
        setPid(res.participantId);
        scrollTo(0, 0);
      } catch (e) {
        setJoinErr((e as Error).message);
      } finally {
        setJoining(false);
      }
    };

    return (
      <div className="wrap">
        <div className="navRow">
          <button
            type="button"
            className="iconBtn"
            onClick={() => go('/')}
            aria-label="رجوع"
          >
            <IconBack size={20} />
          </button>
        </div>

        <div style={{ textAlign: 'center' }}>
          <span
            className={pokedCreator ? 'is-poked' : undefined}
            style={{ display: 'inline-block', cursor: 'pointer' }}
            onClick={() => {
              sfx.pop();
              setPokedCreator(false);
              requestAnimationFrame(() => setPokedCreator(true));
              if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
              pokeTimerRef.current = window.setTimeout(() => setPokedCreator(false), 360);
            }}
          >
            <Avatar id={c.avatar} size={120} />
          </span>
        </div>

        <h2 style={{ textAlign: 'center' }}>
          تحدي <bdi>{c.creatorName}</bdi>: واش يا صاحبي، قد إيش تعرفني؟
        </h2>
        <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
          10 أسئلة ·{' '}
          {c.settings.timer ? (
            <>
              <span className="num">{c.settings.timer}</span> ثانية لكل سؤال
            </>
          ) : (
            'بدون مؤقت'
          )}
        </p>

        <form
          onSubmit={e => {
            e.preventDefault();
            startPlay();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <input
            type="text"
            placeholder="اكتب اسمك عشان نبدأ"
            maxLength={24}
            value={nick}
            onChange={e => setNick(e.target.value)}
            enterKeyHint="go"
            autoComplete="name"
            aria-label="اسمك"
          />

          <div className="avatars" role="group" aria-label="اختار شخصيتك">
            {AVATARS.map(a => (
              <button
                key={a}
                type="button"
                className={'av' + (a === av ? ' on' : '')}
                onClick={() => {
                  sfx.pop();
                  setAv(a);
                }}
                aria-pressed={a === av}
                aria-label={AVATAR_LABEL[a] ?? a}
              >
                <Avatar id={a} size={100} />
              </button>
            ))}
          </div>

          {joinErr && (
            <div className="err" role="alert">
              {joinErr}
            </div>
          )}

          <button
            type="submit"
            className="btn"
            disabled={!nick.trim() || joining}
          >
            {joining ? 'قاعدين نبدأ...' : 'يلا نبدأ التحدي'}
          </button>
        </form>
      </div>
    );
  }

  if (done && score !== undefined) {
    const cleanNick = nick.trim();
    const msg = `جبت ${score}% في تحدي ${c.creatorName}! ورّينا شطارتك: ${location.href}`;

    const shareResult = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ text: msg });
          sfx.copy();
          showToast('شاركنا نتيجتك!', 'ok');
          return;
        } catch (e) {
          if ((e as Error).name === 'AbortError') return;
        }
      }
      const ok = await copyText(msg);
      if (ok) sfx.copy();
      showToast(
        ok ? 'نسخنا نتيجتك للمشاركة' : 'ما قدرنا ننسخ النتيجة',
        ok ? 'ok' : 'err'
      );
    };

    const saveCardImage = async () => {
      if (makingImg) return;
      setMakingImg(true);
      try {
        const u = await makeCard({
          nick: cleanNick,
          avatar: av,
          creator: c.creatorName,
          score,
          title: titleFor(score),
        });
        setImg(u);
        let shared = false;
        try {
          const f = new File([await (await fetch(u)).blob()], 'batati-batata.png', {
            type: 'image/png',
          });
          if (navigator.canShare?.({ files: [f] })) {
            await navigator.share({ files: [f], text: msg });
            shared = true;
          }
        } catch {
          // User cancelled or file share unsupported; image preview remains shown
        }
        sfx.copy();
        showToast(
          shared ? 'شاركنا البطاقة!' : 'بطاقة النتيجة جاهزة للحفظ',
          'ok'
        );
      } catch {
        showToast('ما قدرنا نجهز بطاقة النتيجة', 'err');
      } finally {
        setMakingImg(false);
      }
    };

    return (
      <div className="wrap">
        <Confetti key={confettiKey} />
        <div className="share">
          <div className="logo">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>بتتي و بتتا</span>
              <IconHeart size={20} />
            </span>
            <small>BATATI BATATA</small>
          </div>

          <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
            <Avatar id={av} size={54} />
            <b style={{ fontFamily: 'Cairo', fontSize: 20 }}>
              <bdi>{cleanNick}</bdi>
            </b>
          </div>

          <div style={{ opacity: 0.92 }}>
            قد إيش تعرف <bdi>{c.creatorName}</bdi>؟
          </div>

          <button
            type="button"
            className="ring ringBtn"
            onClick={() => {
              setConfettiKey(k => k + 1);
              sfx.fanfare(score);
            }}
            title="عيد الاحتفال"
            aria-label="عيد الاحتفال"
            style={{
              background: `conic-gradient(#D49B2A ${displayScore}%, rgba(255,255,255,.22) 0)`,
            }}
          >
            <span className="num">{displayScore}%</span>
          </button>
          <div className="ringHint">اضغط على النتيجة عشان تحتفل من جديد</div>

          <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Popper size={28} />
            <span>{titleFor(score)}</span>
          </h2>
          <div>
            جبت <span className="num">{score / 10}</span> من{' '}
            <span className="num">10</span> صح
          </div>
          {score === 100 && (
            <div className="streakBadge">
              <IconCrown size={15} />
              <span>علامة كاملة! ما يفوتك شي ما شاء الله</span>
            </div>
          )}
          {bestStreak >= 2 && (
            <div className="streakBadge">
              <IconFlame size={15} />
              <span>
                أطول سلسلة صح: <span className="num">{bestStreak}</span>
              </span>
            </div>
          )}
          <p className="verdictNote">
            {getFinalVerdict({
              score,
              creatorName: c.creatorName,
              bestStreak,
              timeouts: timeoutsRef.current,
              fastAnswers: fastAnswersRef.current,
            })}
          </p>
        </div>

        <button type="button" className="btn" onClick={shareResult}>
          <span className="btnIcon">
            <IconShare size={18} />
            <span>شارك نتيجتك مع أصحابك</span>
          </span>
        </button>

        <button
          type="button"
          className="btn alt"
          disabled={makingImg}
          onClick={saveCardImage}
        >
          {makingImg ? 'قاعدين نجهز البطاقة...' : 'احفظ البطاقة كصورة'}
        </button>

        {img && (
          <div className="card" style={{ textAlign: 'center' }}>
            <img
              src={img}
              alt="بطاقة النتيجة"
              style={{ width: '100%', borderRadius: 16 }}
            />
            <a
              className="btn"
              style={{ marginTop: 10 }}
              href={img}
              download="batati-batata.png"
            >
              نزّل الصورة
            </a>
            <p className="muted" style={{ marginBottom: 0 }}>
              على الجوال: اضغط على الصورة مطوّل عشان تحفظها
            </p>
          </div>
        )}

        <div className="card">
          <h3>مراجعة الإجابات</h3>
          {review.current.map(r => {
            const q = c.questions[r.qi];
            const ok = r.choice === r.correctIndex;
            return (
              <div className="rev" key={r.qi}>
                <div className={'dot ' + (ok ? 'ok' : 'bad')}>
                  {ok ? <IconCheck size={16} /> : <IconClose size={16} />}
                </div>
                <div>
                  <b>
                    <bdi>{q.text}</bdi>
                  </b>
                  <div className="muted">
                    {ok ? (
                      <bdi>{q.options[r.correctIndex]}</bdi>
                    ) : (
                      <>
                        إجابتك:{' '}
                        <bdi>{r.choice < 0 ? 'خلص الوقت' : q.options[r.choice]}</bdi>{' '}
                        · الصح: <bdi>{q.options[r.correctIndex]}</bdi>
                      </>
                    )}
                  </div>
                  {r.note && <div className="revNote">{r.note}</div>}
                </div>
              </div>
            );
          })}
        </div>

        {c.settings.leaderboard && (
          <>
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                sfx.tap();
                go('/leaderboard/' + id + '#me=' + pid);
              }}
            >
              <span className="btnIcon">
                <IconTrophy size={18} />
                <span>شوف أجوبة الأصحاب وأين أخطأوا</span>
              </span>
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={() => go('/leaderboard/' + id)}
            >
              <span className="btnIcon">
                <IconTrophy size={18} />
                <span>لوحة الصدارة</span>
              </span>
            </button>
          </>
        )}

        <button type="button" className="btn alt" onClick={() => go('/create')}>
          تحدّى صاحب ثاني
        </button>
      </div>
    );
  }

  const q = c.questions[i];

  return (
    <div className="wrap">
      <div className="top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div className="creatorChip">
            <span
              key={fb ? `react-${i}` : 'idle'}
              className={fb ? 'is-poked' : undefined}
              style={{ display: 'inline-flex' }}
            >
              <Avatar id={c.avatar} size={34} />
            </span>
          </div>
          <span>
            سؤال <span className="num">{i + 1}</span> من{' '}
            <span className="num">10</span>
          </span>
          {streak >= 2 && (
            <span className="streakPill">
              <IconFlame size={15} />
              <span>
                سلسلة ×<span className="num">{streak}</span>
              </span>
            </span>
          )}
        </div>
        {c.settings.timer ? (
          <Ring left={Math.max(left, 0)} total={c.settings.timer} />
        ) : null}
      </div>

      <div className="bar">
        <i style={{ transform: `scaleX(${(i + (fb ? 1 : 0)) / 10})` }} />
      </div>

      <div className="pipRow" aria-hidden="true">
        {outcomes.map((o, idx) => (
          <span
            key={idx}
            className={'pip' + (o ? ' ' + o : idx === i ? ' now' : '')}
          />
        ))}
      </div>

      <div key={i}>
        <div className="qtext">
          <bdi>{q.text}</bdi>
        </div>

        {q.options.map((o, k) => (
          <button
            key={k}
            type="button"
            className={
              'opt' +
              (fb
                ? k === fb.correctIndex
                  ? ' ok'
                  : k === sel
                  ? ' bad'
                  : ''
                : k === sel
                ? ' sel'
                : '')
            }
            disabled={!!fb || locking}
            style={{ animationDelay: `${OPTION_DELAYS[k] ?? 95}ms` }}
            onClick={() => lock(k)}
          >
            <i>{'أبجد'[k]}</i>
            <span>
              <bdi>{o}</bdi>
            </span>
          </button>
        ))}
      </div>

      {fb && (
        <>
          <div
            className={'fb ' + (fb.correct ? 'ok' : 'bad')}
            role="status"
            aria-live="polite"
          >
            {fb.correct && <SparkleBurst key={i} />}
            <span className="fbHead">
              {fb.correct ? (
                streak >= 3 ? (
                  <IconFlame size={22} />
                ) : (
                  <IconStar size={22} />
                )
              ) : sel < 0 ? (
                <IconClock size={22} />
              ) : (
                <IconClose size={22} />
              )}
              <span>{fb.headline}</span>
            </span>
            <p className="fbNote">{fb.note}</p>
          </div>

          <button
            type="button"
            className="btn"
            onClick={advance}
          >
            {i < 9 ? 'السؤال اللي بعده' : 'شوف نتيجتك'}
          </button>
        </>
      )}
    </div>
  );
}
