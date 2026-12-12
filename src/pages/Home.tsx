import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../sound';
import { ChallengesFeed } from '../components/ChallengesFeed';
import {
  Avatar,
  IconHeart,
  IconPen,
  IconPlay,
  IconRefresh,
  IconShare,
  IconTrophy,
  SparkleBurst,
} from '../Deco';

const HERO_AVATARS = ['p3', 'p1', 'a1'] as const;

const STEPS: { icon: ReactNode; title: string; desc: string }[] = [
  {
    icon: <IconPen size={22} />,
    title: 'جهّز',
    desc: 'اكتب 10 أسئلة عنك وحدد إجاباتها الصح.',
  },
  {
    icon: <IconShare size={22} />,
    title: 'شارك',
    desc: 'ارسل رابط التحدي لأصحابك على واتساب أو إنستغرام.',
  },
  {
    icon: <IconTrophy size={22} />,
    title: 'شوف',
    desc: 'اكتشف مين يعرفك عن جد وشوف ترتيب الأصحاب.',
  },
];

interface TeaserQuestion {
  text: string;
  options: [string, string, string, string];
  reaction: string;
}

const TEASER_QUESTIONS: TeaserQuestion[] = [
  {
    text: 'إيش أكثر تطبيق تقضي عليه وقتك؟',
    options: ['إنستغرام', 'واتساب', 'تيك توك', 'يوتيوب'],
    reaction: 'أوه! تخمين جريء — أصحابك الحقيقيين بيعرفون على طول!',
  },
  {
    text: 'كيف ترد عادةً على رسالة فجأة؟',
    options: ['على طول', 'بعد ساعة', 'أطنشها لين الليل', 'بمقطع أو صورة تضحك'],
    reaction: 'ههه! كلنا نعرف هذاك الصاحب اللي يرد بعد أسبوع.',
  },
  {
    text: 'إيش مشروبك المفضل بأي وقت؟',
    options: ['قهوة', 'شاي', 'عصير', 'موية'],
    reaction: 'اختيار رايق! حطه باختبارك وشوف مين مركز بتفاصيلك.',
  },
  {
    text: 'كيف تضحك لما تكتب؟',
    options: ['هههه', '😂😂', 'ههههههه طويلة كثير', 'أكتب «ضحكت»'],
    reaction: 'الضحكة بالكتابة تفضح الشخصية! خلينا نشوف إذا يعرفونها.',
  },
];

