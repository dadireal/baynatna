import { useEffect, useState, type ReactElement } from 'react';
import { IconHeart, IconMoon, IconMusic, IconSun, IconVolumeOff, IconVolumeOn } from './Deco';
import { RamadanDecor } from './components/RamadanDecor';
import { showToast, ToastHost } from './components/Toast';
import { isMusicOn, setMusicScene, subscribeMusic, toggleMusic } from './music';
import { getSharedAudioContext, isSoundOn, sfx, subscribeSound, toggleSound } from './sound';
import Home from './pages/Home';
import Create from './pages/Create';
import Play from './pages/Play';
import Manage from './pages/Manage';
import Leaderboard from './pages/Leaderboard';
import Admin from './pages/Admin';

const DEMO_ROUTE_RE = /^\/(?:c|manage|leaderboard)\/|^\/(?:create|admin)$/;

function getInitialPath(): string {
  if (!import.meta.env.VITE_DEMO) return location.pathname;
  return DEMO_ROUTE_RE.test(location.pathname) ? location.pathname : '/';
}

function getInitialRamadan(): boolean {
  try {
    return localStorage.getItem('batati_theme') !== 'light';
  } catch {
    return true;
  }
}

export default function App(): ReactElement {
  const [path, setPath] = useState<string>(getInitialPath);
  const [soundOn, setSoundOn] = useState<boolean>(isSoundOn);
  const [musicOn, setMusicOn] = useState<boolean>(isMusicOn);
  const [ramadan, setRamadan] = useState<boolean>(getInitialRamadan);

  useEffect(() => {
    document.documentElement.dataset.theme = ramadan ? 'ramadan' : 'light';
  }, [ramadan]);

  useEffect(() => {
    if (!ramadan) return;
    try {
      if (sessionStorage.getItem('batati_cannon_played')) return;
    } catch {
      // Ignore storage restrictions
    }

    let cancelled = false;
    const triggerCannon = () => {
      try {
        if (sessionStorage.getItem('batati_cannon_played')) return;
        sessionStorage.setItem('batati_cannon_played', '1');
      } catch {
        // Ignore storage restrictions
      }
      sfx.cannon();
      showToast('بوووم! مدفع الإفطار 🌙 صحّة فطوركم!', 'ok');
    };

    const onFirstInteract = () => {
      removeEventListener('pointerdown', onFirstInteract);
      removeEventListener('touchstart', onFirstInteract);
      removeEventListener('keydown', onFirstInteract);
      if (!cancelled) triggerCannon();
    };

    const ctx = getSharedAudioContext();
    if (ctx) {
      if (ctx.state === 'running') {
        triggerCannon();
        return;
      }
      void ctx
        .resume()
        .then(() => {
          if (!cancelled && ctx.state === 'running') {
            removeEventListener('pointerdown', onFirstInteract);
            removeEventListener('touchstart', onFirstInteract);
            removeEventListener('keydown', onFirstInteract);
            triggerCannon();
          }
        })
        .catch(() => {});
    }

    addEventListener('pointerdown', onFirstInteract, { once: true, passive: true });
    addEventListener('touchstart', onFirstInteract, { once: true, passive: true });
    addEventListener('keydown', onFirstInteract, { once: true, passive: true });
    return () => {
      cancelled = true;
      removeEventListener('pointerdown', onFirstInteract);
      removeEventListener('touchstart', onFirstInteract);
      removeEventListener('keydown', onFirstInteract);
    };
  }, [ramadan]);

  useEffect(() => {
    const onPopState = () => setPath(location.pathname);
    addEventListener('popstate', onPopState);
    const unsubSound = subscribeSound(() => setSoundOn(isSoundOn()));
    const unsubMusic = subscribeMusic(() => setMusicOn(isMusicOn()));
    return () => {
      removeEventListener('popstate', onPopState);
      unsubSound();
      unsubMusic();
    };
  }, []);

  useEffect(() => {
    if (path === '/') {
      setMusicScene('home');
    } else if (path === '/create') {
      setMusicScene('create');
    } else if (/^\/leaderboard\/[\w-]+/.test(path)) {
      setMusicScene('lobby');
    } else if (/^\/manage\/[\w-]+/.test(path) || path === '/admin') {
      setMusicScene('manage');
    }
  }, [path]);

  const go = (p: string) => {
    const idx = p.indexOf('#');
    const pathname = idx >= 0 ? p.slice(0, idx) : p;
    const hash = idx >= 0 ? p.slice(idx + 1) : '';

    if (!import.meta.env.VITE_DEMO) {
      history.pushState({}, '', p);
    } else if (hash || location.hash) {
      location.hash = hash;
    }

    setPath(pathname || '/');
    scrollTo(0, 0);
  };

  let m: RegExpMatchArray | null;
  let page: ReactElement;

  if ((m = path.match(/^\/c\/([\w-]+)/))) {
    page = <Play id={m[1]} go={go} />;
  } else if ((m = path.match(/^\/manage\/([\w-]+)/))) {
    page = <Manage id={m[1]} go={go} />;
  } else if ((m = path.match(/^\/leaderboard\/([\w-]+)/))) {
    page = <Leaderboard id={m[1]} go={go} />;
  } else if (path === '/create') {
    page = <Create go={go} />;
  } else if (path === '/admin') {
    page = <Admin go={go} />;
  } else {
    page = <Home go={go} />;
  }

  return (
    <>
      <button
        type="button"
        className={'soundFab' + (soundOn ? '' : ' is-muted')}
        onClick={() => {
          const next = toggleSound();
          if (next) sfx.tap();
          showToast(next ? 'شغّلنا الصوت' : 'كتمنا الصوت');
        }}
        aria-pressed={soundOn}
        aria-label={soundOn ? 'اكتم الصوت' : 'شغّل الصوت'}
      >
        {soundOn ? <IconVolumeOn size={20} /> : <IconVolumeOff size={20} />}
      </button>
      <button
        type="button"
        className="themeFab"
        onClick={() => {
          const next = !ramadan;
          setRamadan(next);
          try {
            localStorage.setItem('batati_theme', next ? 'ramadan' : 'light');
          } catch {
            // Ignore storage restrictions
          }
          if (next) {
            sfx.cannon();
            showToast('بوووم! مدفع الإفطار 🌙 رمضان كريم!', 'ok');
          } else {
            sfx.tap();
            showToast('رجعنا للثيم النهاري ☀️');
          }
        }}
        aria-pressed={ramadan}
        aria-label={ramadan ? 'إيقاف ثيم رمضان' : 'تفعيل ثيم رمضان'}
      >
        {ramadan ? <IconMoon size={20} /> : <IconSun size={20} />}
      </button>
      <button
        type="button"
        className={'musicFab' + (musicOn && soundOn ? '' : ' is-muted')}
        onClick={() => {
          const next = toggleMusic();
          sfx.tap();
          showToast(next ? 'شغّلنا الموسيقى الهادئة' : 'أوقفنا الموسيقى');
        }}
        aria-pressed={musicOn && soundOn}
        aria-label={musicOn ? 'إيقاف الموسيقى الهادئة' : 'تشغيل الموسيقى الهادئة'}
      >
        <IconMusic size={19} />
      </button>
      {ramadan && (
        <RamadanDecor
          onCannonClick={() => {
            sfx.cannon();
            showToast('بوووم! مدفع الإفطار 🌙 صحّة فطوركم!', 'ok');
          }}
        />
      )}
      {path !== '/' && (
        <div className="topBrandBar">
          <button
            type="button"
            className="topBrandPill"
            onClick={() => {
              sfx.tap();
              go('/');
            }}
            aria-label="بتتي و بتتا"
          >
            <IconHeart size={15} />
            <span>بتتي و بتتا</span>
          </button>
        </div>
      )}
      {page}
      <ToastHost />
    </>
  );
}
