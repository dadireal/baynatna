import { useEffect, useId, useRef, useState } from 'react';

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
  delay: number;
}

const LANTERNS: LanternSpec[] = [
  { x: 185, y: 24, scale: 0.92, delay: 0 },
  { x: 600, y: 27, scale: 1.0, delay: 0.9 },
  { x: 1015, y: 24, scale: 0.92, delay: 1.7 },
];

const CRESCENTS: CrescentSpec[] = [
  { x: 350, y: 18, scale: 0.9, delay: 0.4 },
  { x: 485, y: 22, scale: 0.72, delay: 1.3 },
  { x: 715, y: 22, scale: 0.72, delay: 2.1 },
  { x: 850, y: 18, scale: 0.9, delay: 0.8 },
];

const STARS: StarSpec[] = [
  { x: 78, y: 24, r: 5.5, delay: 0.2 },
  { x: 268, y: 42, r: 4.5, delay: 1.1 },
  { x: 420, y: 36, r: 6, delay: 0.6 },
  { x: 542, y: 46, r: 4, delay: 1.8 },
  { x: 658, y: 46, r: 4, delay: 0.9 },
  { x: 780, y: 36, r: 6, delay: 1.4 },
  { x: 932, y: 42, r: 4.5, delay: 0.3 },
  { x: 1122, y: 24, r: 5.5, delay: 1.6 },
];

export function RamadanDecor({ onCannonClick }: RamadanDecorProps) {
  const [fired, setFired] = useState(false);
  const timerRef = useRef<number | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '') || 'rd';
  const glowId = `ramadan-glow-${uid}`;
  const goldId = `ramadan-gold-${uid}`;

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
    }, 700);
    onCannonClick();
  };

  return (
    <div className="ramadanGarland">
      <svg
        className="ramadanGarlandSvg"
        viewBox="0 0 1200 110"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4BE" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#F5C85C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F5C85C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE69A" />
            <stop offset="50%" stopColor="#F5C85C" />
            <stop offset="100%" stopColor="#C9922B" />
          </linearGradient>
        </defs>

        {/* Curved gold garland strings */}
        <path
          d="M0 10 Q 200 38 400 14 Q 600 40 800 14 Q 1000 38 1200 10"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M0 14 Q 200 44 400 18 Q 600 46 800 18 Q 1000 44 1200 14"
          fill="none"
          stroke="#F5C85C"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />

        {/* Twinkling stars */}
        {STARS.map((star, idx) => (
          <g
            key={`star-${idx}`}
            className="ramadanStarTwinkle"
            style={{
              transformOrigin: `${star.x}px ${star.y}px`,
              animationDelay: `${star.delay}s`,
            }}
          >
            <path
              d={`M${star.x} ${star.y - star.r} L${star.x + star.r * 0.28} ${star.y - star.r * 0.28} L${star.x + star.r} ${star.y} L${star.x + star.r * 0.28} ${star.y + star.r * 0.28} L${star.x} ${star.y + star.r} L${star.x - star.r * 0.28} ${star.y + star.r * 0.28} L${star.x - star.r} ${star.y} L${star.x - star.r * 0.28} ${star.y - star.r * 0.28} Z`}
              fill="#FFE89E"
            />
          </g>
        ))}

        {/* Hanging crescents */}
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
              y2={c.y + 18 * c.scale}
              stroke="#F5C85C"
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            <g transform={`translate(${c.x}, ${c.y + 28 * c.scale}) scale(${c.scale})`}>
              <path
                d="M2 -10 A 10 10 0 1 0 2 10 A 7.8 7.8 0 1 1 2 -10 Z"
                fill={`url(#${goldId})`}
              />
              <circle cx="4.5" cy="-1" r="1.5" fill="#FFF4BE" />
            </g>
          </g>
        ))}

        {/* Hanging glowing Ramadan lanterns */}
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
              y2={l.y + 16 * l.scale}
              stroke="#F5C85C"
              strokeWidth="1.6"
            />
            <g transform={`translate(${l.x}, ${l.y + 16 * l.scale}) scale(${l.scale})`}>
              <circle cx="0" cy="24" r="24" fill={`url(#${glowId})`} />
              <circle cx="0" cy="2" r="3" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.6" />
              <path
                d="M-7 10 L7 10 L4 5 L-4 5 Z"
                fill={`url(#${goldId})`}
              />
              <path
                d="M-10 12 L10 12 L12 26 L7 37 L-7 37 L-12 26 Z"
                fill="#1A2847"
                stroke={`url(#${goldId})`}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M-5 15 L5 15 L6.5 25 L3.5 34 L-3.5 34 L-6.5 25 Z"
                fill="#FFE49A"
                fillOpacity="0.88"
              />
              <ellipse cx="0" cy="25" rx="2.6" ry="4.5" fill="#FFF9E2" />
              <path
                d="M-8 37 L8 37 L5 42 L-5 42 Z"
                fill={`url(#${goldId})`}
              />
              <line x1="0" y1="42" x2="0" y2="47" stroke="#F5C85C" strokeWidth="1.4" />
              <circle cx="0" cy="48.5" r="1.8" fill="#FFE69A" />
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
        <svg
          viewBox="0 0 24 24"
          width={20}
          height={20}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5v2M9 5.5h6l-1 2h-4l-1-2z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 8.5h9l1.2 6.5-2.7 4.5H9L6.3 15l1.2-6.5z"
            fill="#F5C85C"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <ellipse cx="12" cy="14" rx="2" ry="3" fill="#FFE69A" />
          <path d="M9.5 21.5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
