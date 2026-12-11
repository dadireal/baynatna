import { useEffect, useState } from 'react';
import { Avatar, IconBack, IconCheck, IconClose } from '../Deco';
import { api } from '../api';
import { SummitLadder, type LadderRow } from '../components/SummitLadder';
import { sfx } from '../sound';

interface ReviewQuestion {
  text: string;
  options: string[];
  correctIndex: number;
}

interface LeaderboardData {
  creatorName: string;
  rows: LadderRow[];
  questions?: ReviewQuestion[];
}

function detectMyRowId(challengeId: string): string | null {
  try {
    const m = location.hash.match(/^#me=([\w-]+)/);
    if (m?.[1]) return m[1];
    const raw = localStorage.getItem('batati_played_' + challengeId);
    if (raw) {
      const parsed = JSON.parse(raw) as { participantId?: string };
      if (parsed?.participantId) return parsed.participantId;
    }
  } catch {
    // Ignore storage or hash parse errors
  }
  return null;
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
  const [myRowId, setMyRowId] = useState<string | null>(() => detectMyRowId(id));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');

  useEffect(() => {
    let active = true;
    const detected = detectMyRowId(id);
    setMyRowId(detected);
    setSelectedId(null);
    setFilter('all');
    setD(undefined);
    setLoading(true);
    setErr(null);

    api<LeaderboardData>('/challenges/' + id + '/leaderboard?review=1')
      .then(res => {
        if (!active) return;
        setD(res);
        const hasMine = Boolean(detected && res.rows.some(r => r.id === detected));
        setSelectedId(hasMine ? detected : res.rows[0]?.id ?? null);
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

  const rows = d?.rows ?? [];
  const questions = d?.questions;
  const hasMyRow = Boolean(myRowId && rows.some(r => r.id === myRowId));
  const selectedRow = rows.find(r => r.id === selectedId) ?? null;

  const reviewItems =
    selectedRow && questions
      ? questions.map((q, idx) => {
          const choice = selectedRow.answers?.[idx] ?? -1;
          const isOk = choice === q.correctIndex;
          return { q, idx, choice, isOk };
        })
      : [];
  const correctCount = reviewItems.filter(x => x.isOk).length;
  const wrongCount = reviewItems.length - correctCount;
  const visibleItems =
    filter === 'wrong' ? reviewItems.filter(x => !x.isOk) : reviewItems;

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
        rows={rows}
        loading={loading}
        error={err}
        showStartCta={false}
        selectedRowId={selectedId}
        myRowId={myRowId}
        onSelectRow={row => {
          setSelectedId(row.id ?? null);
          setFilter('all');
        }}
      />

      {hasMyRow && myRowId && (
        <button
          type="button"
          className="btn alt"
          onClick={() => {
            sfx.tap();
            setSelectedId(myRowId);
            setFilter('all');
          }}
        >
          مراجعة أجوبتي
        </button>
      )}

      {selectedRow && questions && (
        <section className="card reviewCard" aria-label="مراجعة الأجوبة">
          <div className="reviewHeader">
            <div className="reviewPlayer">
              <Avatar id={selectedRow.avatar} size={40} />
              <div>
                <div className="summitName">
                  <bdi>{selectedRow.nickname}</bdi>
                  {selectedRow.id === myRowId && (
                    <span className="summitMeBadge">أنت</span>
                  )}
                </div>
                <div className="reviewSummary">
                  <span className="num">{correctCount}</span> صح ·{' '}
                  <span className="num">{wrongCount}</span> أخطاء
                </div>
              </div>
            </div>

            <div className="reviewTabs" role="tablist" aria-label="تصفية الأسئلة">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={'reviewTab' + (filter === 'all' ? ' is-active' : '')}
                onClick={() => {
                  sfx.tap();
                  setFilter('all');
                }}
              >
                كل الأسئلة ({questions.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'wrong'}
                className={'reviewTab' + (filter === 'wrong' ? ' is-active' : '')}
                onClick={() => {
                  sfx.tap();
                  setFilter('wrong');
                }}
              >
                الأخطاء فقط ({wrongCount})
              </button>
            </div>
          </div>

          {filter === 'wrong' && wrongCount === 0 ? (
            <div className="summitEmpty" role="status">
              علامة كاملة! ما في ولا غلطة 👑
            </div>
          ) : (
            <div className="reviewList">
              {visibleItems.map(({ q, idx, choice, isOk }) => (
                <div
                  key={idx}
                  className={'reviewItem ' + (isOk ? 'is-ok' : 'is-bad')}
                >
                  <div className="reviewQ">
                    <span className="num">{idx + 1}.</span> <bdi>{q.text}</bdi>
                  </div>
                  <div className="reviewAns">
                    {isOk ? (
                      <IconCheck size={16} />
                    ) : (
                      <IconClose size={16} />
                    )}
                    <span>
                      <bdi>{choice < 0 ? 'خلص الوقت' : q.options[choice]}</bdi>
                    </span>
                  </div>
                  {!isOk && (
                    <div className="reviewCorrect">
                      الصح: <bdi>{q.options[q.correctIndex]}</bdi>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        className="btn"
        onClick={() => {
          sfx.tap();
          go('/c/' + id);
        }}
      >
        ارجع للتحدي
      </button>
    </div>
  );
}
