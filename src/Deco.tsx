import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Gift as LucideGift,
  Heart,
  LogOut,
  MessageCircle,
  Moon,
  Music,
  PartyPopper,
  PenLine,
  Pin,
  Play,
  RotateCw,
  Settings2,
  Share2,
  Shield,
  Shuffle,
  Star,
  Sun,
  Trash2,
  Trophy as LucideTrophy,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react';
import { sfx } from './sound';

const COLORS = ['#FF6B57', '#FFC857', '#78A083', '#D94E34', '#FFB7A8'];
const N = '#1E2538';

export interface IconProps {
  size?: number;
  className?: string;
}

const ICON_STYLE: CSSProperties = {
  display: 'inline-block',
  verticalAlign: 'middle',
  flexShrink: 0,
};

function makeIcon(IconComponent: LucideIcon) {
  return function WrappedIcon({ size = 20, className }: IconProps) {
    return (
      <IconComponent
        size={size}
        strokeWidth={size <= 16 ? 2 : 1.85}
        className={className}
        style={ICON_STYLE}
        aria-hidden="true"
      />
    );
  };
}

export const IconHeart = makeIcon(Heart);
export const IconMusic = makeIcon(Music);
export const IconEye = makeIcon(Eye);
export const IconEyeOff = makeIcon(EyeOff);
export const IconLogOut = makeIcon(LogOut);
export const IconPin = makeIcon(Pin);
export const IconShield = makeIcon(Shield);
export const IconShuffle = makeIcon(Shuffle);
export const IconStar = makeIcon(Star);
export const IconPen = makeIcon(PenLine);
export const IconShare = makeIcon(Share2);
export const IconTrophy = makeIcon(LucideTrophy);
export const IconCopy = makeIcon(Copy);
export const IconCheck = makeIcon(Check);
export const IconClose = makeIcon(X);
export const IconWhatsApp = makeIcon(MessageCircle);
export const IconBack = makeIcon(ArrowRight);
export const IconRefresh = makeIcon(RotateCw);
export const IconClock = makeIcon(Clock);
export const IconPlay = makeIcon(Play);
export const IconSettings = makeIcon(Settings2);
export const IconTrash = makeIcon(Trash2);
export const IconCrown = makeIcon(Crown);
export const IconVolumeOn = makeIcon(Volume2);
export const IconVolumeOff = makeIcon(VolumeX);
export const IconFlame = makeIcon(Flame);
export const IconAward = makeIcon(Award);
export const IconMoon = makeIcon(Moon);
export const IconSun = makeIcon(Sun);

export function IconLantern({ size = 20, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size <= 16 ? 2 : 1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={ICON_STYLE}
      aria-hidden="true"
    >
      <path d="M12 2.5v2" />
      <path d="M9 5.5h6l-1 2h-4l-1-2z" />
      <path d="M7.5 8.5h9l1.2 6.5-2.7 4.5H9L6.3 15l1.2-6.5z" />
      <path d="M12 12.2v3.6" />
      <path d="M9.5 21.5h5" />
    </svg>
  );
}

const SPARK_DIRS: [string, string, string][] = [
  ['0px', '-38px', '#FFC857'],
  ['32px', '-28px', '#FF6B57'],
  ['46px', '0px', '#78A083'],
  ['30px', '28px', '#FFC857'],
  ['0px', '36px', '#FF6B57'],
  ['-30px', '28px', '#78A083'],
  ['-46px', '0px', '#FFC857'],
  ['-32px', '-28px', '#FF6B57'],
];

export const SparkleBurst = () => (
  <span className="sparkBurst" aria-hidden="true">
    {SPARK_DIRS.map(([dx, dy, color], idx) => (
      <span
        key={idx}
        className="sparkDot"
        style={
          {
            '--dx': dx,
            '--dy': dy,
            background: color,
          } as React.CSSProperties
        }
      />
    ))}
  </span>
);

