import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Confetti,
  IconBack,
  IconCheck,
  IconClock,
  IconCopy,
  IconPlay,
  IconRefresh,
  IconSettings,
  IconShare,
  IconSparkle,
  IconWhatsApp,
  Popper,
} from '../Deco';
import { api, AVATARS } from '../api';
import { showToast } from '../components/Toast';
import { sfx } from '../sound';
import { pickQuestions, replaceQuestion } from '../shared/questions';
import type { Category, Question } from '../shared/types';

const STEPS = ['بطاقتك', 'الأسئلة', 'المشاركة'] as const;

const CAT_LABEL: Record<Category, string> = {
  apps: 'التطبيقات',
  chat: 'المحادثات',
  games: 'الألعاب',
  memories: 'الذكريات',
  prefs: 'التفضيلات',
};

const AVATAR_LABEL: Record<string, string> = {
  p1: 'شخصية بهودي مرجاني',
  p2: 'شخصية بلحية وكنزة خضراء',
  p3: 'شخصية بشعر مموج ودبوس نجمة',
  p4: 'شخصية بشعر مجعد ونظارة',
  p5: 'شخصية بحجاب أخضر',
  p6: 'شخصية بكعكة شعر',
  p7: 'شخصية بقبعة رياضية',
  p8: 'شخصية بسماعات',
  a1: 'ثعلب لطيف',
  a2: 'قطة لطيفة',
  a3: 'دب عسلي',
  a4: 'باندا لطيف',
};

const TIMER_OPTIONS: { value: 15 | 30 | 0; label: string }[] = [
  { value: 15, label: '15 ثانية' },
  { value: 30, label: '30 ثانية' },
  { value: 0, label: 'بدون مؤقت' },
];

