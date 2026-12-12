import { useCallback, useEffect, useState } from 'react';
import { adminCall, isAdminLoggedIn, subscribeAdmin } from '../adminApi';
import { api } from '../api';
import {
  Avatar,
  IconCrown,
  IconEyeOff,
  IconMedal,
  IconPin,
  IconPlay,
  IconRefresh,
  IconShield,
  IconTrash,
  IconTrophy,
} from '../Deco';
import { sfx } from '../sound';
import { showToast } from './Toast';

export interface ChallengeFeedRow {
  nickname: string;
  avatar: string;
  score: number;
  at: number;
}

export interface PublicChallengeSummary {
  id: string;
  creatorName: string;
  avatar: string;
  createdAt: number;
  pinned?: boolean;
  leaderboardEnabled: boolean;
  totalPlayers: number;
  rows: ChallengeFeedRow[];
}

function rankClass(rank: number): string {
  if (rank === 1) return ' challengeRankRow--gold';
  if (rank === 2) return ' challengeRankRow--silver';
  if (rank === 3) return ' challengeRankRow--bronze';
  return '';
}

function miniRoleTag(idx: number, total: number, score: number): string | null {
  if (idx === 0) return 'حافظ الأسرار 👑';
  if (total >= 2 && idx === total - 1 && (total >= 4 || score <= 40)) {
    return score === 0 ? 'غريب عن القروب 🕵️' : 'جاي يتفرج بس 🍿';
  }
  return null;
}