export const IconMedal = ({
  rank,
  size = 22,
  className,
}: IconProps & { rank: 1 | 2 | 3 }) => {
  const palette = {
    1: { bg: '#D49B2A', ring: '#F3D58D', text: '#FFFFFF' },
    2: { bg: '#8E97A4', ring: '#D7DCE3', text: '#FFFFFF' },
    3: { bg: '#B97A4A', ring: '#E6C2A3', text: '#FFFFFF' },
  }[rank];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
      style={ICON_STYLE}
    >
      <circle cx="12" cy="12" r="10.5" fill={palette.bg} />
      <circle cx="12" cy="12" r="8.25" stroke={palette.ring} strokeWidth="1.2" strokeOpacity="0.85" />
      <text
        x="12"
        y="15.8"
        textAnchor="middle"
        fontFamily="Cairo, Tahoma, sans-serif"
        fontWeight="800"
        fontSize="11.5"
        fill={palette.text}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {rank}
      </text>
    </svg>
  );
};

export const Confetti = () => (
  <>
    {Array.from({ length: 34 }, (_, i) => (
      <span
        key={i}
        className="conf"
        aria-hidden="true"
        style={{
          left: `${(i * 29) % 100}%`,
          background: COLORS[i % 5],
          animationDuration: `${2.4 + (i % 5) * 0.5}s`,
          animationDelay: `${(i % 7) * 0.12}s`,
        }}
      />
    ))}
  </>
);

export const Ring = ({ left, total }: { left: number; total: number }) => {
  const r = 20;
  const c = 2 * Math.PI * r;
  const ratio = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
  const urgent = left <= 5;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r={r} fill="#FFFFFF" stroke="#F1E2D0" strokeWidth="5" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke={urgent ? '#D94E34' : '#FF6B57'}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - ratio)}
        transform="rotate(-90 28 28)"
        style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 220ms ease' }}
      />
      <text
        x="28"
        y="34"
        textAnchor="middle"
        fontFamily="Cairo, Tahoma, sans-serif"
        fontWeight="800"
        fontSize="17"
        fill={urgent ? '#D94E34' : N}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {left}
      </text>
    </svg>
  );
};

export const Face = () => (
  <svg className="face" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="52" fill="#FFC857" stroke="#E5A230" strokeWidth="3.5" />
    <ellipse cx="44" cy="36" rx="18" ry="8" fill="#FFE69A" opacity="0.55" transform="rotate(-18 44 36)" />
    <ellipse cx="36" cy="70" rx="9" ry="5.5" fill="#FF8C7A" opacity="0.65" />
    <ellipse cx="84" cy="70" rx="9" ry="5.5" fill="#FF8C7A" opacity="0.65" />
    <path d="M37 51q7-9 14 0M69 51q7-9 14 0" stroke={N} strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M39 73q21 21 42 0z" fill="#FFFFFF" stroke={N} strokeWidth="3.5" strokeLinejoin="round" />
  </svg>
);

type HumanKind = 'hoodie' | 'beard' | 'wavy' | 'curls' | 'hijab' | 'bun' | 'cap' | 'phones';
interface HumanSpec {
  bg: string;
  bg2: string;
  skin: string;
  hair: string;
  outfit: string;
  kind: HumanKind;
}

const P: HumanSpec[] = [
  { bg: '#FFE4DC', bg2: '#FFD0C4', skin: '#F4C4A0', hair: '#3B2820', outfit: '#FF6B57', kind: 'hoodie' },
  { bg: '#DFEFE4', bg2: '#C8E1D0', skin: '#CE9164', hair: '#23283B', outfit: '#78A083', kind: 'beard' },
  { bg: '#FFF2CE', bg2: '#FFE3A0', skin: '#F7D4B8', hair: '#8D492A', outfit: '#FFC857', kind: 'wavy' },
  { bg: '#E6E9FB', bg2: '#D2D7F6', skin: '#8B5638', hair: '#1E2538', outfit: '#D94E34', kind: 'curls' },
  { bg: '#FFF2CE', bg2: '#FFE4A8', skin: '#E9B78E', hair: '#78A083', outfit: '#FF6B57', kind: 'hijab' },
  { bg: '#E0EFE5', bg2: '#CBE3D3', skin: '#F5CFB0', hair: '#D1892C', outfit: '#D94E34', kind: 'bun' },
  { bg: '#E4EAFA', bg2: '#CFDAF5', skin: '#CC8E60', hair: '#3B2820', outfit: '#FFC857', kind: 'cap' },
  { bg: '#FFE5DE', bg2: '#FFD2C6', skin: '#F2C19A', hair: '#1E2538', outfit: '#78A083', kind: 'phones' },
];

