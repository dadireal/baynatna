import { useEffect, useState, type ReactElement } from 'react';
import { Doodles, IconVolumeOff, IconVolumeOn } from './Deco';
import { showToast, ToastHost } from './components/Toast';
import { isSoundOn, sfx, subscribeSound, toggleSound } from './sound';
import Home from './pages/Home';
import Create from './pages/Create';
import Play from './pages/Play';
import Manage from './pages/Manage';
import Leaderboard from './pages/Leaderboard';

const DEMO_ROUTE_RE = /^\/(?:c|manage|leaderboard)\/|^\/create$/;

function getInitialPath(): string {
  if (!import.meta.env.VITE_DEMO) return location.pathname;
  return DEMO_ROUTE_RE.test(location.pathname) ? location.pathname : '/';
}

export default function App(): ReactElement {
  const [path, setPath] = useState<string>(getInitialPath);
  const [soundOn, setSoundOn] = useState<boolean>(isSoundOn);

  useEffect(() => {
    const onPopState = () => setPath(location.pathname);
    addEventListener('popstate', onPopState);
    const unsub = subscribeSound(() => setSoundOn(isSoundOn()));
    return () => {
      removeEventListener('popstate', onPopState);
      unsub();
    };
  }, []);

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
  } else {
    page = <Home go={go} />;
  }

  return (
    <>
      <Doodles />
      <button
        type="button"
        className={'soundFab' + (soundOn ? '' : ' is-muted')}
        onClick={() => {
          const next = toggleSound();
          if (next) sfx.tap();
          showToast(next ? 'تم تفعيل الصوت' : 'تم كتم الصوت');
        }}
        aria-pressed={soundOn}
        aria-label={soundOn ? 'كتم الصوت' : 'تفعيل الصوت'}
      >
        {soundOn ? <IconVolumeOn size={20} /> : <IconVolumeOff size={20} />}
      </button>
      {page}
      <ToastHost />
    </>
  );
}
