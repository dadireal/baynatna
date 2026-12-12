import { useCallback, useEffect, useState } from 'react';
import {
  adminCall,
  isAdminLoggedIn,
  setAdminToken,
  subscribeAdmin,
} from '../adminApi';
import { showToast } from '../components/Toast';
import {
  Avatar,
  IconBack,
  IconEye,
  IconEyeOff,
  IconLogOut,
  IconPin,
  IconShield,
  IconTrash,
} from '../Deco';
import { sfx } from '../sound';

interface AdminParticipantRow {
  id: string;
  nickname: string;
  avatar: string;
  score: number;
  at: number;
}

interface AdminChallengeItem {
  id: string;
  creatorName: string;
  avatar: string;
  createdAt: number;
  expiresAt: number;
  expired: boolean;
  hiddenFromHome: boolean;
  pinned: boolean;
  leaderboardEnabled: boolean;
  totalPlayers: number;
  rows: AdminParticipantRow[];
}

export default function Admin({ go }: { go: (p: string) => void }) {
  const [loggedIn, setLoggedIn] = useState<boolean>(isAdminLoggedIn);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginErr, setLoginErr] = useState('');

  const [challenges, setChallenges] = useState<AdminChallengeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState('');
  const [query, setQuery] = useState('');

  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmCleanup, setConfirmCleanup] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeAdmin(() => setLoggedIn(isAdminLoggedIn()));
  }, []);

  const loadChallenges = useCallback(async () => {
    if (!isAdminLoggedIn()) return;
    setLoading(true);
    setLoadErr('');
    try {
      const res = await adminCall<{ challenges: AdminChallengeItem[] }>('list');
      const list = Array.isArray(res.challenges) ? res.challenges : [];
      setChallenges(list);
      const drafts: Record<string, string> = {};
      for (const item of list) {
        drafts[item.id] = item.creatorName;
      }
      setRenameDrafts(drafts);
    } catch (e) {
      setLoadErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loggedIn) {
      void loadChallenges();
    } else {
      setChallenges([]);
    }
  }, [loggedIn, loadChallenges]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password || loginBusy) return;
    setLoginBusy(true);
    setLoginErr('');
    try {
      const res = await adminCall<{ token: string; username: string }>('login', {
        username: username.trim(),
        password,
      });
      setAdminToken(res.token);
      setPassword('');
      sfx.tap();
      showToast('تم تسجيل الدخول إلى لوحة الأدمن', 'ok');
    } catch (err) {
      setLoginErr((err as Error).message);
    } finally {
      setLoginBusy(false);
    }
  };

  if (!loggedIn) {
    return (
      <div className="wrap">
        <div className="navRow">
          <button
            type="button"
            className="iconBtn"
            onClick={() => {
              sfx.tap();
              go('/');
            }}
            aria-label="رجوع"
          >
            <IconBack size={20} />
          </button>
        </div>

        <div className="card" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconShield size={22} />
            <h2 style={{ margin: 0 }}>لوحة تحكم الأدمن</h2>
          </div>

          <form
            onSubmit={handleLogin}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <input
              type="text"
              placeholder="اسم المستخدم"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              aria-label="اسم المستخدم"
            />
            <input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              aria-label="كلمة المرور"
            />
            {import.meta.env.VITE_DEMO && (
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                وضع التجربة: admin / admin123
              </p>
            )}
            {loginErr && (
              <div className="err" role="alert">
                {loginErr}
              </div>
            )}
            <button
              type="submit"
              className="btn"
              disabled={!username.trim() || !password || loginBusy}
            >
              {loginBusy ? 'جارٍ الدخول...' : 'دخول لوحة الأدمن'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalChallenges = challenges.length;
  const visibleOnHome = challenges.filter(c => !c.hiddenFromHome && !c.expired).length;
  const expiredCount = challenges.filter(c => c.expired).length;
  const totalPlays = challenges.reduce((acc, c) => acc + c.totalPlayers, 0);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? challenges.filter(
        c =>
          c.creatorName.toLowerCase().includes(normalizedQuery) ||
          c.id.toLowerCase().includes(normalizedQuery)
      )
    : challenges;

  const handleUpdate = async (
    id: string,
    patch: { creatorName?: string; hiddenFromHome?: boolean; pinned?: boolean },
    msg: string
  ) => {
    setBusyId(id);
    try {
      await adminCall('update_challenge', { id, ...patch });
      sfx.tap();
      showToast(msg, 'ok');
      await loadChallenges();
    } catch (e) {
      showToast((e as Error).message, 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteChallenge = async (id: string) => {
    setBusyId(id);
    try {
      await adminCall('delete_challenge', { id });
      setConfirmDeleteId(null);
      sfx.tap();
      showToast('تم مسح التحدي', 'ok');
      await loadChallenges();
    } catch (e) {
      showToast((e as Error).message, 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteParticipant = async (participantId: string) => {
    setBusyId(participantId);
    try {
      await adminCall('delete_participant', { participantId });
      sfx.tap();
      showToast('تم مسح المشارك', 'ok');
      await loadChallenges();
    } catch (e) {
      showToast((e as Error).message, 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleCleanup = async () => {
    if (!confirmCleanup) {
      setConfirmCleanup(true);
      return;
    }
    setBusyId('cleanup');
    try {
      const res = await adminCall<{ deletedCount: number }>('cleanup_expired');
      setConfirmCleanup(false);
      sfx.tap();
      showToast(`تم تنظيف ${res.deletedCount} تحدي منتهي`, 'ok');
      await loadChallenges();
    } catch (e) {
      showToast((e as Error).message, 'err');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="wrap">
      <div className="navRow" style={{ justifyContent: 'space-between' }}>
        <button
          type="button"
          className="iconBtn"
          onClick={() => {
            sfx.tap();
            go('/');
          }}
          aria-label="رجوع"
        >
          <IconBack size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconShield size={20} />
          <h2 style={{ margin: 0, fontSize: 18 }}>لوحة تحكم الأدمن</h2>
        </div>

        <button
          type="button"
          className="adminActionBtn"
          onClick={() => {
            sfx.tap();
            setAdminToken(null);
            showToast('تم تسجيل الخروج');
          }}
        >
          <IconLogOut size={15} />
          <span>تسجيل خروج</span>
        </button>
      </div>

      <div className="adminStats">
        <div className="adminStat">
          <span className="num">{totalChallenges}</span>
          <small>إجمالي التحديات</small>
        </div>
        <div className="adminStat">
          <span className="num">{visibleOnHome}</span>
          <small>ظاهرة بالرئيسية</small>
        </div>
        <div className="adminStat">
          <span className="num">{expiredCount}</span>
          <small>منتهية</small>
        </div>
        <div className="adminStat">
          <span className="num">{totalPlays}</span>
          <small>إجمالي المشاركات</small>
        </div>
      </div>

      <div className="adminToolbar">
        <input
          type="search"
          placeholder="ابحث باسم صاحب التحدي أو الكود..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="بحث في التحديات"
        />
        <button
          type="button"
          className={'adminActionBtn' + (confirmCleanup ? ' is-danger' : '')}
          disabled={busyId === 'cleanup'}
          onClick={handleCleanup}
        >
          <IconTrash size={14} />
          <span>{confirmCleanup ? 'تأكيد التنظيف؟' : 'تنظيف المنتهية'}</span>
        </button>
      </div>

      {loadErr && (
        <div className="err" role="alert">
          {loadErr}
        </div>
      )}

      {loading && challenges.length === 0 ? (
        <div className="card muted" style={{ textAlign: 'center' }}>
          جارٍ تحميل التحديات...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card muted" style={{ textAlign: 'center' }}>
          لا توجد تحديات مطابقة
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map(item => {
            const isExpanded = expandedId === item.id;
            const isConfirmingDel = confirmDeleteId === item.id;
            const draftName = renameDrafts[item.id] ?? item.creatorName;
            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                className={
                  'card adminItem' +
                  (item.hiddenFromHome ? ' is-hidden' : '') +
                  (item.expired ? ' is-expired' : '')
                }
              >
                <div className="adminItemHead">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <Avatar id={item.avatar} size={42} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <b>
                          <bdi>{item.creatorName}</bdi>
                        </b>
                        {item.pinned && (
                          <span className="pinBadge">
                            <IconPin size={12} /> مثبّت
                          </span>
                        )}
                      </div>
                      <div className="adminItemMeta">
                        <span className="num">{item.id}</span> ·{' '}
                        <span className="num">{item.totalPlayers}</span> مشارك
                        {item.hiddenFromHome && ' · مخفي'}
                        {item.expired && ' · منتهي'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="adminEditRow">
                  <input
                    type="text"
                    maxLength={24}
                    value={draftName}
                    onChange={e =>
                      setRenameDrafts(prev => ({ ...prev, [item.id]: e.target.value }))
                    }
                    aria-label={`تعديل اسم ${item.creatorName}`}
                  />
                  <button
                    type="button"
                    className="adminActionBtn"
                    disabled={isBusy || !draftName.trim() || draftName.trim() === item.creatorName}
                    onClick={() =>
                      handleUpdate(
                        item.id,
                        { creatorName: draftName.trim() },
                        'تم حفظ الاسم'
                      )
                    }
                  >
                    حفظ
                  </button>
                </div>

                <div className="adminItemActions">
                  <button
                    type="button"
                    className={'adminActionBtn' + (item.pinned ? ' is-active' : '')}
                    disabled={isBusy}
                    onClick={() =>
                      handleUpdate(
                        item.id,
                        { pinned: !item.pinned },
                        item.pinned ? 'تم إلغاء التثبيت' : 'تم تثبيت التحدي'
                      )
                    }
                  >
                    <IconPin size={14} />
                    <span>{item.pinned ? 'إلغاء التثبيت' : 'تثبيت'}</span>
                  </button>

                  <button
                    type="button"
                    className={'adminActionBtn' + (item.hiddenFromHome ? ' is-active' : '')}
                    disabled={isBusy}
                    onClick={() =>
                      handleUpdate(
                        item.id,
                        { hiddenFromHome: !item.hiddenFromHome },
                        item.hiddenFromHome ? 'تم إظهار التحدي' : 'تم إخفاء التحدي من الرئيسية'
                      )
                    }
                  >
                    {item.hiddenFromHome ? <IconEye size={14} /> : <IconEyeOff size={14} />}
                    <span>{item.hiddenFromHome ? 'إظهار' : 'إخفاء'}</span>
                  </button>

                  <button
                    type="button"
                    className="adminActionBtn"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    المشاركون (<span className="num">{item.rows.length}</span>)
                  </button>

                  <button
                    type="button"
                    className="adminActionBtn is-danger"
                    disabled={isBusy}
                    onClick={() => {
                      if (isConfirmingDel) {
                        void handleDeleteChallenge(item.id);
                      } else {
                        setConfirmDeleteId(item.id);
                      }
                    }}
                  >
                    <IconTrash size={14} />
                    <span>{isConfirmingDel ? 'تأكيد المسح؟' : 'مسح'}</span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="adminParts">
                    {item.rows.length === 0 ? (
                      <div className="muted" style={{ fontSize: 13 }}>
                        لا يوجد مشاركون بعد
                      </div>
                    ) : (
                      item.rows.map(row => (
                        <div key={row.id} className="adminPartRow">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                            <Avatar id={row.avatar} size={28} />
                            <b style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              <bdi>{row.nickname}</bdi>
                            </b>
                            <span className="num muted">{row.score}%</span>
                          </div>
                          <button
                            type="button"
                            className="adminActionBtn is-danger"
                            disabled={busyId === row.id}
                            onClick={() => handleDeleteParticipant(row.id)}
                            aria-label={`مسح ${row.nickname}`}
                          >
                            <IconTrash size={13} />
                            <span>مسح</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