export function ChallengesFeed({ go }: { go: (p: string) => void }) {
  const [items, setItems] = useState<PublicChallengeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(isAdminLoggedIn);
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [adminBusyId, setAdminBusyId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeAdmin(() => setIsAdmin(isAdminLoggedIn()));
  }, []);

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api<{ challenges: PublicChallengeSummary[] }>('/challenges')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.challenges) ? res.challenges : [];
        setItems(list);
        setExpandedId((prev) => {
          if (prev && list.some((c) => c.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      })
      .catch((e: Error) => {
        if (!active) return;
        setError(e.message || 'تعذر تحميل التحديات');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => load(), [load]);

  return (
    <section className="challengesFeed" aria-label="قائمة التحديات والتصنيفات">
      <div className="challengesFeedHead">
        <div className="challengesFeedTitleRow">
          <h2 style={{ margin: 0 }}>تحديات الأصحاب</h2>
          {!loading && !error && (
            <span className="badge">
              <span className="num">{items.length}</span> تحدي
            </span>
          )}
        </div>
        <p className="muted" style={{ margin: 0 }}>
          اختار أي تحدي وشوف التصنيف أو ادخل نافس على القمّة!
        </p>
      </div>

      {isAdmin && (
        <div className="adminInlineBar">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconShield size={15} />
            <span>وضع الأدمن مفعل</span>
          </span>
          <button
            type="button"
            className="adminActionBtn"
            onClick={() => {
              sfx.tap();
              go('/admin');
            }}
          >
            لوحة التحكم
          </button>
        </div>
      )}

      {loading ? (
        <div className="challengesFeedList" aria-busy="true" aria-label="جارٍ تحميل التحديات">
          {[1, 2].map((slot) => (
            <div key={slot} className="skelCard">
              <div className="skel" style={{ height: 22, width: '52%', marginBottom: 10 }} />
              <div className="skel" style={{ height: 14, width: '78%' }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card" style={{ textAlign: 'center', display: 'grid', gap: 10 }}>
          <p className="muted" style={{ margin: 0 }}>{error}</p>
          <button
            type="button"
            className="btn alt sm"
            style={{ width: 'auto', margin: '0 auto' }}
            onClick={() => {
              sfx.tap();
              load();
            }}
          >
            <span className="btnIcon">
              <IconRefresh size={15} />
              <span>جرّب مرة ثانية</span>
            </span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', display: 'grid', gap: 12 }}>
          <p className="muted" style={{ margin: 0 }}>
            لسه ما في تحديات — كن أول واحد يسوي تحدي!
          </p>
          <button
            type="button"
            className="btn sm"
            style={{ width: 'auto', margin: '0 auto' }}
            onClick={() => {
              sfx.tap();
              go('/create');
            }}
          >
            سوي أول تحدي
          </button>
        </div>
      ) : (
        <div className="challengesFeedList">
          {items.map((item) => {
            const isOpen = expandedId === item.id;
            const leader = item.leaderboardEnabled ? item.rows[0] : undefined;
            return (
              <article
                key={item.id}
                className={`card challengeCard${isOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="challengeCardHead"
                  aria-expanded={isOpen}
                  onClick={() => {
                    sfx.tap();
                    setExpandedId((prev) => (prev === item.id ? null : item.id));
                  }}
                >
                  <div className="challengeCreator">
                    <Avatar id={item.avatar} size={44} />
                    <div className="challengeCreatorInfo">
                      <span className="challengeCreatorName">
                        تحدّي <bdi>{item.creatorName}</bdi>
                        {item.pinned && (
                          <span className="pinBadge">
                            <IconPin size={12} /> مثبّت
                          </span>
                        )}
                      </span>
                      <span className="challengeMeta">
                        {item.totalPlayers > 0 ? (
                          leader ? (
                            <>
                              <span className="num">{item.totalPlayers}</span> مشارك · المتصدر:{' '}
                              <bdi>{leader.nickname}</bdi> (<span className="num">{leader.score}</span> نقطة)
                            </>
                          ) : (
                            <>
                              <span className="num">{item.totalPlayers}</span> مشارك
                            </>
                          )
                        ) : (
                          'القمّة شاغرة — كن الأول!'
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="challengeToggle">
                    {isOpen ? 'إخفاء التصنيف' : 'عرض التصنيف'}
                  </span>
                </button>

                {isOpen && (
                  <div className="challengeCardBody">
                    {!item.leaderboardEnabled ? (
                      <p className="muted" style={{ margin: 0, textAlign: 'center' }}>
                        لوحة الصدارة مخفية لهذا التحدي
                      </p>
                    ) : item.rows.length === 0 ? (
                      <p className="muted" style={{ margin: 0, textAlign: 'center' }}>
                        لسه ما حدا لعب — ادخل وخذ المركز الأول 👑
                      </p>
                    ) : (
                      <ol className="challengeRankList" aria-label={`تصنيف تحدّي ${item.creatorName}`}>
                        {item.rows.map((row, idx) => {
                          const rank = idx + 1;
                          const tag = miniRoleTag(idx, item.rows.length, row.score);
                          return (
                            <li
                              key={`${row.nickname}-${row.at}-${idx}`}
                              className={`challengeRankRow${rankClass(rank)}`}
                            >
                              <span className="challengeRankNum" aria-label={`المركز ${rank}`}>
                                {rank === 1 ? (
                                  <IconCrown size={16} />
                                ) : rank <= 3 ? (
                                  <IconMedal rank={rank as 2 | 3} size={16} />
                                ) : (
                                  <span className="num">{rank}</span>
                                )}
                              </span>

                              <div className="challengeRankPlayer">
                                <Avatar id={row.avatar} size={32} />
                                <div className="summitNameWrap">
                                  <span className="challengeRankName">
                                    <bdi>{row.nickname}</bdi>
                                  </span>
                                  {tag && <span className="challengeRankTag">{tag}</span>}
                                </div>
                              </div>

                              <span className="challengeRankScore">
                                <span className="num">{row.score}</span> نقطة
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    )}

                    <div className="challengeCardActions">
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => {
                          sfx.tap();
                          go('/c/' + item.id);
                        }}
                      >
                        <span className="btnIcon">
                          <IconPlay size={15} />
                          <span>العب التحدي</span>
                        </span>
                      </button>

                      {item.leaderboardEnabled && (
                        <button
                          type="button"
                          className="btn alt sm"
                          onClick={() => {
                            sfx.tap();
                            go('/leaderboard/' + item.id);
                          }}
                        >
                          <span className="btnIcon">
                            <IconTrophy size={15} />
                            <span>صفحة التصنيف</span>
                          </span>
                        </button>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="adminInlineActions">
                        <button
                          type="button"
                          className={'adminActionBtn' + (item.pinned ? ' is-active' : '')}
                          disabled={adminBusyId === item.id}
                          onClick={async () => {
                            setAdminBusyId(item.id);
                            try {
                              await adminCall('update_challenge', {
                                id: item.id,
                                pinned: !item.pinned,
                              });
                              sfx.tap();
                              showToast(
                                item.pinned ? 'تم إلغاء التثبيت' : 'تم تثبيت التحدي',
                                'ok'
                              );
                              load();
                            } catch (e) {
                              showToast((e as Error).message, 'err');
                            } finally {
                              setAdminBusyId(null);
                            }
                          }}
                        >
                          <IconPin size={13} />
                          <span>{item.pinned ? 'إلغاء التثبيت' : 'تثبيت'}</span>
                        </button>

                        <button
                          type="button"
                          className="adminActionBtn"
                          disabled={adminBusyId === item.id}
                          onClick={async () => {
                            setAdminBusyId(item.id);
                            try {
                              await adminCall('update_challenge', {
                                id: item.id,
                                hiddenFromHome: true,
                              });
                              sfx.tap();
                              showToast('تم إخفاء التحدي من الرئيسية', 'ok');
                              load();
                            } catch (e) {
                              showToast((e as Error).message, 'err');
                            } finally {
                              setAdminBusyId(null);
                            }
                          }}
                        >
                          <IconEyeOff size={13} />
                          <span>إخفاء</span>
                        </button>

                        <button
                          type="button"
                          className="adminActionBtn is-danger"
                          disabled={adminBusyId === item.id}
                          onClick={async () => {
                            if (confirmDelId !== item.id) {
                              setConfirmDelId(item.id);
                              return;
                            }
                            setAdminBusyId(item.id);
                            try {
                              await adminCall('delete_challenge', { id: item.id });
                              setConfirmDelId(null);
                              sfx.tap();
                              showToast('تم مسح التحدي', 'ok');
                              load();
                            } catch (e) {
                              showToast((e as Error).message, 'err');
                            } finally {
                              setAdminBusyId(null);
                            }
                          }}
                        >
                          <IconTrash size={13} />
                          <span>{confirmDelId === item.id ? 'تأكيد المسح؟' : 'مسح'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
