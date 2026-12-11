import { useEffect, useState } from 'react';
import { IconBack } from '../Deco';
import { api } from '../api';
import { SummitLadder, type LadderRow } from '../components/SummitLadder';
import { sfx } from '../sound';

interface LeaderboardData {
  creatorName: string;
  rows: LadderRow[];
}

export default function Leaderboard({
  id,
  go,
}: {
  id: string;
  go: (p: string) => void;
}) {
  const [d, setD] = useState<LeaderboardData>();
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setD(undefined);
    setLoading(true);
    setErr(null);
    api<LeaderboardData>('/challenges/' + id + '/leaderboard')
      .then(res => {
        if (active) setD(res);
      })
      .catch(e => {
        if (active) setErr((e as Error).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="wrap">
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

      <SummitLadder
        creatorName={d?.creatorName ?? ''}
        rows={d?.rows ?? []}
        loading={loading}
        error={err}
        showStartCta={false}
      />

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