type AnimalKind = 'fox' | 'cat' | 'bear' | 'panda';
const A: { bg: string; bg2: string; kind: AnimalKind }[] = [
  { bg: '#FFE4DC', bg2: '#FFD0C3', kind: 'fox' },
  { bg: '#FFF2CE', bg2: '#FFE4A8', kind: 'cat' },
  { bg: '#DFEFE4', bg2: '#C9E2D1', kind: 'bear' },
  { bg: '#E5E8FA', bg2: '#D2D7F4', kind: 'panda' },
];

export const AVATAR_IDS = [
  ...P.map((_, i) => `p${i + 1}`),
  ...A.map((_, i) => `a${i + 1}`),
];

const KawaiiEyes = ({ y = 52, grin = false }: { y?: number; grin?: boolean }) => (
  <>
    <circle cx="42" cy={y} r="3.1" fill={N} />
    <circle cx="58" cy={y} r="3.1" fill={N} />
    <circle cx="43.1" cy={y - 1.1} r="1.15" fill="#FFFFFF" />
    <circle cx="59.1" cy={y - 1.1} r="1.15" fill="#FFFFFF" />
    <circle cx="41.1" cy={y + 1} r="0.55" fill="#FFFFFF" opacity="0.7" />
    <circle cx="57.1" cy={y + 1} r="0.55" fill="#FFFFFF" opacity="0.7" />
    <ellipse cx="35.5" cy={y + 6.5} rx="4.6" ry="2.6" fill="#FF8C7A" opacity="0.55" />
    <ellipse cx="64.5" cy={y + 6.5} rx="4.6" ry="2.6" fill="#FF8C7A" opacity="0.55" />
    {grin ? (
      <path d={`M42 ${y + 6.5}q8 9 16 0z`} fill="#FFFFFF" stroke={N} strokeWidth="2" strokeLinejoin="round" />
    ) : (
      <path d={`M44 ${y + 7}q6 6 12 0`} stroke={N} strokeWidth="2.3" fill="none" strokeLinecap="round" />
    )}
  </>
);

