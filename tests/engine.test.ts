import { describe, expect, it } from 'vitest';
import { BANK, pickQuestions, replaceQuestion } from '../src/shared/questions';
import { CATEGORY_QUOTA } from '../src/shared/types';
import { titleFor } from '../src/api';
describe('question bank', () => {
  it('has 60+ unique questions with 4 options', () => {
    expect(BANK.length).toBeGreaterThanOrEqual(60);
    expect(new Set(BANK.map(q => q.id)).size).toBe(BANK.length);
    expect(new Set(BANK.map(q => q.text)).size).toBe(BANK.length);
    BANK.forEach(q => expect(q.options).toHaveLength(4));
  });
  it('every category can fill its quota', () => {
    for (const [c, n] of Object.entries(CATEGORY_QUOTA)) expect(BANK.filter(q => q.category === c).length).toBeGreaterThanOrEqual(n * 3);
  });
});
describe('pickQuestions', () => {
  it('returns 10 unique questions respecting the distribution (50 runs)', () => {
    for (let i = 0; i < 50; i++) {
      const qs = pickQuestions(); expect(qs).toHaveLength(10); expect(new Set(qs.map(q => q.id)).size).toBe(10);
      for (const [c, n] of Object.entries(CATEGORY_QUOTA)) expect(qs.filter(q => q.category === c)).toHaveLength(n);
    }
  });
  it('differs between challenges', () => { const a = pickQuestions().map(q => q.id).join(), b = Array.from({ length: 5 }, () => pickQuestions().map(q => q.id).join()); expect(b.some(x => x !== a)).toBe(true); });
  it('replace keeps category and avoids duplicates', () => {
    const qs = pickQuestions(); const t = qs[0]; const r = replaceQuestion(qs, t.id);
    expect(r).toHaveLength(10); expect(new Set(r.map(q => q.id)).size).toBe(10); expect(r.find(q => q.id === t.id)).toBeUndefined();
    expect(r.filter(q => q.category === t.category)).toHaveLength(CATEGORY_QUOTA[t.category]);
  });
});
describe('achievement titles', () => {
  it.each([[0, 'بداية التعارف'], [20, 'بداية التعارف'], [30, 'تعرفني من بعيد'], [50, 'صديق دائم التواصل'], [70, 'من الدائرة القريبة'], [90, 'تعرف الكثير عني'], [100, 'أنت تعرفني تماماً!']])('%i%%', (s, t) => expect(titleFor(s)).toBe(t));
});
