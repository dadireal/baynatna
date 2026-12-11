import { useState } from 'react';
import { Avatar, IconCrown, IconMedal, IconPlay, IconStar } from '../Deco';
import { sfx } from '../sound';

export interface LadderRow {
  id?: string;
  nickname: string;
  avatar: string;
  score: number;
  at: number;
  answers?: number[];
}

export interface SummitLadderProps {
  creatorName: string;
  rows: LadderRow[];
  loading?: boolean;
  error?: string | null;
  showStartCta?: boolean;
  onStartChallenge?: () => void;
  selectedRowId?: string | null;
  myRowId?: string | null;
  onSelectRow?: (row: LadderRow) => void;
}

function rankModifier(rank: number): string {
  if (rank === 1) return ' summitRung--gold';
  if (rank === 2) return ' summitRung--silver';
  if (rank === 3) return ' summitRung--bronze';
  return '';
}

function roleTagFor(idx: number, row: LadderRow, total: number): string {
  if (idx === 0) {
    return row.score === 100 ? 'حافظ الأسرار · علامة كاملة 👑' : 'حافظ الأسرار 👑';
  }
  const isLast =
    (total >= 4 && idx === total - 1) ||
    (total >= 2 && idx === total - 1 && row.score <= 40);
  if (isLast) {
    return row.score === 0 ? 'غريب عن القروب 🕵️' : 'جاي يتفرج بس 🍿';
  }
  if (idx === 1) return 'صاحب الكفو — قريب من العرش';
  if (idx === 2) return 'راك طالع بقوّة 🔥';
  return row.score >= 70 ? 'يعطيك الصحة!' : 'في الطريق للقمّة';
}

export function SummitLadder({
  creatorName,
  rows,
  loading = false,
  error = null,
  showStartCta = true,
  onStartChallenge,
  selectedRowId = null,
  myRowId = null,
  onSelectRow,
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
        <p className="summitSub">واش يا صاحبي؟ القمّة تستنّى اللي ينتزع التاج اليوم!</p>
        <p className="summitCrownHint">
          {crownPopped
            ? 'يعطيك الصحة! التاج يناديك — جاوب صح واطلع للقمّة'
            : 'هل ستكون صاحب التاج؟'}
        </p>
      </header>

      {onSelectRow && !loading && rows.length > 0 && (
        <p className="summitHint">اضغط على أي لاعب لمشاهدة أجوبته وأين أخطأ</p>
      )}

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
              <span>القمّة شاغرة الآن! كن أول واحد يحط اسمه على العرش</span>
            )}
          </div>
        ) : (
          rows.map((row, idx) => {
            const rank = idx + 1;
            const mod = rankModifier(rank);
            const roleTag = roleTagFor(idx, row, rows.length);
            const isInteractive = Boolean(onSelectRow);
            const isSelected = Boolean(isInteractive && selectedRowId && row.id === selectedRowId);
            const isMe = Boolean(myRowId && row.id === myRowId);
            return (
              <div
                key={row.id ?? `${row.nickname}-${row.at}-${idx}`}
                className={
                  `summitRung${mod}` +
                  (isInteractive ? ' summitRung--clickable' : '') +
                  (isSelected ? ' summitRung--selected' : '')
                }
                role={isInteractive ? 'button' : undefined}
                tabIndex={isInteractive ? 0 : undefined}
                aria-pressed={isInteractive ? isSelected : undefined}
                onClick={
                  isInteractive
                    ? () => {
                        sfx.tap?.();
                        onSelectRow?.(row);
                      }
                    : undefined
                }
                onKeyDown={
                  isInteractive
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          sfx.tap?.();
                          onSelectRow?.(row);
                        }
                      }
                    : undefined
                }
              >
                <span className="summitRank" aria-label={`المركز ${rank}`}>
                  {rank}
                </span>

                <div className="summitPlayer">
                  <Avatar id={row.avatar} size={40} />
                  <div className="summitNameWrap">
                    <span className="summitName">
                      <bdi>{row.nickname}</bdi>
                      {isMe && <span className="summitMeBadge">أنت</span>}
                    </span>
                    <span className="summitRoleTag">{roleTag}</span>
                  </div>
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
              <IconStar size={16} />
            </span>
            <div className="summitPlayer">
              <span className="summitName">
                أنت هنا — ورّينا شطارتك وانتزع المركز الأول!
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
