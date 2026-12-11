import { useEffect, useId, useRef, useState } from 'react';
import { sfx } from './sound';

const COLORS = ['#FF6B57', '#FFC857', '#78A083', '#D94E34', '#FFB7A8'];
const N = '#1E2538';

export interface IconProps {
  size?: number;
  className?: string;
}

function SvgIcon({
  size = 20,
  className,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      {children}
    </svg>
  );
}

export const IconHeart = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.6 4.8 6.9 4.5c2-.2 3.8.9 5.1 2.6 1.3-1.7 3.1-2.8 5.1-2.6 3.3.3 5.3 3.5 4.1 6.8-1.7 4.5-9.2 9.2-9.2 9.2z"
      fill="currentColor"
      fillOpacity="0.2"
    />
  </SvgIcon>
);

export const IconSparkle = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M12 3l2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1L12 3z"
      fill="#FFC857"
      fillOpacity="0.4"
    />
    <path d="M19 3v3M20.5 4.5h-3M5 17v2.5M6.25 18.25h-2.5" />
  </SvgIcon>
);

export const IconStar = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.2z"
      fill="#FFC857"
      fillOpacity="0.45"
    />
  </SvgIcon>
);

export const IconPen = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M15.8 4.4l3.8 3.8L8.4 19.4l-4.6.8.8-4.6L15.8 4.4z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M13.5 6.7l3.8 3.8" />
  </SvgIcon>
);

export const IconShare = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="18" cy="5.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
    <circle cx="6" cy="12" r="2.5" fill="currentColor" fillOpacity="0.18" />
    <circle cx="18" cy="18.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
    <path d="M8.3 10.8l7.4-4.1M8.3 13.2l7.4 4.1" />
  </SvgIcon>
);

export const IconTrophy = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M7 4h10v6a5 5 0 0 1-10 0V4z"
      fill="#FFC857"
      fillOpacity="0.4"
    />
    <path d="M7 6H4.5a2 2 0 0 0-2 2v1a3.5 3.5 0 0 0 3.5 3.5H7M17 6h2.5a2 2 0 0 1 2 2v1a3.5 3.5 0 0 1-3.5 3.5H17" />
    <path d="M12 15v4M8.5 20h7" />
  </SvgIcon>
);

export const IconCopy = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <rect
      x="9"
      y="9"
      width="11"
      height="11"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5" />
  </SvgIcon>
);

export const IconCheck = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.15" stroke="none" />
    <path d="M5.5 12.5l4.2 4.2 8.8-9" />
  </SvgIcon>
);

export const IconClose = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" stroke="none" />
    <path d="M7 7l10 10M17 7L7 17" />
  </SvgIcon>
);

export const IconWhatsApp = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M12 3a9 9 0 0 0-7.7 13.6L3.2 21l4.6-1.1A9 9 0 1 0 12 3z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M9.4 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.6-.5c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.6.4-1.6.6-2.8.2-1.8-.6-3.7-2.4-4.7-4.3-.6-1.1-.5-2.1-.2-2.6z" />
  </SvgIcon>
);

export const IconBack = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" stroke="none" />
    <path d="M6 12h12M13 7l5 5-5 5" />
  </SvgIcon>
);

export const IconRefresh = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.12" stroke="none" />
    <path d="M20 11a8 8 0 0 0-14.5-4.3M4 4.5v3.8h3.8" />
    <path d="M4 13a8 8 0 0 0 14.5 4.3M20 19.5v-3.8h-3.8" />
  </SvgIcon>
);

export const IconClock = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 7.5V12l3 2" />
  </SvgIcon>
);

export const IconPlay = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M7 5.2c0-.9 1-1.5 1.8-1l10.5 6.8c.7.5.7 1.5 0 2L8.8 19.8c-.8.5-1.8-.1-1.8-1V5.2z"
      fill="currentColor"
      fillOpacity="0.2"
    />
  </SvgIcon>
);

export const IconSettings = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.22" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.65 1.65 0 0 0-1.8-.3 1.65 1.65 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.65 1.65 0 0 0-1-1.5 1.65 1.65 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.65 1.65 0 0 0 .3-1.8 1.65 1.65 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.65 1.65 0 0 0 1.5-1 1.65 1.65 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.65 1.65 0 0 0 1.8.3h.1a1.65 1.65 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.65 1.65 0 0 0 1 1.5 1.65 1.65 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.65 1.65 0 0 0-.3 1.8v.1a1.65 1.65 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.65 1.65 0 0 0-1.4 1z" />
  </SvgIcon>
);

export const IconTrash = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M5.5 7h13l-.9 12a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5.5 7z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M4 7h16M9.5 7V4.5A1.5 1.5 0 0 1 11 3h2a1.5 1.5 0 0 1 1.5 1.5V7M10 11.5v5M14 11.5v5" />
  </SvgIcon>
);

export const IconCrown = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M3.5 8l4.2 4 4.3-6 4.3 6 4.2-4-1.7 9.5H5.2L3.5 8z"
      fill="#FFC857"
      fillOpacity="0.45"
    />
    <path d="M5.5 20.5h13" />
  </SvgIcon>
);

export const IconVolumeOn = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M11 5L6.5 9H3.5v6h3L11 19V5z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M17.9 6.2a8.2 8.2 0 0 1 0 11.6" />
  </SvgIcon>
);

export const IconVolumeOff = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M11 5L6.5 9H3.5v6h3L11 19V5z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </SvgIcon>
);

