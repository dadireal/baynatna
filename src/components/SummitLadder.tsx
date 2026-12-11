import { useState } from 'react';
import { Avatar, IconCrown, IconMedal, IconPlay, IconSparkle } from '../Deco';
import { sfx } from '../sound';

export interface LadderRow {
  nickname: string;
  avatar: string;
  score: number;
  at: number;
}

export interface SummitLadderProps {
  creatorName: string;
  rows: LadderRow[];
  loading?: boolean;
  error?: string | null;
  showStartCta?: boolean;
  onStartChallenge?: () => void;
}

function rankModifier(rank: number): string {
  if (rank === 1) return ' summitRung--gold';
  if (rank === 2) return ' summitRung--silver';
  if (rank === 3) return ' summitRung--bronze';
  return '';
}

export function SummitLadder({
  creatorName,
  rows,
  loading = false,
  error = null,
  showStartCta = true,
  onStartChallenge,
}: SummitLadderProps) {
  const [crownPopped, setCrownPopped] = useState(false);

  const handleCrownClick = () => {
    setCrownPopped((prev) => !prev);
    sfx.pop?.();
  };

  const handleStartClick = () => {
    sfx.tap?.();
    onStartChallenge?.();
  };

  return (
    <section className="card summitCard" aria-label="سلّم القمّة">
      <header className="summitHeader">
        <button
          type="button"
          className={`summitCrownBtn${crownPopped ? ' is-popped' : ''}`}
          onClick={handleCrownClick}
          aria-pressed={crownPopped}
          aria-label="تاج القمّة"
        >
          <IconCrown size={32} />
        </button>

        <h1 className="summitTitle">
          سلّم القمّة — تحدّي <bdi>{creatorName}</bdi>
        </h1>
        <p className="summitSub">القمّة تنتظر من ينتزع التاج اليوم!</p>
        <p className="summitCrownHint">
          {crownPopped
            ? 'التاج يناديك! أجب بدقّة لتعتلي القمّة'
            : 'هل ستكون صاحب التاج؟'}
        </p>
      </header>

      <div className="summitLadder">
        <div className="summitRail" aria-hidden="true" />

        {loading ? (
          <div className="summitSkeleton" aria-busy="true" aria-label="جارٍ تحميل المتصدرين">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="summitRung" aria-hidden="true">
                <span className="summitRank">{slot}</span>
                <div className="summitPlayer">
                  <span className="summitName">...</span>
                </div>
                <span className="summitScore">-- نقطة</span>
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="summitEmpty" role="status">
            {error ? (
              <span>{error}</span>
            ) : (
              <span>القمّة شاغرة الآن! كن أول من يضع اسمه على العرش</span>
            )}
          </div>
        ) : (
          rows.map((row, idx) => {
            const rank = idx + 1;
            const mod = rankModifier(rank);
            return (
              <div
                key={`${row.nickname}-${row.at}-${idx}`}
                className={`summitRung${mod}`}
              >
                <span className="summitRank" aria-label={`المركز ${rank}`}>
                  {rank}
                </span>

                <div className="summitPlayer">
                  <Avatar id={row.avatar} size={40} />
                  <span className="summitName">
                    <bdi>{row.nickname}</bdi>
                  </span>
                </div>

                <span className="summitScore">{row.score} نقطة</span>

                {rank <= 3 && (
                  <span className="summitBadge" aria-hidden="true">
                    {rank === 1 ? (
                      <IconCrown size={20} />
                    ) : (
                      <IconMedal rank={rank as 2 | 3} size={20} />
                    )}
                  </span>
                )}
              </div>
            );
          })
        )}

        {showStartCta && (
          <div className="summitRung summitRung--you">
            <span className="summitRank" aria-hidden="true">
              <IconSparkle size={16} />
            </span>
            <div className="summitPlayer">
              <span className="summitName">
                أنت هنا — اصعد السُلّم وانتزع المركز الأول!
              </span>
            </div>
          </div>
        )}
      </div>

      {showStartCta && (
        <button
          type="button"
          className="btn summitCta"
          onClick={handleStartClick}
        >
          <IconPlay size={18} />
          <span>اقبل التحدي وابدأ اللعب</span>
        </button>
      )}
    </section>
  );
}
