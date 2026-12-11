import { describe, expect, it } from 'vitest';
import { getAnswerComment, getFinalVerdict } from '../src/shared/comments';
import { pickQuestions } from '../src/shared/questions';
import type { Question } from '../src/shared/types';

const makeQuestion = (
  id: string,
  category: Question['category'],
  text: string,
  options: [string, string, string, string]
): Question => ({ id, category, text, options });

describe('getAnswerComment', () => {
  it('produces answer-specific funny/awesome comments for distinct options (both correct and wrong)', () => {
    const cases: {
      q: Question;
      choice: number;
      correctIndex: number;
      expectedKeyPart: string;
    }[] = [
      {
        q: makeQuestion('p1', 'prefs', 'ايش أحب أسوي لما أكون فاضي؟', ['النوم', 'المشي', 'أتابع مسلسلات', 'أقلب في إنستغرام']),
        choice: 0,
        correctIndex: 0,
        expectedKeyPart: 'ans-sleep-ok',
      },
      {
        q: makeQuestion('p2', 'prefs', 'ايش مشروبي المفضل؟', ['قهوة', 'شاي', 'عصير طبيعي', 'مشروب غازي']),
        choice: 0,
        correctIndex: 1,
        expectedKeyPart: 'ans-coffee-bad',
      },
      {
        q: makeQuestion('a1', 'apps', 'ايش أكثر تطبيق أفتحه طول اليوم؟', ['إنستغرام', 'واتساب', 'تيك توك', 'يوتيوب']),
        choice: 2,
        correctIndex: 2,
        expectedKeyPart: 'ans-tiktok-ok',
      },
      {
        q: makeQuestion('c2', 'chat', 'لو جتني رسالة فجأة، كيف أرد؟', ['على طول', 'بعد شوي', 'أقرأها وأسحب عليها', 'بإيموجي أو ميم']),
        choice: 2,
        correctIndex: 0,
        expectedKeyPart: 'ans-ghosting-bad',
      },
      {
        q: makeQuestion('a4', 'apps', 'متى أكون صاحي ومصحصح في القروب؟', ['الصبح', 'الظهر', 'المساء', 'بعد نص الليل']),
        choice: 3,
        correctIndex: 3,
        expectedKeyPart: 'ans-night-owl-ok',
      },
    ];

    for (const tc of cases) {
      const res = getAnswerComment({
        question: tc.q,
        choice: tc.choice,
        correctIndex: tc.correctIndex,
        creatorName: 'أحمد',
        questionIndex: 0,
        streak: tc.choice === tc.correctIndex ? 1 : 0,
        prevStreak: 0,
        wrongStreak: tc.choice === tc.correctIndex ? 0 : 1,
        prevWrongStreak: 0,
      });
      expect(res.key).toBe(tc.expectedKeyPart);
      expect(res.headline.length).toBeGreaterThan(0);
      expect(res.note).toContain('أحمد');
      expect(res.note).not.toContain('undefined');
    }
  });

  it('handles timeout (choice = -1) safely and mentions the correct option', () => {
    const q = makeQuestion('p2', 'prefs', 'ما مشروبي المفضل؟', ['قهوة', 'شاي', 'عصير', 'ماء']);
    const res = getAnswerComment({
      question: q,
      choice: -1,
      correctIndex: 1,
      creatorName: 'سارة',
      questionIndex: 2,
      streak: 0,
      prevStreak: 0,
      wrongStreak: 1,
      prevWrongStreak: 0,
      timeLeft: 0,
      timerTotal: 15,
    });

    expect(res.key).toMatch(/^to-/);
    expect(res.headline.length).toBeGreaterThan(0);
    expect(res.note).toContain('شاي');
    expect(res.note).not.toContain('undefined');
  });

  it('produces 10 distinct non-empty notes across a full 10-question session with shared used Set', () => {
    const qs = pickQuestions();
    const used = new Set<string>();
    const notes: string[] = [];
    let streak = 0;
    let wrongStreak = 0;

    qs.forEach((q, idx) => {
      const correctIndex = idx % 4;
      const choice = idx % 3 === 0 ? (correctIndex + 1) % 4 : correctIndex;
      const prevStreak = streak;
      const prevWrongStreak = wrongStreak;
      const isCorrect = choice === correctIndex;
      streak = isCorrect ? prevStreak + 1 : 0;
      wrongStreak = isCorrect ? 0 : prevWrongStreak + 1;

      const res = getAnswerComment({
        question: q,
        choice,
        correctIndex,
        creatorName: 'خالد',
        questionIndex: idx,
        streak,
        prevStreak,
        wrongStreak,
        prevWrongStreak,
        timeLeft: 10,
        timerTotal: 15,
        used,
      });

      expect(res.headline.trim().length).toBeGreaterThan(0);
      expect(res.note.trim().length).toBeGreaterThan(0);
      expect(res.note).not.toContain('undefined');
      notes.push(res.note);
    });

    expect(new Set(notes).size).toBe(10);
  });

  it('triggers special momentum and timing moments properly', () => {
    const customQ = makeQuestion('custom1', 'memories', 'ما مكاننا المفضل؟', ['السوق', 'المكتبة', 'الشاطئ', 'السطح']);

    const broken = getAnswerComment({
      question: customQ,
      choice: 0,
      correctIndex: 2,
      creatorName: 'ليلى',
      questionIndex: 4,
      streak: 0,
      prevStreak: 4,
      wrongStreak: 1,
      prevWrongStreak: 0,
    });
    expect(broken.key).toBe('broken-streak-mid');
    expect(broken.note).toContain('4');
    expect(broken.note).toContain('الشاطئ');

    const comeback = getAnswerComment({
      question: customQ,
      choice: 2,
      correctIndex: 2,
      creatorName: 'ليلى',
      questionIndex: 5,
      streak: 1,
      prevStreak: 0,
      wrongStreak: 0,
      prevWrongStreak: 3,
    });
    expect(comeback.key).toBe('comeback');

    const cold = getAnswerComment({
      question: customQ,
      choice: 1,
      correctIndex: 2,
      creatorName: 'ليلى',
      questionIndex: 6,
      streak: 0,
      prevStreak: 0,
      wrongStreak: 3,
      prevWrongStreak: 2,
    });
    expect(cold.key).toBe('cold-streak');
    expect(cold.note).toContain('3');

    const buzzer = getAnswerComment({
      question: customQ,
      choice: 2,
      correctIndex: 2,
      creatorName: 'ليلى',
      questionIndex: 7,
      streak: 1,
      prevStreak: 0,
      wrongStreak: 0,
      prevWrongStreak: 0,
      timeLeft: 1,
      timerTotal: 15,
    });
    expect(buzzer.key).toBe('buzzer-ok');

    const lightning = getAnswerComment({
      question: customQ,
      choice: 2,
      correctIndex: 2,
      creatorName: 'ليلى',
      questionIndex: 8,
      streak: 1,
      prevStreak: 0,
      wrongStreak: 0,
      prevWrongStreak: 0,
      timeLeft: 14,
      timerTotal: 15,
    });
    expect(lightning.key).toBe('lightning-fast');
  });

  it('handles custom user-edited questions and options cleanly', () => {
    const edited = makeQuestion('m1', 'memories', 'ما كلمتنا السرية؟', ['أناناس', 'صاروخ', 'مظلة', 'قمر']);
    const okRes = getAnswerComment({
      question: edited,
      choice: 1,
      correctIndex: 1,
      creatorName: 'Omar',
      questionIndex: 1,
      streak: 1,
      prevStreak: 0,
      wrongStreak: 0,
      prevWrongStreak: 0,
    });
    expect(okRes.key).toMatch(/^cat-mem-ok-/);
    expect(okRes.note).toContain('Omar');
    expect(okRes.note).not.toContain('undefined');

    const badRes = getAnswerComment({
      question: edited,
      choice: 0,
      correctIndex: 1,
      creatorName: 'Omar',
      questionIndex: 2,
      streak: 0,
      prevStreak: 0,
      wrongStreak: 1,
      prevWrongStreak: 0,
    });
    expect(badRes.key).toMatch(/^cat-mem-bad-/);
    expect(badRes.note).toContain('صاروخ');
    expect(badRes.note).not.toContain('undefined');
  });
});

describe('getFinalVerdict', () => {
  it('returns distinct non-empty verdicts across all score tiers and reacts to high timeouts', () => {
    const scores = [0, 20, 40, 50, 60, 70, 80, 90, 100];
    const verdicts = scores.map(score =>
      getFinalVerdict({
        score,
        creatorName: 'ريم',
        bestStreak: score === 100 ? 10 : 2,
        timeouts: 0,
        fastAnswers: 1,
      })
    );

    verdicts.forEach(v => {
      expect(v.trim().length).toBeGreaterThan(0);
      expect(v).toContain('ريم');
      expect(v).not.toContain('undefined');
    });

    expect(new Set(verdicts).size).toBe(scores.length);

    const timeoutVerdict = getFinalVerdict({
      score: 50,
      creatorName: 'ريم',
      bestStreak: 2,
      timeouts: 4,
      fastAnswers: 0,
    });
    expect(timeoutVerdict).not.toBe(verdicts[3]);
    expect(timeoutVerdict).toContain('4');
  });
});