export function Avatar({
  id,
  size = 64,
  className,
}: {
  id: string;
  size?: number;
  className?: string;
}) {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `${id}-${rawUid || '0'}`;
  const clipId = `av-clip-${uid}`;
  const bgId = `av-bg-${uid}`;

  const pi = id.startsWith('p') ? (+id.slice(1) - 1) % P.length : -1;
  if (pi >= 0 && Number.isFinite(pi)) {
    const { bg, bg2, skin, hair, outfit, kind } = P[pi];
    return (
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={className}
        style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: '50%', flexShrink: 0 }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="50" />
          </clipPath>
          <radialGradient id={bgId} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="55%" stopColor={bg} stopOpacity="1" />
            <stop offset="100%" stopColor={bg2} stopOpacity="1" />
          </radialGradient>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <circle cx="50" cy="50" r="50" fill={bg2} />
          <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />

          {/* Back hair / hijab / curls / bun layers */}
          {kind === 'wavy' && (
            <>
              <path d="M22 58c-2-18 6-36 28-36s30 18 28 36c-2 15-6 26-10 30H32c-4-4-8-15-10-30z" fill={hair} />
              <circle cx="24" cy="64" r="8" fill={hair} />
              <circle cx="76" cy="64" r="8" fill={hair} />
            </>
          )}
          {kind === 'curls' && (
            <>
              {[
                [26, 46, 11], [28, 32, 11], [40, 23, 12], [56, 22, 12],
                [70, 30, 11], [74, 45, 11], [27, 59, 9], [73, 59, 9],
              ].map(([cx, cy, r], k) => (
                <circle key={k} cx={cx} cy={cy} r={r} fill={hair} />
              ))}
            </>
          )}
          {kind === 'hijab' && (
            <path d="M21 62c0-24 11-40 29-40s29 16 29 40l4 38H17l4-38z" fill="#648B6F" />
          )}
          {kind === 'bun' && (
            <>
              <circle cx="50" cy="19" r="9.5" fill={hair} />
              <path d="M41 25q9-4 18 0" stroke="#FF6B57" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Shoulders & outfit */}
          <path d="M18 102c0-20 14-27 32-27s32 7 32 27z" fill={outfit} />
          {kind === 'hoodie' && (
            <>
              <path d="M32 76q18 10 36 0" stroke="#D94E34" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M43 81v11M57 81v11" stroke="#FFF9F2" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          {kind === 'beard' && (
            <path d="M39 76q11 8 22 0" stroke="#FFF9F2" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          {kind === 'wavy' && (
            <path d="M38 75q6 7 12 1q6 6 12-1" fill="#FFF9F2" />
          )}
          {kind === 'cap' && (
            <path d="M39 76q11 7 22 0" stroke="#FF6B57" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          )}
          {kind === 'hijab' && (
            <path d="M23 64c4 15 16 25 27 25s23-10 27-25l5 36H18l5-36z" fill={hair} />
          )}

          {/* Neck */}
          <rect x="44" y="66" width="12" height="12" rx="5" fill={skin} />

          {/* Ears */}
          {kind !== 'hijab' && (
            <>
              <circle cx="28" cy="52" r="4.5" fill={skin} />
              <circle cx="72" cy="52" r="4.5" fill={skin} />
            </>
          )}

          {/* Coral earrings for p6 */}
          {kind === 'bun' && (
            <>
              <circle cx="28" cy="57.5" r="3" fill="#FF6B57" />
              <circle cx="72" cy="57.5" r="3" fill="#FF6B57" />
            </>
          )}

          {/* Head */}
          <circle cx="50" cy="50" r={kind === 'hijab' ? 19.5 : 21.5} fill={skin} />

          {/* Hijab cream inner rim + draped scarf fold + pearl pin */}
          {kind === 'hijab' && (
            <>
              <path d="M30 48c2-14 10-20 20-20s18 6 20 20c-5-8-12-11-20-11s-15 3-20 11z" fill="#FFF9F2" opacity="0.9" />
              <path d="M29 48c0-15 9-24 21-24s21 9 21 24c-6-10-14-14-21-14s-15 4-21 14z" fill={hair} />
              <path d="M31 66q19 10 38 0" stroke="#5D8468" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="33" cy="69" r="3" fill="#FFF9F2" stroke="#E8D8C6" strokeWidth="1" />
            </>
          )}

          {/* Front hair & bangs */}
          {kind === 'hoodie' && (
            <path d="M28 49c0-17 9-25 22-25s22 8 22 25c-4-9-10-12-16-12-4 0-6 3-11 4-6 1-12-2-17 8z" fill={hair} />
          )}
          {kind === 'beard' && (
            <>
              <path d="M28 46c1-15 10-23 22-23s21 8 22 23c-5-9-13-12-22-12s-17 3-22 12z" fill={hair} />
              <path d="M29 53c1 15 9 23 21 23s20-8 21-23c-5 7-12 10-21 10s-16-3-21-10z" fill={hair} />
              <path d="M42 58q8-3 16 0" stroke={hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </>
          )}
          {kind === 'wavy' && (
            <>
              <path d="M28 49c1-15 10-23 22-23s21 8 22 23c-7-9-13-12-22-12-8 0-15 3-22 12z" fill={hair} />
              {/* Tiny gold star clip */}
              <path
                d="M65 34l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z"
                fill="#FFC857"
                stroke="#D98A1A"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            </>
          )}
          {kind === 'curls' && (
            <path d="M30 43c2-9 9-14 20-14s18 5 20 14c-6-5-13-6-20-6s-14 1-20 6z" fill={hair} />
          )}
          {kind === 'bun' && (
            <path d="M28 48c1-15 10-23 22-23s21 8 22 23c-6-9-14-12-22-12s-16 3-22 12z" fill={hair} />
          )}
          {kind === 'cap' && (
            <>
              <path d="M29 45c2-11 10-18 21-18s19 7 21 18z" fill="#FF6B57" />
              <circle cx="50" cy="34" r="3.5" fill="#FFF9F2" />
              <rect x="23" y="42" width="54" height="5.5" rx="2.75" fill="#D94E34" />
            </>
          )}
          {kind === 'phones' && (
            <path d="M28 47c1-15 10-23 22-23s21 8 22 23c-5-9-12-12-22-12s-17 3-22 12z" fill={hair} />
          )}

          {/* Eyes, cheeks, mouth */}
          <KawaiiEyes y={kind === 'cap' ? 54 : 51} grin={kind === 'cap'} />

          {/* Round glasses for p4 */}
          {kind === 'curls' && (
            <g stroke="#FFC857" strokeWidth="2" fill="none">
              <circle cx="41.5" cy="51" r="6.8" fill="#FFFFFF" fillOpacity="0.14" />
              <circle cx="58.5" cy="51" r="6.8" fill="#FFFFFF" fillOpacity="0.14" />
              <path d="M48.3 51h3.4" />
            </g>
          )}

          {/* Cozy headphones for p8 */}
          {kind === 'phones' && (
            <g>
              <path d="M26 48c0-15 10-26 24-26s24 11 24 26" stroke="#FF6B57" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <rect x="21" y="43" width="8.5" height="16" rx="4.2" fill="#1E2538" />
              <rect x="70.5" y="43" width="8.5" height="16" rx="4.2" fill="#1E2538" />
              <rect x="22.8" y="46" width="4" height="10" rx="2" fill="#FFC857" />
              <rect x="73.2" y="46" width="4" height="10" rx="2" fill="#FFC857" />
            </g>
          )}
        </g>
      </svg>
    );
  }

  const ai = (+id.slice(1) - 1) % A.length;
  const { bg, bg2, kind } = A[Number.isFinite(ai) && ai >= 0 ? ai : 0];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: '50%', flexShrink: 0 }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <radialGradient id={bgId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="55%" stopColor={bg} stopOpacity="1" />
          <stop offset="100%" stopColor={bg2} stopOpacity="1" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="50" fill={bg2} />
        <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />

        {kind === 'fox' && (
          <>
            {/* Shoulders hint */}
            <path d="M22 102c2-16 14-22 28-22s26 6 28 22z" fill="#F47C3C" />
            <path d="M36 80q14 14 28 0v22H36z" fill="#FFF9F2" />
            {/* Pointed ears */}
            <path d="M22 48L25 18l21 15z" fill="#F47C3C" stroke="#F47C3C" strokeWidth="3" strokeLinejoin="round" />
            <path d="M78 48L75 18L54 33z" fill="#F47C3C" stroke="#F47C3C" strokeWidth="3" strokeLinejoin="round" />
            <path d="M26 42l2-15 12 9z" fill="#FFD1C4" />
            <path d="M74 42l-2-15-12 9z" fill="#FFD1C4" />
            {/* Head + fluffy white cheek tufts */}
            <ellipse cx="50" cy="56" rx="29" ry="25" fill="#F47C3C" />
            <path d="M20 57l-4 5 7 3-4 4 8 1c5 8 14 12 23 12s18-4 23-12l8-1-4-4 7-3-4-5c-9 5-19 2-30-6-11 8-21 11-30 6z" fill="#FFF9F2" />
            {/* Eyes + sparkles */}
            <circle cx="39" cy="51" r="3" fill={N} />
            <circle cx="61" cy="51" r="3" fill={N} />
            <circle cx="40" cy="49.9" r="1.1" fill="#FFFFFF" />
            <circle cx="62" cy="49.9" r="1.1" fill="#FFFFFF" />
            <ellipse cx="32" cy="58" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.55" />
            <ellipse cx="68" cy="58" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.55" />
            {/* Nose + smile */}
            <ellipse cx="50" cy="60" rx="3.8" ry="2.7" fill={N} />
            <path d="M50 63v2.5M45 67q5 4 10 0" stroke={N} strokeWidth="2.1" fill="none" strokeLinecap="round" />
          </>
        )}

        {kind === 'cat' && (
          <>
            <path d="M22 102c2-16 14-22 28-22s26 6 28 22z" fill="#B7C0CF" />
            {/* Ears */}
            <path d="M23 46L26 19l19 14z" fill="#B7C0CF" stroke="#B7C0CF" strokeWidth="3" strokeLinejoin="round" />
            <path d="M77 46L74 19L55 33z" fill="#B7C0CF" stroke="#B7C0CF" strokeWidth="3" strokeLinejoin="round" />
            <path d="M27 40l2-13 11 8z" fill="#FFB7A8" />
            <path d="M73 40l-2-13-11 8z" fill="#FFB7A8" />
            {/* Head */}
            <ellipse cx="50" cy="55" rx="28" ry="24" fill="#DCE1EA" />
            {/* Tabby stripes */}
            <path d="M50 32v7M44 33l1.5 6M56 33l-1.5 6M24 51h7M24 56h6M76 51h-7M76 56h-6" stroke="#7D879B" strokeWidth="2.4" strokeLinecap="round" />
            {/* Cream muzzle */}
            <ellipse cx="50" cy="63" rx="11" ry="8" fill="#FFF9F2" />
            {/* Eyes + sparkles */}
            <circle cx="39" cy="51" r="3" fill={N} />
            <circle cx="61" cy="51" r="3" fill={N} />
            <circle cx="40" cy="49.9" r="1.1" fill="#FFFFFF" />
            <circle cx="62" cy="49.9" r="1.1" fill="#FFFFFF" />
            <ellipse cx="32" cy="58" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.55" />
            <ellipse cx="68" cy="58" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.55" />
            {/* Pink nose + :3 smile + whiskers */}
            <polygon points="47,59 53,59 50,62.5" fill="#FF7B68" />
            <path d="M44 64.5q3 3 6 0q3 3 6 0" stroke={N} strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M23 59l11 1.5M23 64l11-1M77 59l-11 1.5M77 64l-11-1" stroke="#7D879B" strokeWidth="1.5" strokeLinecap="round" />
            {/* Coral collar + gold bell */}
            <path d="M33 77q17 6 34 0" stroke="#FF6B57" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <circle cx="50" cy="83" r="4.8" fill="#FFC857" stroke="#D98A1A" strokeWidth="1.4" />
            <circle cx="50" cy="84" r="1.2" fill="#D98A1A" />
          </>
        )}

        {kind === 'bear' && (
          <>
            <path d="M22 102c2-16 14-22 28-22s26 6 28 22z" fill="#A9744F" />
            {/* Round ears */}
            <circle cx="28" cy="32" r="10.5" fill="#A9744F" />
            <circle cx="72" cy="32" r="10.5" fill="#A9744F" />
            <circle cx="28" cy="32" r="5.5" fill="#F2D2B1" />
            <circle cx="72" cy="32" r="5.5" fill="#F2D2B1" />
            {/* Head */}
            <ellipse cx="50" cy="55" rx="28.5" ry="25" fill="#B27B52" />
            {/* Cream snout */}
            <ellipse cx="50" cy="63" rx="13" ry="10" fill="#F6DEC2" />
            {/* Eyes + sparkles */}
            <circle cx="38.5" cy="50" r="3" fill={N} />
            <circle cx="61.5" cy="50" r="3" fill={N} />
            <circle cx="39.5" cy="48.9" r="1.1" fill="#FFFFFF" />
            <circle cx="62.5" cy="48.9" r="1.1" fill="#FFFFFF" />
            <ellipse cx="31.5" cy="58" rx="4.2" ry="2.5" fill="#FF8C7A" opacity="0.5" />
            <ellipse cx="68.5" cy="58" rx="4.2" ry="2.5" fill="#FF8C7A" opacity="0.5" />
            {/* Nose + smile */}
            <ellipse cx="50" cy="59.5" rx="4.2" ry="3" fill={N} />
            <path d="M50 62.5v2.5M45 67q5 4 10 0" stroke={N} strokeWidth="2.1" fill="none" strokeLinecap="round" />
            {/* Cozy coral scarf */}
            <path d="M32 78q18 6 36 0" stroke="#FF6B57" strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        )}

        {kind === 'panda' && (
          <>
            <path d="M22 102c2-16 14-22 28-22s26 6 28 22z" fill={N} />
            {/* Ears */}
            <circle cx="28" cy="32" r="10.5" fill={N} />
            <circle cx="72" cy="32" r="10.5" fill={N} />
            {/* Head */}
            <ellipse cx="50" cy="55" rx="28.5" ry="25" fill="#FFFDF9" stroke="#E5DDD3" strokeWidth="1.6" />
            {/* Tilted eye patches */}
            <ellipse cx="38" cy="52" rx="7.5" ry="9" fill={N} transform="rotate(20 38 52)" />
            <ellipse cx="62" cy="52" rx="7.5" ry="9" fill={N} transform="rotate(-20 62 52)" />
            {/* Kawaii eyes inside patches */}
            <circle cx="39" cy="51.5" r="2.6" fill="#FFFFFF" />
            <circle cx="61" cy="51.5" r="2.6" fill="#FFFFFF" />
            <circle cx="39" cy="51.8" r="1.4" fill={N} />
            <circle cx="61" cy="51.8" r="1.4" fill={N} />
            <circle cx="39.8" cy="50.7" r="0.8" fill="#FFFFFF" />
            <circle cx="61.8" cy="50.7" r="0.8" fill="#FFFFFF" />
            <ellipse cx="31" cy="61" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.6" />
            <ellipse cx="69" cy="61" rx="4.2" ry="2.4" fill="#FF8C7A" opacity="0.6" />
            {/* Nose + smile */}
            <ellipse cx="50" cy="60.5" rx="3.8" ry="2.7" fill={N} />
            <path d="M44.5 65.5q2.8 3 5.5 0q2.8 3 5.5 0" stroke={N} strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* Tiny sage bamboo leaf near ear */}
            <path d="M68 25c6-5 14-3 15 3-5 4-12 3-15-3z" fill="#78A083" stroke="#5D8468" strokeWidth="1.2" />
            <path d="M68 25l9 1.5" stroke="#5D8468" strokeWidth="1.1" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

export function Hero() {
  const [poked, setPoked] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const poke = (idx: number) => {
    sfx.tap();
    setPoked(null);
    requestAnimationFrame(() => setPoked(idx));
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPoked(null), 360);
  };

  return (
    <div className="hero3">
      <span
        className={poked === 0 ? 'is-poked' : undefined}
        style={{ animationDelay: '.6s', cursor: 'pointer' }}
        onClick={() => poke(0)}
      >
        <Avatar id="p3" size={88} />
      </span>
      <span
        className={poked === 1 ? 'is-poked' : undefined}
        style={{ zIndex: 2, cursor: 'pointer' }}
        onClick={() => poke(1)}
      >
        <Avatar id="p1" size={116} />
      </span>
      <span
        className={poked === 2 ? 'is-poked' : undefined}
        style={{ animationDelay: '1.2s', cursor: 'pointer' }}
        onClick={() => poke(2)}
      >
        <Avatar id="a1" size={88} />
      </span>
      <div className="bubble" aria-hidden="true">؟</div>
    </div>
  );
}

function EditorialMedallion({
  size,
  bg,
  border,
  color,
  Icon,
}: {
  size: number;
  bg: string;
  border: string;
  color: string;
  Icon: LucideIcon;
}) {
  const iconSize = Math.max(20, Math.round(size * 0.46));
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        border: `1.5px solid ${border}`,
        color,
        flexShrink: 0,
      }}
    >
      <Icon size={iconSize} strokeWidth={1.75} />
    </span>
  );
}

export const Gift = ({ size = 84 }: { size?: number }) => (
  <EditorialMedallion
    size={size}
    bg="rgba(217, 78, 52, 0.09)"
    border="rgba(217, 78, 52, 0.22)"
    color="#D94E34"
    Icon={LucideGift}
  />
);

export const Popper = ({ size = 84 }: { size?: number }) => (
  <EditorialMedallion
    size={size}
    bg="rgba(255, 107, 87, 0.1)"
    border="rgba(255, 107, 87, 0.24)"
    color="#D94E34"
    Icon={PartyPopper}
  />
);

export const Trophy = ({ size = 84 }: { size?: number }) => (
  <EditorialMedallion
    size={size}
    bg="rgba(212, 155, 42, 0.12)"
    border="rgba(212, 155, 42, 0.28)"
    color="#B8831C"
    Icon={LucideTrophy}
  />
);

export const PhoneMock = () => (
  <div className="phone" aria-hidden="true">
    <div className="notch" />
    <div className="bar" style={{ height: 8 }}>
      <i style={{ transform: 'scaleX(0.3)' }} />
    </div>
    <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
      سؤال 3 من 10
    </div>
    <b style={{ fontFamily: 'Cairo, Tahoma, sans-serif', fontSize: 15, display: 'block', lineHeight: 1.45, marginTop: 2 }}>
      إيش اللعبة اللي دايماً أتكلم عنها؟
    </b>
    {['فيفا', 'ببجي', 'ماين كرافت'].map((t, i) => (
      <div key={t} className={`mini${i === 1 ? ' ok' : ''}`}>
        <i>{'أبج'[i]}</i>
        <span style={{ flex: 1 }}>{t}</span>
        {i === 1 && <IconCheck size={14} />}
      </div>
    ))}
  </div>
);
