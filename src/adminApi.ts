const ADMIN_TOKEN_KEY = 'batati_admin_token';

const listeners = new Set<() => void>();

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function isAdminLoggedIn(): boolean {
  return Boolean(getAdminToken());
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
  listeners.forEach(fn => fn());
}

export function subscribeAdmin(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function adminCall<T>(
  action: string,
  payload?: Record<string, unknown>
): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const r = await fetch('/api/admin', {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, ...(payload ?? {}) }),
  });
  const j = (await r.json().catch(() => ({}))) as { error?: string };

  if (r.status === 401) {
    setAdminToken(null);
  }
  if (!r.ok) {
    throw new Error(j.error ?? 'صار خطأ في طلب الأدمن');
  }
  return j as T;
}
