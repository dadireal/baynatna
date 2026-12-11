import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../sound';
import {
  Gift,
  Hero,
  IconHeart,
  IconPen,
  IconPlay,
  IconRefresh,
  IconShare,
  IconTrophy,
  PhoneMock,
  Popper,
  SparkleBurst,
} from '../Deco';

const STEPS: { icon: ReactNode; bg: string; title: string; desc: string }[] = [
  {
    icon: <IconPen size={24} />,
    bg: '#FFE3DC',
    title: 'أنشئ',
    desc: 'اكتب عشرة أسئلة عنك وحدد إجاباتها الصحيحة.',
  },
  {
    icon: <IconShare size={24} />,
    bg: '#FFF0C9',
    title: 'شارك',
    desc: 'أرسل رابط التحدي لأصدقائك عبر واتساب أو إنستغرام.',
  },
  {
    icon: <IconTrophy size={24} />,
    bg: '#DDEEE2',
    title: 'اكتشف',
    desc: 'تعرف من يعرفك حقاً وشاهد ترتيب الأصدقاء.',
  },
];

interface TeaserQuestion {
  text: string;
  options: [string, string, string, string];
  reaction: string;
}

const TEASER_QUESTIONS: TeaserQuestion[] = [
  {
    text: 'ما التطبيق الذي أستخدمه أكثر؟',
    options: ['إنستغرام', 'واتساب', 'تيك توك', 'يوتيوب'],
    reaction: 'أوه! تخمين جريء — أصدقاؤك الحقيقيون سيعرفون فوراً!',
  },
  {
    text: 'كيف أرد عادةً على رسالة مفاجئة؟',
    options: ['فوراً', 'بعد ساعة', 'أتجاهلها حتى المساء', 'بصورة مضحكة'],
    reaction: 'ههه! كلنا نعرف ذاك الصديق الذي يرد بعد أسبوع.',
  },
  {
    text: 'ما مشروبي المفضل في أي وقت؟',
    options: ['قهوة', 'شاي', 'عصير', 'ماء'],
    reaction: 'اختيار موفق! ضعه في اختبارك واختبر من ينتبه لتفاصيلك.',
  },
  {
    text: 'ما أسلوبي في الضحك كتابةً؟',
    options: ['هههه', '😂😂', 'ههه طويلة جداً', 'أكتب «ضحكت»'],
    reaction: 'الضحكة المكتوبة تفضح الشخصية! لنرَ إن كانوا يعرفونها.',
  },
];

export default function Home({ go }: { go: (p: string) => void }) {
  const [pokedLogo, setPokedLogo] = useState(false);
  const [teaserIdx, setTeaserIdx] = useState(0);
  const [picked, setPicked] = useState(-1);
  const logoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (logoTimerRef.current !== null) clearTimeout(logoTimerRef.current);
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
          aria-label="بيناتنا"
        >
          <span>بيناتنا</span>
          <IconHeart size={28} />
        </span>
        <small>BAYNATNA</small>
      </div>

      <div className="heroCard">
        <Hero />
        <h1 style={{ marginTop: 14 }}>إلى أي مدى تعرفني؟</h1>
        <p style={{ margin: '8px 0 18px' }}>عشرة أسئلة تكشف مدى معرفتك بي!</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            sfx.tap();
            go('/create');
          }}
        >
          أنشئ اختباري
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
              <span>جرّب اختباراً جاهزاً</span>
            </span>
          </button>
        )}
        <p className="muted" style={{ margin: '12px 0 0' }}>
          بدون تسجيل · مجاني · يستغرق دقيقتين فقط
        </p>
      </div>

      <div className="sceneRow">
        <Popper />
        <PhoneMock />
        <Gift />
      </div>

      <div className="quote">
        <div className="muted">جرّب سؤالاً سريعاً</div>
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
            style={{ width: 'auto', minHeight: 36, padding: '6px 14px', fontSize: 13.5 }}
            onClick={() => {
              sfx.swap();
              setTeaserIdx(idx => (idx + 1) % TEASER_QUESTIONS.length);
              setPicked(-1);
            }}
          >
            <span className="btnIcon">
              <IconRefresh size={15} />
              <span>سؤال آخر</span>
            </span>
          </button>
        </div>
      </div>

      <h2>كيف تلعب؟</h2>
      <div className="steps">
        {STEPS.map((s, i) => (
          <div className="card step" key={s.title}>
            <b style={{ background: s.bg }}>{s.icon}</b>
            <div>
              <span className="badge">الخطوة <span className="num">{i + 1}</span></span>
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
        ابدأ التحدي الآن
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
        <span>صُنع بكل حب لأجل الأصدقاء</span>
        <IconHeart size={15} />
        <span>· بيناتنا</span>
      </p>
    </div>
  );
}
