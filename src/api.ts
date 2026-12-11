export async function api<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch('/api' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? 'صار فيه خطأ بسيط، جرب مرة ثانية');
  return j as T;
}
export const AVATARS = ['p1','p2','p3','p4','p5','p6','p7','p8','a1','a2','a3','a4'];
export function titleFor(score: number) {
  if (score === 100) return 'تعرفني أكثر من نفسي!'; if (score >= 90) return 'عشرة عمر يا صاحبي!';
  if (score >= 70) return 'من القريبين كثير'; if (score >= 50) return 'نص ونص، مش بطّال';
  if (score >= 30) return 'تعرفني من بعيد لبعيد'; return 'لسه في بداية التعارف!';
}