export default function Home({ go }: { go: (p: string) => void }) {
  const [pokedLogo, setPokedLogo] = useState(false);
  const [pokedAv, setPokedAv] = useState<number | null>(null);
  const [teaserIdx, setTeaserIdx] = useState(0);
  const [picked, setPicked] = useState(-1);
  const logoTimerRef = useRef<number | null>(null);
  const avTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (logoTimerRef.current !== null) clearTimeout(logoTimerRef.current);
      if (avTimerRef.current !== null) clearTimeout(avTimerRef.current);
    };
  }, []);

  const teaser = TEASER_QUESTIONS[teaserIdx];

  const pokeLogo = () => {
    sfx.pop();
    setPokedLogo(false);
    requestAnimationFrame(() => setPokedLogo(true));
    if (logoTimerRef.current !== null) clearTimeout(logoTimerRef.current);
    logoTimerRef.current = window.setTimeout(() => setPokedLogo(false), 360);
  };

  const pokeAvatar = (idx: number) => {
    sfx.tap();
    setPokedAv(null);
    requestAnimationFrame(() => setPokedAv(idx));
    if (avTimerRef.current !== null) clearTimeout(avTimerRef.current);
    avTimerRef.current = window.setTimeout(() => setPokedAv(null), 360);
  };

  return (
    <div className="wrap">
      <div className="logo">
        <span
          role="button"
          tabIndex={0}
          className={pokedLogo ? 'is-poked' : undefined}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          onClick={pokeLogo}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pokeLogo();
            }
          }}
          aria-label="بتتي و بتتا"
        >
          <span>بتتي و بتتا</span>
          <IconHeart size={28} />
        </span>
        <small>BATATI BATATA</small>
      </div>

      <div className="heroCard">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 4,
          }}
        >
          {HERO_AVATARS.map((id, idx) => (
            <span
              key={id}
              className={pokedAv === idx ? 'is-poked' : undefined}
              onClick={() => pokeAvatar(idx)}
              style={{
                display: 'inline-flex',
                borderRadius: '50%',
                border: '3px solid var(--surface)',
                boxShadow: '0 2px 8px rgba(24, 24, 27, 0.08)',
                marginInlineStart: idx === 0 ? 0 : -14,
                position: 'relative',
                zIndex: idx === 1 ? 2 : 1,
                cursor: 'pointer',
              }}
            >
              <Avatar id={id} size={idx === 1 ? 76 : 62} />
            </span>
          ))}
        </div>
        <h1 style={{ marginTop: 14 }}>واش يا صاحبي، قد إيش تعرفني؟</h1>
        <p style={{ margin: '8px 0 18px' }}>10 أسئلة تكشف إذا تعرفني صح ولا لا — ورّينا شطارتك!</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            sfx.tap();
            go('/create');
          }}
        >
          جهّز اختباري
        </button>
        {import.meta.env.VITE_DEMO && (
          <button
            type="button"
            className="btn alt"
            style={{ marginTop: 10 }}
            onClick={() => {
              sfx.tap();
              go('/c/demo');
            }}
          >
            <span className="btnIcon">
              <IconPlay size={18} />
              <span>جرّب تحدي جاهز</span>
            </span>
          </button>
        )}
        <p className="muted" style={{ margin: '12px 0 0' }}>
          بدون تسجيل · مجاني · ياخذ دقيقتين بس
        </p>
      </div>

      <div className="quote">
        <div className="muted">جرّب سؤال عالسريع</div>
        <b style={{ fontFamily: 'Cairo', fontSize: 20, display: 'block', marginTop: 4 }}>
          {teaser.text}
        </b>
        <div className="teaserGrid">
          {teaser.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              className={'teaserOpt' + (picked === idx ? ' is-picked' : '')}
              aria-pressed={picked === idx}
              onClick={() => {
                setPicked(idx);
                sfx.correct(1);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
        {picked >= 0 && (
          <div className="teaserReact" key={`${teaserIdx}-${picked}`}>
            <SparkleBurst />
            <span>{teaser.reaction}</span>
          </div>
        )}
        <div className="teaserFoot">
          <button
            type="button"
            className="btn alt sm"
            style={{ width: 'auto' }}
            onClick={() => {
              sfx.swap();
              setTeaserIdx(idx => (idx + 1) % TEASER_QUESTIONS.length);
              setPicked(-1);
            }}
          >
            <span className="btnIcon">
              <IconRefresh size={15} />
              <span>سؤال ثاني</span>
            </span>
          </button>
        </div>
      </div>

      <ChallengesFeed go={go} />

      <h2>كيف تلعب؟</h2>
      <div className="steps">
        {STEPS.map((s, i) => (
          <div className="card step" key={s.title}>
            <b>{s.icon}</b>
            <div>
              <span className="badge">خطوة <span className="num">{i + 1}</span></span>
              <h3 style={{ margin: '2px 0' }}>{s.title}</h3>
              <span className="muted">{s.desc}</span>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn"
        onClick={() => {
          sfx.tap();
          go('/create');
        }}
      >
        يلا نبدأ التحدي
      </button>

      <p
        className="muted"
        style={{
          textAlign: 'center',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          margin: 0,
        }}
      >
        <span>انعمل بكل حب عشان الأصحاب</span>
        <IconHeart size={15} />
        <span>· بتتي و بتتا</span>
        <button
          type="button"
          className="footerAdminLink"
          onClick={() => {
            sfx.tap();
            go('/admin');
          }}
        >
          إدارة
        </button>
      </p>
    </div>
  );
}