export const IconFlame = ({ size = 20, className }: IconProps) => (
  <SvgIcon size={size} className={className}>
    <path
      d="M12.4 2.8c.5 3.1-2 4.7-2.2 7.2 1.2-.5 2-1.6 2.2-2.9 2.7 1.7 4.6 4.4 4.6 7.4a5.5 5.5 0 1 1-11 0c0-3.8 2.6-7.6 6.4-11.7z"
      fill="#FF6B57"
      fillOpacity="0.28"
    />
    <path
      d="M12 19a2.6 2.6 0 0 0 2.6-2.7c0-1.5-1-2.7-2.3-3.5-.2 1-.9 1.6-1.6 1.8-.3-1.1-.1-2.1.5-3-1.1 1.1-1.8 2.6-1.8 4.2A2.9 2.9 0 0 0 12 19z"
      fill="#FFC857"
      stroke="none"
    />
  </SvgIcon>
);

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
  size = 20,
  className,
}: IconProps & { rank: 1 | 2 | 3 }) => {
  const palette = {
    1: { fill: '#FFC857', inner: '#FFF0C2', ribbon: '#FF6B57', stroke: '#1E2538' },
    2: { fill: '#D5DCE6', inner: '#F4F7FB', ribbon: '#78A083', stroke: '#1E2538' },
    3: { fill: '#E8A87C', inner: '#FCE6D4', ribbon: '#FFC857', stroke: '#1E2538' },
  }[rank];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={palette.stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <path d="M7.5 3h9l-2 6h-5l-2-6z" fill={palette.ribbon} />
      <circle cx="12" cy="14.5" r="6.5" fill={palette.fill} />
      <circle cx="12" cy="14.5" r="4.2" fill={palette.inner} stroke="none" />
      <path d="M12 12.1l.8 1.6 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2.8-1.6z" fill={palette.fill} stroke="none" />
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
        style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: '50%' }}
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
      style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: '50%' }}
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

export const Doodles = () => (
  <svg
    className="doodles"
    viewBox="0 0 400 800"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    {/* Restraint: light geometric stars, hearts, and dots tucked cleanly along outer margins */}
    <path d="M36 96l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFC857" opacity="0.55" />
    <path d="M362 210l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="#FFC857" opacity="0.5" />
    <path d="M42 540l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="#78A083" opacity="0.45" />
    <path d="M356 660l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FF6B57" opacity="0.45" />
    <path d="M350 92c-7-5-4-11 0-6 4-5 7 1 0 6z" fill="#FF6B57" opacity="0.42" transform="scale(1.4) translate(-100 -26)" />
    <path d="M34 340c-7-5-4-11 0-6 4-5 7 1 0 6z" fill="#FF6B57" opacity="0.38" transform="scale(1.3) translate(-8 -78)" />
    <circle cx="366" cy="430" r="5" fill="#78A083" opacity="0.4" />
    <circle cx="28" cy="210" r="4.5" fill="#FF6B57" opacity="0.38" />
    <circle cx="348" cy="545" r="4" fill="#FFC857" opacity="0.55" />
    <circle cx="48" cy="690" r="5" fill="#FFC857" opacity="0.5" />
  </svg>
);

export const Gift = ({ size = 96 }: { size?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
    <rect x="20" y="46" width="60" height="42" rx="9" fill="#FF6B57" />
    <rect x="20" y="46" width="60" height="8" fill="#D94E34" opacity="0.28" />
    <rect x="14" y="33" width="72" height="16" rx="7" fill="#D94E34" />
    <rect x="44" y="33" width="12" height="55" fill="#FFC857" />
    <path
      d="M50 33C31 14 21 28 38 33zM50 33C69 14 79 28 62 33z"
      fill="#FFC857"
      stroke="#E5A230"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle cx="50" cy="33" r="4.5" fill="#E5A230" />
    <path d="M84 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM13 57l1.5 3.8 3.8 1.5-3.8 1.5-1.5 3.8-1.5-3.8-3.8-1.5 3.8-1.5z" fill="#FFC857" />
  </svg>
);

export const Popper = ({ size = 100 }: { size?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
    <polygon points="14,90 31,40 62,71" fill="#FFC857" stroke="#E5A230" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M23 65l21 12M28 52l21 19" stroke="#FF6B57" strokeWidth="4" strokeLinecap="round" />
    <circle cx="60" cy="26" r="4.2" fill="#FF6B57" />
    <circle cx="80" cy="44" r="4" fill="#78A083" />
    <rect x="69" y="14" width="9" height="5" rx="2.2" fill="#D94E34" transform="rotate(28 73 16)" />
    <path d="M48 34q8-15 21-8M62 56q17-4 23 8" stroke="#78A083" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M84 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFC857" />
  </svg>
);

export const Trophy = ({ size = 90 }: { size?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
    <path
      d="M30 26H17q0 19 15 21M70 26h13q0 19-15 21"
      fill="none"
      stroke="#E5A230"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M30 17h40v23q0 24-20 28q-20-4-20-28z"
      fill="#FFC857"
      stroke="#E5A230"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M36 24v15q0 12 8 18" stroke="#FFF4C8" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
    <rect x="45" y="66" width="10" height="14" fill="#E5A230" />
    <rect x="31" y="79" width="38" height="10" rx="4.5" fill="#D94E34" />
    <path d="M50 28l2.8 6.3 6.8.9-4.9 4.7 1.2 6.8-5.9-3.2-5.9 3.2 1.2-6.8-4.9-4.7 6.8-.9z" fill="#FFF9F2" />
  </svg>
);

export const PhoneMock = () => (
  <div className="phone" aria-hidden="true">
    <div className="notch" />
    <div className="bar" style={{ height: 8 }}>
      <i style={{ transform: 'scaleX(0.3)' }} />
    </div>
    <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
      السؤال 3 من 10
    </div>
    <b style={{ fontFamily: 'Cairo, Tahoma, sans-serif', fontSize: 15, display: 'block', lineHeight: 1.45, marginTop: 2 }}>
      ما اللعبة التي أتحدث عنها كثيراً؟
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
