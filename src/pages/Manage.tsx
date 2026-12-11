import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  IconBack,
  IconCheck,
  IconClock,
  IconCopy,
  IconSettings,
  IconTrash,
  IconTrophy,
} from '../Deco';
import { api, titleFor } from '../api';
import { showToast } from '../components/Toast';
import { sfx } from '../sound';

interface ManageData {
  creatorName: string;
  createdAt: number;
  expiresAt: number;
  settings: {
    timer: 0 | 15 | 30;
    leaderboard: boolean;
    allowReplay: boolean;
    expiresInDays: number;
  };
  total: number;
  average: number;
  results: {
    nickname: string;
    avatar: string;
    score: number;
    correct: number;
    at: number;
  }[];
}

const TIMER_OPTIONS: { value: 15 | 30 | 0; label: string }[] = [
  { value: 15, label: '15 ثانية' },
  { value: 30, label: '30 ثانية' },
  { value: 0, label: 'بدون مؤقت' },
];

const EXPIRY_OPTIONS = [7, 30, 90, 365] as const;

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function Manage({
  id,
  go,
}: {
  id: string;
  go: (p: string) => void;
}) {
  const [secret, setSecret] = useState(() => location.hash.slice(1));
  const [d, setD] = useState<ManageData>();
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncHash = () => setSecret(location.hash.slice(1));
    syncHash();
    addEventListener('hashchange', syncHash);
    return () => removeEventListener('hashchange', syncHash);
  }, [id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setD(undefined);
    setErr('');
    setConfirmDelete(false);

    if (!secret) {
      setErr('رابط الإدارة غير مكتمل أو مفقود');
      return;
    }

    api<ManageData>(`/challenges/${id}/manage`, { secret, action: 'get' })
      .then(res => {
        if (active) setD(res);
      })
      .catch(e => {
        if (active) setErr((e as Error).message);
      });

    return () => {
      active = false;
    };
  }, [id, secret]);

  const nav = (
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
      <h2 style={{ flex: 1 }}>لوحة التحكم</h2>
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
            go('/');
          }}
        >
          الصفحة الرئيسية
        </button>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="wrap" aria-busy="true" aria-label="جارٍ تحميل لوحة التحكم">
        {nav}
        <div className="statGrid">
          <div className="skelCard">
            <div className="skel" style={{ width: '50%', height: 28, margin: '0 auto' }} />
            <div className="skel" style={{ width: '70%', height: 14, margin: '0 auto' }} />
          </div>
          <div className="skelCard">
            <div className="skel" style={{ width: '50%', height: 28, margin: '0 auto' }} />
            <div className="skel" style={{ width: '70%', height: 14, margin: '0 auto' }} />
          </div>
        </div>
        <div className="skelCard">
          <div className="skel" style={{ width: '40%', height: 20 }} />
          <div className="skel" style={{ width: '100%', height: 18 }} />
          <div className="skel" style={{ width: '85%', height: 18 }} />
        </div>
      </div>
    );
  }

  const updateSettings = async (patch: Partial<ManageData['settings']>) => {
    if (saving) return;
    setSaving(true);
    try {
      const updated = await api<ManageData>(`/challenges/${id}/manage`, {
        secret,
        action: 'settings',
        settings: patch,
      });
      setD(updated);
      showToast('تم حفظ الإعدادات', 'ok');
    } catch (e) {
      showToast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const link = `${location.origin}/c/${id}`;

  const handleCopy = async () => {
    const ok = await copyText(link);
    if (!ok) {
      showToast('تعذر نسخ الرابط تلقائياً', 'err');
      return;
    }
    setCopied(true);
    sfx.copy();
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    showToast('تم نسخ رابط التحدي', 'ok');
  };

  return (
    <div className="wrap">
      {nav}

      <div className="statGrid">
        <div className="statBox">
          <h1 className="num" style={{ margin: 0 }}>
            {d.total}
          </h1>
          <span className="muted">مشاركون</span>
        </div>
        <div className="statBox">
          <h1 className="num" style={{ margin: 0 }}>
            {d.average}%
          </h1>
          <span className="muted">متوسط الإجابات</span>
        </div>
      </div>

      <div className="muted" style={{ textAlign: 'center' }}>
        تاريخ الإنشاء: {new Date(d.createdAt).toLocaleDateString('ar')} · ينتهي:{' '}
        {new Date(d.expiresAt).toLocaleDateString('ar')}
      </div>

      <div className="card">
        <div className="muted" style={{ marginBottom: 6 }}>
          رابط التحدي للأصدقاء
        </div>
        <div className="linkBox" dir="ltr">
          {link}
        </div>
        <div className="btnRow" style={{ marginTop: 12 }}>
          <button type="button" className="btn" onClick={handleCopy}>
            <span className="btnIcon">
              {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
              <span>{copied ? 'تم النسخ' : 'نسخ رابط التحدي'}</span>
            </span>
          </button>
          {d.settings.leaderboard && (
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                sfx.tap();
                go('/leaderboard/' + id);
              }}
            >
              <span className="btnIcon">
                <IconTrophy size={18} />
                <span>الصدارة</span>
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>النتائج</h3>
        {!d.results.length && (
          <p className="muted" style={{ margin: 0 }}>
            لا توجد نتائج بعد. شارك رابط التحدي مع أصدقائك!
          </p>
        )}
        {d.results.map((r, idx) => (
          <div
            className="row"
            key={`${r.nickname}-${idx}`}
            style={{
              padding: '9px 0',
              justifyContent: 'space-between',
              borderTop: idx > 0 ? '1px dashed var(--line)' : 0,
              flexWrap: 'wrap',
            }}
          >
            <span className="row" style={{ minWidth: 0 }}>
              <span className="num muted" style={{ fontWeight: 800 }}>
                {idx + 1}.
              </span>
              <Avatar id={r.avatar} size={32} />
              <b>
                <bdi>{r.nickname}</bdi>
              </b>
            </span>
            <span className="num muted" style={{ fontWeight: 700 }}>
              {r.score}% ({r.correct}/10) · {titleFor(r.score)}
            </span>
          </div>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconSettings size={20} />
          <span>إعدادات التحدي</span>
        </h3>

        <label className="switchRow" style={{ padding: '4px 0' }}>
          <span>تفعيل لوحة الصدارة</span>
          <button
            type="button"
            role="switch"
            aria-checked={d.settings.leaderboard}
            className={'switchTrack' + (d.settings.leaderboard ? ' on' : '')}
            disabled={saving}
            onClick={() => {
              const next = !d.settings.leaderboard;
              sfx.toggle(next);
              updateSettings({ leaderboard: next });
            }}
          />
        </label>

        <label className="switchRow" style={{ padding: '4px 0' }}>
          <span>السماح بإعادة المشاركة بنفس الاسم</span>
          <button
            type="button"
            role="switch"
            aria-checked={!!d.settings.allowReplay}
            className={'switchTrack' + (d.settings.allowReplay ? ' on' : '')}
            disabled={saving}
            onClick={() => {
              const next = !d.settings.allowReplay;
              sfx.toggle(next);
              updateSettings({ allowReplay: next });
            }}
          />
        </label>

        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            <IconClock size={17} />
            <span>المؤقت لكل سؤال</span>
          </div>
          <div className="segGroup" role="group" aria-label="المؤقت">
            {TIMER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={'segBtn' + (d.settings.timer === opt.value ? ' on' : '')}
                aria-pressed={d.settings.timer === opt.value}
                disabled={saving}
                onClick={() => {
                  sfx.tap();
                  updateSettings({ timer: opt.value });
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>مدة الصلاحية</div>
          <div className="segGroup" role="group" aria-label="مدة الصلاحية">
            {EXPIRY_OPTIONS.map(days => (
              <button
                key={days}
                type="button"
                className={'segBtn' + (d.settings.expiresInDays === days ? ' on' : '')}
                aria-pressed={d.settings.expiresInDays === days}
                disabled={saving}
                onClick={() => {
                  sfx.tap();
                  updateSettings({ expiresInDays: days });
                }}
              >
                <span className="num">{days}</span> يوماً
              </button>
            ))}
          </div>
        </div>
      </div>

      {!confirmDelete ? (
        <button
          type="button"
          className="btn danger"
          onClick={() => {
            sfx.tap();
            setConfirmDelete(true);
          }}
        >
          <span className="btnIcon">
            <IconTrash size={18} />
            <span>حذف التحدي</span>
          </span>
        </button>
      ) : (
        <div className="confirmBox" role="alertdialog" aria-label="تأكيد حذف التحدي">
          <div style={{ fontWeight: 800, color: '#B63A22' }}>
            سيتم حذف التحدي وجميع نتائجه نهائياً. هل أنت متأكد؟
          </div>
          <div className="btnRow">
            <button
              type="button"
              className="btn danger sm"
              disabled={deleting}
              onClick={async () => {
                setDeleting(true);
                try {
                  await api(`/challenges/${id}/manage`, {
                    secret,
                    action: 'delete',
                  });
                  showToast('تم حذف التحدي', 'ok');
                  go('/');
                } catch (e) {
                  showToast((e as Error).message, 'err');
                  setDeleting(false);
                }
              }}
            >
              {deleting ? 'جارٍ الحذف...' : 'نعم، احذف نهائياً'}
            </button>
            <button
              type="button"
              className="btn alt sm"
              disabled={deleting}
              onClick={() => {
                sfx.tap();
                setConfirmDelete(false);
              }}
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
