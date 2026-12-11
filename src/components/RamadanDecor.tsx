import { useEffect, useId, useRef, useState } from 'react';
import { IconLantern } from '../Deco';

export interface RamadanDecorProps {
  onCannonClick: () => void;
}

interface LanternSpec {
  x: number;
  y: number;
  scale: number;
  delay: number;
}

interface CrescentSpec {
  x: number;
  y: number;
  scale: number;
  delay: number;
}

interface StarSpec {
  x: number;
  y: number;
  r: number;
  opacity: number;
  delay: number;
}

const LANTERNS: LanternSpec[] = [
  { x: 195, y: 22, scale: 0.9, delay: 0 },
  { x: 600, y: 26, scale: 1.0, delay: 1.4 },
  { x: 1005, y: 22, scale: 0.9, delay: 2.8 },
];

const CRESCENTS: CrescentSpec[] = [
  { x: 350, y: 17, scale: 0.88, delay: 0.6 },
  { x: 485, y: 21, scale: 0.72, delay: 2.0 },
  { x: 715, y: 21, scale: 0.72, delay: 3.1 },
  { x: 850, y: 17, scale: 0.88, delay: 1.1 },
];

const STARS: StarSpec[] = [
  { x: 88, y: 22, r: 4.5, opacity: 0.62, delay: 0.3 },
  { x: 274, y: 40, r: 3.6, opacity: 0.48, delay: 1.5 },
  { x: 422, y: 34, r: 4.8, opacity: 0.70, delay: 0.9 },
  { x: 778, y: 34, r: 4.8, opacity: 0.70, delay: 2.1 },
  { x: 926, y: 40, r: 3.6, opacity: 0.48, delay: 0.5 },
  { x: 1112, y: 22, r: 4.5, opacity: 0.62, delay: 1.8 },
];

export function RamadanDecor({ onCannonClick }: RamadanDecorProps) {
  const [fired, setFired] = useState(false);
  const timerRef = useRef<number | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '') || 'rd';
  const brassId = `ramadan-brass-${uid}`;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleLanternClick = () => {
    setFired(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    window.requestAnimationFrame(() => {
      setFired(true);
    });
    timerRef.current = window.setTimeout(() => {
      setFired(false);
      timerRef.current = null;
    }, 650);
    onCannonClick();
  };

  return (
    <div className="ramadanGarland">
      <svg
        className="ramadanGarlandSvg"
        viewBox="0 0 1200 104"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={brassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EBD29A" />
            <stop offset="55%" stopColor="#D4AF6A" />
            <stop offset="100%" stopColor="#A6823F" />
          </linearGradient>
        </defs>

        {/* Single fine brass catenary wire */}
        <path
          d="M0 10 Q 200 36 400 13 Q 600 38 800 13 Q 1000 36 1200 10"
          fill="none"
          stroke={`url(#${brassId})`}
          strokeOpacity="0.48"
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Quiet 8-point geometric stars */}
        {STARS.map((star, idx) => (
          <g
            key={`star-${idx}`}
            className="ramadanStarTwinkle"
            style={{
              transformOrigin: `${star.x}px ${star.y}px`,
              animationDelay: `${star.delay}s`,
              opacity: star.opacity,
            }}
          >
            <path
              d={`M${star.x} ${star.y - star.r} L${star.x + star.r * 0.24} ${star.y - star.r * 0.24} L${star.x + star.r} ${star.y} L${star.x + star.r * 0.24} ${star.y + star.r * 0.24} L${star.x} ${star.y + star.r} L${star.x - star.r * 0.24} ${star.y + star.r * 0.24} L${star.x - star.r} ${star.y} L${star.x - star.r * 0.24} ${star.y - star.r * 0.24} Z`}
              fill="#EBD29A"
            />
          </g>
        ))}

        {/* Sculptural thin crescents */}
        {CRESCENTS.map((c, idx) => (
          <g
            key={`crescent-${idx}`}
            className="ramadanLanternSway"
            style={{
              transformOrigin: `${c.x}px ${c.y}px`,
              animationDelay: `${c.delay}s`,
            }}
          >
            <line
              x1={c.x}
              y1={c.y}
              x2={c.x}
              y2={c.y + 16 * c.scale}
              stroke="#D4AF6A"
              strokeWidth="1"
              strokeOpacity="0.52"
            />
            <g transform={`translate(${c.x}, ${c.y + 26 * c.scale}) scale(${c.scale})`}>
              <path
                d="M2 -9.5 A 9.5 9.5 0 1 0 2 9.5 A 7.6 7.6 0 1 1 2 -9.5 Z"
                fill={`url(#${brassId})`}
              />
            </g>
          </g>
        ))}

        {/* Architectural brass-line lanterns */}
        {LANTERNS.map((l, idx) => (
          <g
            key={`lantern-${idx}`}
            className="ramadanLanternSway"
            style={{
              transformOrigin: `${l.x}px ${l.y}px`,
              animationDelay: `${l.delay}s`,
            }}
          >
            <line
              x1={l.x}
              y1={l.y}
              x2={l.x}
              y2={l.y + 15 * l.scale}
              stroke="#D4AF6A"
              strokeWidth="1.1"
              strokeOpacity="0.6"
            />
            <g transform={`translate(${l.x}, ${l.y + 15 * l.scale}) scale(${l.scale})`}>
              <circle cx="0" cy="2" r="2.4" fill="none" stroke={`url(#${brassId})`} strokeWidth="1.25" />
              <path
                d="M-6 10 L6 10 L3.5 5.5 L-3.5 5.5 Z"
                fill="#151C2C"
                stroke={`url(#${brassId})`}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M-8.5 11.5 L8.5 11.5 L10 25 L6 35 L-6 35 L-10 25 Z"
                fill="#151C2C"
                stroke={`url(#${brassId})`}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M0 14.5 L4.5 23 L2.5 32 L-2.5 32 L-4.5 23 Z"
                fill="#E8C97E"
                fillOpacity="0.22"
                stroke="#D4AF6A"
                strokeOpacity="0.55"
                strokeWidth="0.9"
              />
              <path
                d="M0 19.5 L2.4 23.5 L0 27.5 L-2.4 23.5 Z"
                fill="#F4E2B0"
              />
              <path
                d="M-6.5 35 L6.5 35 L4 39.5 L-4 39.5 Z"
                fill="#151C2C"
                stroke={`url(#${brassId})`}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <line x1="0" y1="39.5" x2="0" y2="44.5" stroke="#D4AF6A" strokeWidth="1.1" strokeOpacity="0.65" />
              <circle cx="0" cy="45.8" r="1.4" fill="#EBD29A" />
            </g>
          </g>
        ))}
      </svg>

      <button
        type="button"
        className={`ramadanLanternBtn${fired ? ' is-fired' : ''}`}
        onClick={handleLanternClick}
        aria-label="أطلق مدفع الإفطار"
        title="مدفع الإفطار 🌙"
      >
        <IconLantern size={20} />
      </button>
    </div>
  );
}