function isQuestionReady(q: Question, answerIdx: number): boolean {
  return Boolean(q.text.trim() && q.options.every(o => o.trim()) && answerIdx >= 0);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted contexts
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

export default function Create({ go }: { go: (p: string) => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [av, setAv] = useState(AVATARS[0]);
  const [qs, setQs] = useState<Question[]>([]);
  const [ans, setAns] = useState<number[]>(() => Array(10).fill(-1));
  const [err, setErr] = useState('');
  const [cid, setCid] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [timer, setTimer] = useState<15 | 30 | 0>(15);
  const [copied, setCopied] = useState<'link' | 'manage' | null>(null);
  const [pokedAv, setPokedAv] = useState(false);
  const [focusIdx, setFocusIdx] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pokeTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevReadyRef = useRef(0);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
      if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
      if (focusTimerRef.current !== null) clearTimeout(focusTimerRef.current);
    };
  }, []);

  const start = () => {
    if (!name.trim()) return;
    if (qs.length !== 10) setQs(pickQuestions());
    setErr('');
    setStep(1);
    scrollTo(0, 0);
  };

  const edit = (i: number, f: (q: Question) => Question) =>
    setQs(prev => prev.map((q, k) => (k === i ? f(q) : q)));

  const readyCount = qs.reduce(
    (acc, q, idx) => acc + (isQuestionReady(q, ans[idx]) ? 1 : 0),
    0
  );
  const firstIncompleteIdx =
    qs.length === 10 ? qs.findIndex((q, idx) => !isQuestionReady(q, ans[idx])) : -1;
  const valid = qs.length === 10 && readyCount === 10;

  useEffect(() => {
    if (step === 1 && prevReadyRef.current < 10 && readyCount === 10) {
      sfx.correct(4);
      showToast('ممتاز! كل الأسئلة جاهزة للنشر', 'ok');
    }
    prevReadyRef.current = readyCount;
  }, [step, readyCount]);

  const publish = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setErr('');
    try {
      const r = await api<{ id: string; ownerSecret: string }>('/challenges', {
        creatorName: name.trim(),
        avatar: av,
        questions: qs,
        answers: ans,
        settings: { timer, leaderboard: true, expiresInDays: 30 },
      });
      setCid(r.id);
      setSecret(r.ownerSecret);
      sfx.publish();
      setStep(2);
      scrollTo(0, 0);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (kind: 'link' | 'manage', value: string) => {
    const ok = await copyText(value);
    if (!ok) {
      showToast('تعذر النسخ التلقائي، انسخ الرابط يدوياً', 'err');
      return;
    }
    setCopied(kind);
    sfx.copy();
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(null), 2000);
    showToast(kind === 'link' ? 'تم نسخ رابط التحدي' : 'تم نسخ رابط الإدارة', 'ok');
  };

  const headerNav = (
    <div className="navRow">
      <button
        type="button"
        className="iconBtn"
        onClick={() => {
          sfx.tap();
          if (step === 1) {
            setStep(0);
            scrollTo(0, 0);
          } else {
            go('/');
          }
        }}
        aria-label="رجوع"
      >
        <IconBack size={20} />
      </button>
      <div className="stepper" aria-label="خطوات إنشاء التحدي">
        {STEPS.map((label, idx) => (
          <div
            key={label}
            className={
              'stepPill' + (idx === step ? ' active' : idx < step ? ' done' : '')
            }
          >
            {idx < step && <IconCheck size={14} />}
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );

  if (step === 0) {
    return (
      <div className="wrap">
        {headerNav}
        <h2>اختر اسمك ورمزك</h2>

        <div className="card row" style={{ gap: 14 }}>
          <span
            role="button"
            tabIndex={0}
            className={pokedAv ? 'is-poked' : undefined}
            style={{ display: 'inline-flex', cursor: 'pointer' }}
            aria-label="تحريك الرمز الشخصي"
            onClick={() => {
              sfx.pop();
              setPokedAv(false);
              requestAnimationFrame(() => setPokedAv(true));
              if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
              pokeTimerRef.current = window.setTimeout(() => setPokedAv(false), 360);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                sfx.pop();
                setPokedAv(false);
                requestAnimationFrame(() => setPokedAv(true));
                if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
                pokeTimerRef.current = window.setTimeout(() => setPokedAv(false), 360);
              }
            }}
          >
            <Avatar id={av} size={76} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="badge">معاينة بطاقتك</div>
            <h3 style={{ margin: '6px 0 2px' }}>
              تحدي <bdi>{name.trim() || 'اسمك'}</bdi>
            </h3>
            <span className="muted">عشرة أسئلة · كم تعرفني؟</span>
          </div>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            sfx.tap();
            start();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <input
            type="text"
            placeholder="اكتب اسمك هنا..."
            maxLength={24}
            value={name}
            onChange={e => setName(e.target.value)}
            enterKeyHint="next"
            autoComplete="name"
            aria-label="اسمك"
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="muted" style={{ fontWeight: 700 }}>
              اختر رمزك الشخصي
            </span>
            <button
              type="button"
              className="btn alt sm"
              style={{ width: 'auto', minHeight: 34, padding: '4px 12px', fontSize: 13 }}
              onClick={() => {
                const pool = AVATARS.filter(a => a !== av);
                const pick = pool[Math.floor(Math.random() * pool.length)];
                if (pick) setAv(pick);
                sfx.pop();
              }}
            >
              <span className="btnIcon">
                <IconSparkle size={14} />
                <span>رمز عشوائي</span>
              </span>
            </button>
          </div>

          <div className="avatars" role="group" aria-label="اختر رمزك الشخصي">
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

          <button type="submit" className="btn" disabled={!name.trim()}>
            استمر
          </button>
        </form>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="wrap">
        {headerNav}
        <h2>حدد الإجابة الصحيحة</h2>

        <div className="stickyBar">
          <div className="top" style={{ marginBottom: 4, flexWrap: 'wrap' }}>
            <span>
              جاهز <span className="num">{readyCount}</span> من{' '}
              <span className="num">10</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {firstIncompleteIdx >= 0 && (
                <button
                  type="button"
                  className="jumpBtn"
                  onClick={() => {
                    sfx.tap();
                    const idx = firstIncompleteIdx;
                    cardRefs.current[idx]?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                    setFocusIdx(idx);
                    if (focusTimerRef.current !== null) clearTimeout(focusTimerRef.current);
                    focusTimerRef.current = window.setTimeout(() => setFocusIdx(null), 1200);
                  }}
                >
                  انتقل للسؤال <span className="num">{firstIncompleteIdx + 1}</span>
                </button>
              )}
              <button
                type="button"
                className="btn alt sm"
                style={{ width: 'auto', minHeight: 36, padding: '6px 12px', fontSize: 13 }}
                onClick={() => {
                  sfx.swap();
                  setQs(pickQuestions());
                  setAns(Array(10).fill(-1));
                  showToast('تم توليد 10 أسئلة جديدة', 'ok');
                }}
              >
                <span className="btnIcon">
                  <IconRefresh size={15} />
                  <span>بدّل كل الأسئلة</span>
                </span>
              </button>
            </div>
          </div>
          <div className="bar">
            <i style={{ transform: `scaleX(${readyCount / 10})` }} />
          </div>
        </div>

        {qs.map((q, i) => {
          const ready = isQuestionReady(q, ans[i]);
          const fieldsFilled = Boolean(q.text.trim() && q.options.every(o => o.trim()));
          return (
            <div
              ref={el => {
                cardRefs.current[i] = el;
              }}
              className={
                'card' +
                (ready ? ' card-ready' : '') +
                (focusIdx === i ? ' card-focus' : '')
              }
              key={q.id}
            >
              <div className="top" style={{ marginBottom: 10 }}>
                <span className="muted">
                  السؤال <span className="num">{i + 1}</span> من{' '}
                  <span className="num">10</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={'statusChip ' + (ready ? 'ok' : 'warn')}>
                    {ready ? 'جاهز' : fieldsFilled ? 'اختر الإجابة' : 'أكمل الخيارات'}
                  </span>
                  <span className="catChip">{CAT_LABEL[q.category]}</span>
                </div>
              </div>

              <input
                value={q.text}
                maxLength={120}
                aria-label={`نص السؤال ${i + 1}`}
                onChange={e => edit(i, x => ({ ...x, text: e.target.value }))}
              />

              {q.options.map((o, k) => (
                <div
                  className={'optRow' + (ans[i] === k ? ' picked' : '')}
                  key={k}
                  style={{ marginTop: 8 }}
                >
                  <button
                    type="button"
                    className={'pickBtn' + (ans[i] === k ? ' on' : '')}
                    aria-pressed={ans[i] === k}
                    aria-label={`تحديد الخيار ${k + 1} كإجابة صحيحة للسؤال ${i + 1}`}
                    onClick={() => {
                      sfx.pop();
                      setAns(prev => prev.map((a, j) => (j === i ? k : a)));
                    }}
                  >
                    {ans[i] === k ? <IconCheck size={15} /> : 'أبجد'[k]}
                  </button>
                  <input
                    value={o}
                    maxLength={60}
                    placeholder={`الخيار ${k + 1}`}
                    aria-label={`نص الخيار ${k + 1} للسؤال ${i + 1}`}
                    onChange={e =>
                      edit(i, x => ({
                        ...x,
                        options: x.options.map((y, j) =>
                          j === k ? e.target.value : y
                        ) as Question['options'],
                      }))
                    }
                  />
                </div>
              ))}

              <button
                type="button"
                className="btn alt sm"
                style={{ marginTop: 12 }}
                onClick={() => {
                  sfx.swap();
                  setQs(prev => replaceQuestion(prev, q.id));
                  setAns(prev => prev.map((a, j) => (j === i ? -1 : a)));
                }}
              >
                <span className="btnIcon">
                  <IconRefresh size={16} />
                  <span>استبدال السؤال</span>
                </span>
              </button>
            </div>
          );
        })}

        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 800,
              marginBottom: 10,
            }}
          >
            <IconClock size={18} />
            <span>المؤقت لكل سؤال</span>
          </div>
          <div className="segGroup" role="group" aria-label="اختر مدة المؤقت">
            {TIMER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={'segBtn' + (timer === opt.value ? ' on' : '')}
                aria-pressed={timer === opt.value}
                onClick={() => {
                  sfx.tap();
                  setTimer(opt.value);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {err && (
          <div className="err" role="alert">
            {err}
          </div>
        )}

        {!valid && (
          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            أكمل نصوص الأسئلة والخيارات وحدد الإجابة الصحيحة لكل سؤال للمتابعة.
          </p>
        )}

        <button
          type="button"
          className="btn"
          disabled={!valid || busy}
          onClick={publish}
        >
          {busy ? 'جارٍ النشر...' : 'تأكيد وانشر التحدي'}
        </button>
      </div>
    );
  }

  const link = `${location.origin}/c/${cid}`;
  const manage = `${location.origin}/manage/${cid}#${secret}`;
  const msg = `تحداك ${name.trim()}: إلى أي مدى تعرفني؟ ${link}`;

  return (
    <div className="wrap">
      <Confetti />
      {headerNav}
      <div style={{ textAlign: 'center', animation: 'popIn 240ms var(--ease-out) both' }}>
        <Popper size={116} />
      </div>
      <h2 style={{ textAlign: 'center' }}>تحديك جاهز للمشاركة!</h2>

      <div className="card">
        <div className="muted" style={{ marginBottom: 6 }}>
          رابط التحدي للأصدقاء
        </div>
        <div className="linkBox" dir="ltr">
          {link}
        </div>
        <div className="btnRow" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn"
            onClick={() => handleCopy('link', link)}
          >
            <span className="btnIcon">
              {copied === 'link' ? <IconCheck size={18} /> : <IconCopy size={18} />}
              <span>{copied === 'link' ? 'تم النسخ' : 'نسخ الرابط'}</span>
            </span>
          </button>
          <a
            className="btn alt"
            style={{ textDecoration: 'none' }}
            href={'https://wa.me/?text=' + encodeURIComponent(msg)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="btnIcon">
              <IconWhatsApp size={18} />
              <span>واتساب</span>
            </span>
          </a>
        </div>
        {'share' in navigator && (
          <button
            type="button"
            className="btn alt"
            style={{ marginTop: 10 }}
            onClick={async () => {
              try {
                await navigator.share({ text: msg });
              } catch (e) {
                if ((e as Error).name !== 'AbortError') {
                  handleCopy('link', msg);
                }
              }
            }}
          >
            <span className="btnIcon">
              <IconShare size={18} />
              <span>مشاركة عبر تطبيق آخر</span>
            </span>
          </button>
        )}
      </div>

      <div className="card">
        <b>رابط الإدارة الخاص بك — احتفظ به ولا تشاركه:</b>
        <div className="linkBox muted" dir="ltr" style={{ marginTop: 8 }}>
          {manage}
        </div>
        <div className="btnRow" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn alt"
            onClick={() => handleCopy('manage', manage)}
          >
            <span className="btnIcon">
              {copied === 'manage' ? (
                <IconCheck size={18} />
              ) : (
                <IconCopy size={18} />
              )}
              <span>{copied === 'manage' ? 'تم النسخ' : 'نسخ رابط الإدارة'}</span>
            </span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => go(`/manage/${cid}#${secret}`)}
          >
            <span className="btnIcon">
              <IconSettings size={18} />
              <span>فتح لوحة التحكم</span>
            </span>
          </button>
        </div>
      </div>

      <button type="button" className="btn alt" onClick={() => go(`/c/${cid}`)}>
        <span className="btnIcon">
          <IconPlay size={18} />
          <span>جرّب اللعب كصديق</span>
        </span>
      </button>
      <button type="button" className="btn alt" onClick={() => go('/')}>
        الصفحة الرئيسية
      </button>
    </div>
  );
}
