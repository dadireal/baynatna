import { useEffect, useState, type ReactElement } from 'react';
import { IconCheck, IconClose } from '../Deco';

export type ToastTone = 'default' | 'ok' | 'err';

interface ToastState {
  message: string;
  tone: ToastTone;
  open: boolean;
}

type ToastListener = (message: string, tone: ToastTone) => void;

const listeners = new Set<ToastListener>();
const AUTO_DISMISS_MS = 2600;

/**
 * Trigger a transient status toast from anywhere in the app.
 */
export function showToast(message: string, tone: ToastTone = 'default'): void {
  listeners.forEach((fn) => fn(message, tone));
}

/**
 * Lightweight CSS-transition toast host mounted once at app root.
 */
export function ToastHost(): ReactElement {
  const [state, setState] = useState<ToastState>({ message: '', tone: 'default', open: false });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onToast: ToastListener = (message, tone) => {
      if (timer !== undefined) clearTimeout(timer);
      setState({ message, tone, open: true });
      timer = setTimeout(() => {
        setState((prev) => ({ ...prev, open: false }));
        timer = undefined;
      }, AUTO_DISMISS_MS);
    };

    listeners.add(onToast);
    return () => {
      listeners.delete(onToast);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, []);

  const cls = [
    'toast',
    state.open ? 'show' : '',
    state.tone !== 'default' ? state.tone : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="toastWrap" role="status" aria-live="polite" aria-atomic="true">
      <div className={cls}>
        {state.tone === 'ok' && <IconCheck size={16} />}
        {state.tone === 'err' && <IconClose size={16} />}
        <span>{state.message}</span>
      </div>
    </div>
  );
}
