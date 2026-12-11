import { useEffect, useRef, useState } from 'react';
import { Avatar, IconBack, IconMedal, Trophy } from '../Deco';
import { api, titleFor } from '../api';
import { sfx } from '../sound';

interface LeaderboardRow {
  nickname: string;
  avatar: string;
  score: number;
}

interface LeaderboardData {
  creatorName: string;
  rows: LeaderboardRow[];
}

export default function Leaderboard({
  id,
  go,
}: {
  id: string;
  go: (p: string) => void;
}) {
  const [d, setD] = useState<LeaderboardData>();
  const [err, setErr] = useState('');
  const [pokedTrophy, setPokedTrophy] = useState(false);
  const pokeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setD(undefined);
    setErr('');
    api<LeaderboardData>('/challenges/' + id + '/leaderboard')
      .then(res => {
        if (active) setD(res);
      })
      .catch(e => {
        if (active) setErr((e as Error).message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const nav = (
    <div className="navRow">
      <button
        type="button"
        className="iconBtn"
        onClick={() => {
          sfx.tap();
          go('/c/' + id);
        }}
        aria-label="رجوع"
      >
        <IconBack size={20} />
      </button>
    </div>
  );

  if (err) {
    return (
      <div className="wrap">
        {nav}
        <div className="err" role="alert">
          {err}
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            sfx.tap();
            go('/c/' + id);
          }}
        >
          العودة إلى التحدي
        </button>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="wrap" aria-busy="true" aria-label="جارٍ تحميل لوحة الصدارة">
        {nav}
        <div className="skelCard">
          <div
            className="skel"
            style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 10px' }}
          />
          <div className="skel" style={{ width: '50%', height: 22, margin: '0 auto' }} />
        </div>
        <div className="pod">
          <div className="skelCard" style={{ height: 130 }} />
          <div className="skelCard" style={{ height: 158 }} />
          <div className="skelCard" style={{ height: 120 }} />
        </div>
      </div>
    );
  }

  const podiumItems: {
    row: LeaderboardRow;
    rank: 1 | 2 | 3;
    cls: 'first' | 'second' | 'third';
    size: number;
  }[] =
    d.rows.length >= 3
      ? [
          { row: d.rows[1], rank: 2, cls: 'second', size: 58 },
          { row: d.rows[0], rank: 1, cls: 'first', size: 72 },
          { row: d.rows[2], rank: 3, cls: 'third', size: 54 },
        ]
      : d.rows.map((row, idx) => ({
          row,
          rank: (idx + 1) as 1 | 2,
          cls: idx === 0 ? 'first' : 'second',
          size: idx === 0 ? 72 : 58,
        }));

  const pokeTrophy = () => {
    sfx.fanfare(80);
    setPokedTrophy(false);
    requestAnimationFrame(() => setPokedTrophy(true));
    if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = window.setTimeout(() => setPokedTrophy(false), 360);
  };

  return (
    <div className="wrap">
      {nav}
      <div style={{ textAlign: 'center' }}>
        <span
          role="button"
          tabIndex={0}
          className={pokedTrophy ? 'is-poked' : undefined}
          style={{ display: 'inline-block', cursor: 'pointer' }}
          onClick={pokeTrophy}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pokeTrophy();
            }
          }}
          aria-label="احتفل بكأس الصدارة"
        >
          <Trophy />
        </span>
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2>لوحة الصدارة</h2>
        <div className="muted" style={{ marginTop: 4 }}>
          تحدي <bdi>{d.creatorName}</bdi>
        </div>
      </div>

      {!d.rows.length && (
        <div className="card muted" style={{ textAlign: 'center' }}>
          لا يوجد متسابقون بعد. كن أول من يشارك!
        </div>
      )}

      {podiumItems.length > 0 && (
        <div className="pod">
          {podiumItems.map(({ row, rank, cls, size }) => (
            <div key={rank} className={'podCard ' + cls}>
              <IconMedal rank={rank} size={rank === 1 ? 30 : 24} />
              <Avatar id={row.avatar} size={size} />
              <b>
                <bdi>{row.nickname}</bdi>
              </b>
              <div className="num" style={{ fontWeight: 800, color: 'var(--deep)' }}>
                {row.score}%
              </div>
              <div
                className="muted"
                style={{
                  fontSize: 11.5,
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {titleFor(row.score)}
              </div>
            </div>
          ))}
        </div>
      )}

      {d.rows.slice(3).map((r, i) => (
        <div
          key={`${r.nickname}-${i + 4}`}
          className="card row"
          style={{ justifyContent: 'space-between' }}
        >
          <span className="row" style={{ minWidth: 0 }}>
            <span className="num muted" style={{ fontWeight: 800 }}>
              {i + 4}.
            </span>
            <Avatar id={r.avatar} size={34} />
            <b style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <bdi>{r.nickname}</bdi>
            </b>
          </span>
          <b className="num">{r.score}%</b>
        </div>
      ))}

      <button
        type="button"
        className="btn"
        onClick={() => {
          sfx.tap();
          go('/c/' + id);
        }}
      >
        العودة إلى التحدي
      </button>
    </div>
  );
}
