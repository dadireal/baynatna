import type { Category, Question } from './types';

export interface AnswerCommentContext {
  question: Question;
  choice: number;
  correctIndex: number;
  creatorName: string;
  questionIndex: number;
  streak: number;
  prevStreak: number;
  wrongStreak: number;
  prevWrongStreak: number;
  timeLeft?: number;
  timerTotal?: number;
  used?: Set<string>;
}

export interface AnswerComment {
  headline: string;
  note: string;
  key: string;
}

export interface FinalVerdictContext {
  score: number;
  creatorName: string;
  bestStreak: number;
  timeouts: number;
  fastAnswers: number;
}

interface PoolEntry {
  key: string;
  text: string;
}

interface AnswerRule {
  key: string;
  keywords: string[];
  ok: (creator: string, chosen: string, correct: string) => string;
  bad: (creator: string, chosen: string, correct: string) => string;
}

const bidi = (s: string): string => `\u2068${s}\u2069`;

const norm = (s: string): string =>
  s
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();

function pickUnused(pool: PoolEntry[], seed: number, used?: Set<string>): PoolEntry {
  const start = ((seed % pool.length) + pool.length) % pool.length;
  for (let offset = 0; offset < pool.length; offset++) {
    const item = pool[(start + offset) % pool.length];
    if (!used || !used.has(item.key)) {
      used?.add(item.key);
      return item;
    }
  }
  const fallback = pool[start];
  used?.add(fallback.key);
  return fallback;
}

const TIMEOUT_HEADLINES = [
  'انتهى الوقت!',
  'رنّ الجرس!',
  'سبقتك الثواني!',
] as const;

const OK_HEADLINES = [
  'إجابة صحيحة! +10',
  'بالضبط! +10',
  'أحسنت! +10',
  'إصابة مباشرة! +10',
] as const;

const BAD_HEADLINES = [
  'ليست هذه المرة!',
  'مفاجأة! الإجابة مختلفة',
  'قريب جداً!',
  'خدعة غير متوقعة!',
] as const;

const ANSWER_RULES: AnswerRule[] = [
  {
    key: 'sleep',
    keywords: ['النوم', 'انام'],
    ok: c => `فعلاً، سرير ${c} هو الوجهة السياحية المفضلة في كل الفصول!`,
    bad: (c, ch, co) =>
      `ظننت أن ${c} ينام، لكن الحقيقة أن اختياره كان «${co}»! لا تظلمه يا صديقي.`,
  },
  {
    key: 'night-owl',
    keywords: ['منتصف الليل', '2 فجرا', 'ليلي'],
    ok: c => `أنت تدرك تماماً أن ${c} يبدأ يومه الحقيقي عندما يطفئ العالم أنواره!`,
    bad: (c, ch, co) =>
      `اتّهمت ${c} بالسهر المتأخر مع أن إجابته كانت «${co}»... حسناً، التهمة ليست بعيدة كثيراً!`,
  },
  {
    key: 'morning-person',
    keywords: ['صباحي', 'قبل 11'],
    ok: c => `معجزة نادرة! تعرف أن ${c} من فصيلة الكائنات الصباحية النشيطة.`,
    bad: (c, ch, co) =>
      `توقعت أن يكون ${c} مثالياً ومنظماً، لكنه فاجأك بـ«${co}»!`,
  },
  {
    key: 'tiktok',
    keywords: ['تيك توك'],
    ok: c => `الخوارزمية تشهد على ${c}، وأنت كشفت الساعات الضائعة في المقاطع القصيرة!`,
    bad: (c, ch, co) =>
      `ليس تيك توك هذه المرة؛ ${c} يفضّل «${co}» — ربما ليحفظ ما تبقى من تركيزه.`,
  },
  {
    key: 'instagram',
    keywords: ['انستغرام'],
    ok: c => `خبرة عالية! تعرف أن ${c} يتفقد القصص والمنشورات قبل أن يشرب الماء.`,
    bad: (c, ch, co) =>
      `قلبك ذهب إلى إنستغرام، لكن ${c} اختار «${co}». راجع أرشيف المحادثات!`,
  },
  {
    key: 'whatsapp',
    keywords: ['واتساب'],
    ok: c => `إجابة منطقية وذكية؛ لو غاب واتساب يوماً لانقطعت أخبار ${c} عن الكوكب.`,
    bad: (c, ch, co) =>
      `رغم شهرة واتساب، ${c} فاجأ الجميع واختار «${co}»!`,
  },
  {
    key: 'youtube',
    keywords: ['يوتيوب'],
    ok: c => `تعرف أن ${c} يدخل ليشاهد فيديو مدته دقيقتان فيخرج بعد ثلاث ساعات!`,
    bad: (c, ch, co) =>
      `لا، لم يكن يوتيوب؛ ${c} مال إلى «${co}» هذه المرة.`,
  },
  {
    key: 'snapchat',
    keywords: ['سناب'],
    ok: c => `إصابة دقيقة! تعرف شغف ${c} باللقطات السريعة والحفاظ على السلسلة اليومية.`,
    bad: (c, ch, co) =>
      `تخمين طريف، لكن ${c} فضّل «${co}» بعيداً عن عدسات سناب شات.`,
  },
  {
    key: 'facebook',
    keywords: ['فيسبوك'],
    ok: c => `ذاكرة حديدية! تعرف أن ${c} ما زال يزور فيسبوك بدافع الحنين والفضول.`,
    bad: (c, ch, co) =>
      `أعدت ${c} إلى زمن المنشورات الطويلة، بينما اختياره الحقيقي هو «${co}»!`,
  },
  {
    key: 'music-apps',
    keywords: ['سبوتيفاي', 'انغامي', 'ابل ميوزك'],
    ok: c => `واضح أنك تعرف قائمة التشغيل التي يعيش معها ${c} في المواصلات!`,
    bad: (c, ch, co) =>
      `تخمين موسيقي جميل، لكن النغمة الصحيحة عند ${c} كانت «${co}»!`,
  },
  {
    key: 'shopping-apps',
    keywords: ['امازون', 'شي ان', 'نون'],
    ok: c => `تعرف تماماً أين يذهب راتب ${c} في منتصف الليل!`,
    bad: (c, ch, co) =>
      `ظننت أن الطرود تأتي من هنا، لكن صندوق ${c} يحمل خيار «${co}»!`,
  },
  {
    key: 'maps',
    keywords: ['خرائط جوجل'],
    ok: c => `معك حق! لولا خرائط جوجل لكان ${c} ما زال يبحث عن الشارع المجاور.`,
    bad: (c, ch, co) =>
      `اختيار عملي جداً، لكن بوصلة ${c} اتجهت نحو «${co}»!`,
  },
  {
    key: 'ghosting',
    keywords: ['اتجاهلها', 'اختفي فجاه', 'مقروءه', 'اليوم التالي'],
    ok: c => `صراحة مؤلمة لكنها دقيقة! تعرف فنون الاختفاء التي يتقنها ${c}.`,
    bad: (c, ch, co) =>
      `اتهمت ${c} بالبرود في الردود، مع أنه اختار «${co}»! قدّم له اعتذاراً ودياً.`,
  },
  {
    key: 'instant-reply',
    keywords: ['فورا', 'اوافق فورا'],
    ok: c => `سرعة البرق! تعرف أن ${c} يرد قبل أن تكمل كتابة الكلمة الثانية.`,
    bad: (c, ch, co) =>
      `أحسنت الظن بسرعة ${c}، لكن الحقيقة هي «${co}»! يبدو أن الشاي برد قبل الرد.`,
  },
  {
    key: 'voice-notes',
    keywords: ['رسائل صوتيه'],
    ok: c => `فعلاً! عندما يبدأ ${c} رسالة صوتية تشعر أنها حلقة بودكاست مجانية.`,
    bad: (c, ch, co) =>
      `ظننته من محبي التسجيلات الصوتية، لكن ${c} اختار «${co}».`,
  },
  {
    key: 'stickers',
    keywords: ['ملصق'],
    ok: c => `صحيح! مكتبة الملصقات عند ${c} تتحدث نيابةً عنه في كل المواقف.`,
    bad: (c, ch, co) =>
      `لا، لم يكتفِ بالملصقات؛ إجابة ${c} كانت «${co}»!`,
  },
  {
    key: 'calls',
    keywords: ['مكالمات'],
    ok: c => `تعرف أن ${c} يختصر عناء الكتابة باتصال مباشر دون سابق إنذار!`,
    bad: (c, ch, co) =>
      `مفاجأة! ${c} لم يختر المكالمات بل «${co}» — ربما احتراماً لهدوء السماعات.`,
  },
  {
    key: 'laugh-style',
    keywords: ['هههه', 'ضحكت'],
    ok: c => `تقرأ نبرة ضحكة ${c} من الشاشة وكأنك جالس بجانبه!`,
    bad: (c, ch, co) =>
      `هذا الأسلوب لم يطابق أسلوب ${c}؛ ضحكته المفضلة هنا هي «${co}»!`,
  },
  {
    key: 'wallah',
    keywords: ['والله'],
    ok: c => `سمعتها بصوته وأنت تقرأ السؤال، أليس كذلك؟ إجابة موفقة!`,
    bad: (c, ch, co) =>
      `ليست «${ch}» هذه المرة؛ لازمة ${c} كانت «${co}»!`,
  },
  {
    key: 'apologize',
    keywords: ['اعتذر'],
    ok: c => `تعرف دبلوماسية ${c} اللطيفة عندما يبحث عن مخرج أنيق من الخروج!`,
    bad: (c, ch, co) =>
      `حسبت أن ${c} سيعتذر كالعادة، لكنه فاجأك باختيار «${co}»!`,
  },
  {
    key: 'memes',
    keywords: ['ميمز'],
    ok: c => `الميمز لغة عالمية، وأنت و${c} تتحدثانها بطلاقة تامة!`,
    bad: (c, ch, co) =>
      `محاولة مرحة! لكن ذوق ${c} اتجه هنا إلى «${co}».`,
  },
  {
    key: 'coffee',
    keywords: ['قهوه'],
    ok: c => `بالضبط! القهوة ليست مشروباً عند ${c}، بل وقود لتشغيل النظام الصباحي.`,
    bad: (c, ch, co) =>
      `الكل يراهن على القهوة، لكن ${c} خالف التوقعات واختار «${co}»!`,
  },
  {
    key: 'tea',
    keywords: ['شاي'],
    ok: c => `مزاج رايق! تعرف أن كاسة الشاي عند ${c} تعدل مزاج يوم كامل.`,
    bad: (c, ch, co) =>
      `خسارة يا محبي الشاي؛ إجابة ${c} كانت «${co}»!`,
  },
  {
    key: 'water',
    keywords: ['ماء'],
    ok: c => `صديق صحي ومنضبط! تعرف أن ${c} لا يساوم على زجاجة الماء.`,
    bad: (c, ch, co) =>
      `الماء سر الحياة، لكن ${c} اختار «${co}»! ذكّره بشرب الماء اليوم.`,
  },
  {
    key: 'juice',
    keywords: ['عصير'],
    ok: c => `انتعاش خالص! تعرف اختيارات ${c} المنعشة والبعيدة عن التعقيد.`,
    bad: (c, ch, co) =>
      `ليس العصير؛ مزاج ${c} ذهب إلى «${co}»!`,
  },
  {
    key: 'pizza',
    keywords: ['بيتزا'],
    ok: c => `من يلومه؟ وأنت تعرف تماماً أن البيتزا تحسم أي نقاش عند ${c}!`,
    bad: (c, ch, co) =>
      `البيتزا لا تُرفض عادةً، لكن ${c} فاجأنا واختار «${co}»!`,
  },
  {
    key: 'burger',
    keywords: ['برغر'],
    ok: c => `اختيار شهي وصائب! تعرف نقطة ضعف ${c} أمام البرغر الساخن.`,
    bad: (c, ch, co) =>
      `ربما اشتهيت البرغر أنت الآن، لكن ${c} اختار «${co}»!`,
  },
  {
    key: 'pasta-rice',
    keywords: ['معكرونه', 'ارز ودجاج'],
    ok: c => `خبرة مطبخية دقيقة! تعرف الوجبة التي تُسعد قلب ${c} فوراً.`,
    bad: (c, ch, co) =>
      `الطبق الصحيح على طاولة ${c} هو «${co}» وليس «${ch}»!`,
  },
  {
    key: 'sweets',
    keywords: ['كنافه', 'شوكولاته', 'ايس كريم', 'كيك'],
    ok: c => `ذوق حلو مثلك! كشفت الحلوى التي لا يستطيع ${c} مقاومتها.`,
    bad: (c, ch, co) =>
      `السكر ارتفع من التخمين، لكن قلب ${c} معلق بـ«${co}»!`,
  },
  {
    key: 'dislike-food',
    keywords: ['باذنجان', 'سمك', 'فطر', 'بصل'],
    ok: c => `تستحق وسام الصداقة! تذكر جيداً ما يُبعد ${c} عن المائدة فوراً.`,
    bad: (c, ch, co) =>
      `انتبه إذا عزمت ${c} على العشاء! الصنف الذي لا يقترب منه هو «${co}».`,
  },
  {
    key: 'fifa-football',
    keywords: ['فيفا', 'كره القدم'],
    ok: c => `هدف في الزاوية التسعين! تعرف شغف ${c} بالمستطيل الأخضر.`,
    bad: (c, ch, co) =>
      `تسديدة قوية لكنها فوق العارضة! الإجابة الصحيحة لـ${c} هي «${co}».`,
  },
  {
    key: 'pubg-games',
    keywords: ['ببجي', 'كلاش', 'ماين كرافت'],
    ok: c => `نعم! أنت من الفريق الذي يعرف مغامرات ${c} وسهراته في هذه اللعبة.`,
    bad: (c, ch, co) =>
      `اختيار بطولي، لكن ${c} يقضي وقته في «${co}»!`,
  },
  {
    key: 'chess',
    keywords: ['شطرنج'],
    ok: c => `كش ملك! تعرف أن ${c} يحب التخطيط الهادئ والفوز بعشر خطوات مسبقة.`,
    bad: (c, ch, co) =>
      `نقلة ذكية، لكن رقعة ${c} كانت تميل إلى «${co}»!`,
  },
  {
    key: 'horror',
    keywords: ['رعب'],
    ok: c => `شجاعة عجيبة! تعرف أن ${c} يستمتع بالأدرينالين ثم ينام والضوء مفتوح.`,
    bad: (c, ch, co) =>
      `تركت ${c} في بيت مسكون بينما اختياره الحقيقي هو «${co}»!`,
  },
  {
    key: 'comedy',
    keywords: ['كوميدي', 'كوميديا'],
    ok: c => `طبعاً! ${c} يبحث عن الضحك أولاً، وأنت تعرف ذوقه المرح.`,
    bad: (c, ch, co) =>
      `رغم حبنا للضحك، ${c} فضّل «${co}» هذه المرة!`,
  },
  {
    key: 'action',
    keywords: ['اكشن'],
    ok: c => `انفجارات ومطاردات وإجابة صحيحة! تعرف حماس ${c} للأكشن.`,
    bad: (c, ch, co) =>
      `هدّئ السرعة قليلاً؛ اختيار ${c} كان «${co}» وليس الأكشن!`,
  },
  {
    key: 'romance-scifi',
    keywords: ['رومانسي', 'خيال علمي'],
    ok: c => `لمسة دقيقة! تعرف الجانب الخيالي في اختيارات ${c}.`,
    bad: (c, ch, co) =>
      `تأليف درامي جميل، لكن ذوق ${c} استقر عند «${co}»!`,
  },
  {
    key: 'cartoons',
    keywords: ['سبونج بوب', 'توم وجيري', 'ناروتو', 'رسوم متحركه'],
    ok: c => `الطفل الداخلي عند ${c} يصفّق لك بحرارة على هذه المعرفة!`,
    bad: (c, ch, co) =>
      `أخطأت في نوستالجيا ${c}؛ بطله المفضل هنا هو «${co}»!`,
  },
  {
    key: 'cooking',
    keywords: ['الطبخ'],
    ok: c => `شيف محترف أم ذوّاق ماهر؟ المهم أنك تعرف حب ${c} للمطبخ!`,
    bad: (c, ch, co) =>
      `وضعت ${c} في المطبخ وهو يفضّل «${co}»! لا تنتظر منه وجبة اليوم.`,
  },
  {
    key: 'reading',
    keywords: ['القراءه'],
    ok: c => `مثقف ويعرف مثقفاً! تدرك أن الكتاب خير جليس لـ${c}.`,
    bad: (c, ch, co) =>
      `تقدير راقٍ لـ${c}، لكن الصحيح كان «${co}»!`,
  },
  {
    key: 'sports',
    keywords: ['الرياضه'],
    ok: c => `نشاط وحيوية! تعرف أن ${c} يحب الحركة والانطلاق.`,
    bad: (c, ch, co) =>
      `منحت ${c} لياقة إضافية من عندك، بينما إجابته كانت «${co}»!`,
  },
  {
    key: 'drawing',
    keywords: ['الرسم'],
    ok: c => `نظرة فنية ثاقبة! تعرف أن في داخل ${c} فناناً حقيقياً.`,
    bad: (c, ch, co) =>
      `لوحة تخمينية جميلة، لكن ريشة ${c} اختارت «${co}»!`,
  },
  {
    key: 'winter',
    keywords: ['الشتاء'],
    ok: c => `أهل البطانيات والمطر والمشروبات الدافئة! تعرف قلب ${c} الشتوي.`,
    bad: (c, ch, co) =>
      `ظننته يحب البرد، لكن ${c} من أنصار «${co}»!`,
  },
  {
    key: 'summer',
    keywords: ['الصيف'],
    ok: c => `الشمس والبحر والإجازة! تعرف أن ${c} ينتعش في الأجواء الصيفية.`,
    bad: (c, ch, co) =>
      `أرسلت ${c} إلى الشاطئ وهو يفضّل «${co}»!`,
  },
  {
    key: 'spring-autumn',
    keywords: ['الربيع', 'الخريف'],
    ok: c => `ذوق متوازن وهادئ! تعرف أن ${c} يعشق الفصول المعتدلة.`,
    bad: (c, ch, co) =>
      `نسيم لطيف لكن في الاتجاه الخطأ؛ فصل ${c} المفضل هو «${co}»!`,
  },
  {
    key: 'cats',
    keywords: ['القطط'],
    ok: c => `بالطبع! لا أحد يقاوم القطط أمام ${c}، وأنت شاهد على ذلك.`,
    bad: (c, ch, co) =>
      `حتى مع لطافة القطط، ${c} اختار «${co}» هذه المرة!`,
  },
  {
    key: 'animals-other',
    keywords: ['الكلاب', 'الخيول', 'الطيور'],
    ok: c => `إصابة رائعة! تعرف تماماً الحيوان الذي يسرق ابتسامة ${c}.`,
    bad: (c, ch, co) =>
      `اختيار لطيف، لكن قلب ${c} يميل أكثر إلى «${co}»!`,
  },
  {
    key: 'travel',
    keywords: ['اليابان', 'تركيا', 'ايطاليا', 'ماليزيا'],
    ok: c => `احجز تذكرتين فوراً! تعرف وجهة أحلام ${c} وكأنك تحضّر الحقائب معه.`,
    bad: (c, ch, co) =>
      `أخذت ${c} في رحلة إلى «${ch}»، بينما تذكرته محجوزة نحو «${co}»!`,
  },
  {
    key: 'pet-peeves',
    keywords: ['التاخر', 'الكذب', 'الضجيج', 'الزحام'],
    ok: c => `درس مجاني في البقاء آمناً: تعرف ما يرفع ضغط ${c} في ثانية!`,
    bad: (c, ch, co) =>
      `معلومة مهمة للمستقبل: أكثر ما يزعج ${c} فعلاً هو «${co}»!`,
  },
  {
    key: 'heavy-screen',
    keywords: ['اكثر من 8'],
    ok: c => `كشفت الحقيقة الرقمية! تعرف أن شاشة ${c} لا تكاد تنطفئ.`,
    bad: (c, ch, co) =>
      `اتهمت ${c} بإدمان الشاشة مع أن الواقع هنا هو «${co}»!`,
  },
  {
    key: 'light-screen',
    keywords: ['اقل من 3'],
    ok: c => `ثقة كبيرة بانضباط ${c}، وقد أصبت الهدف بالفعل!`,
    bad: (c, ch, co) =>
      `تفاؤل جميل بخصوص وقت الشاشة، لكن إجابة ${c} كانت «${co}»!`,
  },
  {
    key: 'none-option',
    keywords: ['لا انشر', 'لا اتابع', 'لا العب'],
    ok: c => `تقرأ هدوء ${c} بامتياز! تعرف أنه يكتفي بالمشاهدة من بعيد.`,
    bad: (c, ch, co) =>
      `توقعت أن ${c} ينسحب بهدوء، لكنه اختار «${co}» هذه المرة!`,
  },
];

const TIMEOUT_POOL = (creator: string, correct: string): PoolEntry[] => [
  {
    key: 'to-1',
    text: `تجمّدت في التفكير فسرقت الثواني النقطة! الإجابة كانت «${correct}».`,
  },
  {
    key: 'to-2',
    text: `يبدو أن السؤال أوقعك في حيرة عميقة عن ${creator}؛ الصحيح هو «${correct}».`,
  },
  {
    key: 'to-3',
    text: `المؤقت لا يرحم! لو أسرعت بنصف ثانية لاخترت «${correct}»، أليس كذلك؟`,
  },
  {
    key: 'to-4',
    text: `انتهى الوقت وأنت تراجع ذكرياتك مع ${creator}! الإجابة الصحيحة: «${correct}».`,
  },
  {
    key: 'to-5',
    text: `صفارة النهاية سبقت إصبعك! تذكّر لمرة قادمة أن الجواب هو «${correct}».`,
  },
  {
    key: 'to-6',
    text: `هل انقطع الإلهام أم كنت تنتظر مساعدة من صديق؟ كان الجواب «${correct}».`,
  },
];

const CATEGORY_OK_POOLS: Record<Category, (creator: string, chosen: string) => PoolEntry[]> = {
  apps: (c, ch) => [
    { key: 'cat-apps-ok-1', text: `أنت تعرف خريطة هاتف ${c} وتطبيقاته أفضل من البطارية نفسها!` },
    { key: 'cat-apps-ok-2', text: `إصابة دقيقة في عالم الشاشات! واضح أنك تراقب نشاط ${c} عن قرب.` },
    { key: 'cat-apps-ok-3', text: `اختيار «${ch}» كان في مكانه تماماً؛ خبرتك الرقمية مع ${c} ممتازة!` },
    { key: 'cat-apps-ok-4', text: `تقرأ عادات ${c} التقنية وكأنك تشاركه الإشعارات لحظة بلحظة!` },
  ],
  chat: (c, ch) => [
    { key: 'cat-chat-ok-1', text: `من كثرة رسائلكما معاً، حفظت أسلوب ${c} في المحادثات عن ظهر قلب!` },
    { key: 'cat-chat-ok-2', text: `واضح أن مجموعتكما مليئة بالضحك؛ اختيار «${ch}» فضح معرفتك العميقة بـ${c}!` },
    { key: 'cat-chat-ok-3', text: `حتى نبرة الرسائل خلف الشاشة لا تخفى عليك عندما يتعلق الأمر بـ${c}.` },
    { key: 'cat-chat-ok-4', text: `أنت الشخص الذي يعرف بالضبط ماذا يقصده ${c} قبل أن يرسل الرسالة الثانية!` },
  ],
  games: (c, ch) => [
    { key: 'cat-games-ok-1', text: `نقطة ذهبية! تعرف كيف يقضي ${c} وقت المتعة والحماس باختيار «${ch}».` },
    { key: 'cat-games-ok-2', text: `ذوق ترفيهي متطابق! تعرف تماماً ما يشدّ انتباه ${c} في أوقات الفراغ.` },
    { key: 'cat-games-ok-3', text: `فوز مستحق! خبرتك بهوايات ${c} تؤهلك لتنظيم سهرته القادمة.` },
    { key: 'cat-games-ok-4', text: `قراءة ممتازة لمزاج ${c}؛ لا يمكن خداعك في أسئلة اللعب والهوايات!` },
  ],
  memories: (c, ch) => [
    { key: 'cat-mem-ok-1', text: `الذكريات لا تكذب! هذه النقطة تثبت أن مواقفك مع ${c} محفورة في الذاكرة.` },
    { key: 'cat-mem-ok-2', text: `صداقة حقيقية! تذكّرت «${ch}» مع ${c} كما لو أن الموقف حدث بالأمس.` },
    { key: 'cat-mem-ok-3', text: `هذا من النوع الذي لا يعرفه إلا من عاش التفاصيل الخاصة مع ${c}!` },
    { key: 'cat-mem-ok-4', text: `أحسنت! التفاصيل الصغيرة بينك وبين ${c} ما زالت حية وواضحة تماماً.` },
  ],
  prefs: (c, ch) => [
    { key: 'cat-prefs-ok-1', text: `ذوقك في معرفة ذوق ${c} يساوي عشرة من عشرة! اختيار «${ch}» كان صائباً.` },
    { key: 'cat-prefs-ok-2', text: `لو طلب منك أحد شراء هدية مفاجئة لـ${c}، ستصيب الهدف من أول مرة!` },
    { key: 'cat-prefs-ok-3', text: `معرفة راقية بتفضيلات ${c} الشخصية؛ لم تتردد لحظة في الجواب الصحيح.` },
    { key: 'cat-prefs-ok-4', text: `إجابة أنيقة! تعرف تماماً ما يروق لـ${c} وما يضعه في مقدمة اختياراته.` },
  ],
};

const CATEGORY_BAD_POOLS: Record<
  Category,
  (creator: string, chosen: string, correct: string) => PoolEntry[]
> = {
  apps: (c, ch, co) => [
    { key: 'cat-apps-bad-1', text: `تخمين تقني طريف، لكن هاتف ${c} يخبرنا أن الجواب كان «${co}»!` },
    { key: 'cat-apps-bad-2', text: `اخترت «${ch}»، بينما كان ${c} يقضي وقته في «${co}» دون أن يخبرك!` },
    { key: 'cat-apps-bad-3', text: `يبدو أن ${c} بدّل عاداته الرقمية مؤخراً نحو «${co}» دون إنذار.` },
    { key: 'cat-apps-bad-4', text: `محاولة جيدة في خريطة التطبيقات، لكن الكنز كان عند «${co}»!` },
  ],
  chat: (c, ch, co) => [
    { key: 'cat-chat-bad-1', text: `تحتاجان إلى جلسة دردشة أطول! إجابة ${c} في المحادثات كانت «${co}».` },
    { key: 'cat-chat-bad-2', text: `توقعت «${ch}»، لكن رسالة ${c} المفاجئة كانت تحمل «${co}»!` },
    { key: 'cat-chat-bad-3', text: `خالف ${c} توقعاتك اللغوية هنا واختار «${co}» — خدعة ظريفة!` },
    { key: 'cat-chat-bad-4', text: `سوء فهم بسيط في الشات! الصحيح عند ${c} هو «${co}».` },
  ],
  games: (c, ch, co) => [
    { key: 'cat-games-bad-1', text: `انتهت الجولة لغير صالحك هذه المرة؛ ${c} يفضّل «${co}» على «${ch}»!` },
    { key: 'cat-games-bad-2', text: `سجّل ${c} مراوغة جميلة هنا؛ الإجابة الصحيحة هي «${co}».` },
    { key: 'cat-games-bad-3', text: `لم تصب الهدف في هذه المرحلة، فمفتاح الفوز كان «${co}»!` },
    { key: 'cat-games-bad-4', text: `تحتاج لإعادة مشاهدة اهتمامات ${c}؛ اختار هنا «${co}»!` },
  ],
  memories: (c, ch, co) => [
    { key: 'cat-mem-bad-1', text: `هل خانتك الذاكرة أم غيّر ${c} القصة قليلاً؟ الصحيح كان «${co}»!` },
    { key: 'cat-mem-bad-2', text: `اختيار «${ch}» لطيف، لكن الذكرى التي قصدها ${c} هي «${co}»!` },
    { key: 'cat-mem-bad-3', text: `يبدو أنكما بحاجة إلى لقاء جديد لتنشيط الذاكرة؛ الجواب هو «${co}».` },
    { key: 'cat-mem-bad-4', text: `نقطة فلتت من الأرشيف المشترك! تذكّر أن المقصود كان «${co}».` },
  ],
  prefs: (c, ch, co) => [
    { key: 'cat-prefs-bad-1', text: `مفاجأة في الذوق الشخصي! ${c} يفضّل «${co}» وليس «${ch}».` },
    { key: 'cat-prefs-bad-2', text: `الناس أذواق، وذوق ${c} ذهب هذه المرة إلى «${co}»!` },
    { key: 'cat-prefs-bad-3', text: `دوّن هذه المعلومة في مفكرتك عن ${c}: الجواب الصحيح هو «${co}»!` },
    { key: 'cat-prefs-bad-4', text: `تخمين قريب من المنطق، لكنه بعيد عن مزاج ${c} الذي اختار «${co}»!` },
  ],
};

const GENERAL_OK_POOL = (c: string): PoolEntry[] => [
  { key: 'gen-ok-1', text: `قراءة موفقة للغاية لعقل ${c}! استمر بهذا الإيقاع المتألق.` },
  { key: 'gen-ok-2', text: `إجابة في الصميم؛ يبدو أنك تملك نسخة احتياطية من أفكار ${c}!` },
  { key: 'gen-ok-3', text: `دقة لافتة! تتعامل مع أسئلة ${c} كأنك كتبتها بنفسك.` },
];

const GENERAL_BAD_POOL = (c: string, co: string): PoolEntry[] => [
  { key: 'gen-bad-1', text: `حصل خير! حتى أقرب الأصدقاء يتعثرون أحياناً؛ إجابة ${c} كانت «${co}».` },
  { key: 'gen-bad-2', text: `سؤال مخادع من ${c}! الصحيح كان «${co}»، وعوّضها في السؤال القادم.` },
  { key: 'gen-bad-3', text: `معلومة جديدة أضيفت إلى رصيدك عن ${c}: الجواب الصحيح هو «${co}».` },
];

function findAnswerRule(
  chosenNorm: string,
  correctNorm: string,
  isCorrect: boolean,
  used?: Set<string>
): { rule: AnswerRule; variant: 'ok' | 'bad' } | null {
  for (const rule of ANSWER_RULES) {
    const key = `ans-${rule.key}-${isCorrect ? 'ok' : 'bad'}`;
    if (used?.has(key)) continue;
    if (rule.keywords.some(kw => chosenNorm.includes(kw))) {
      return { rule, variant: isCorrect ? 'ok' : 'bad' };
    }
  }
  if (!isCorrect && correctNorm) {
    for (const rule of ANSWER_RULES) {
      const key = `ans-${rule.key}-bad`;
      if (used?.has(key)) continue;
      if (rule.keywords.some(kw => correctNorm.includes(kw))) {
        return { rule, variant: 'bad' };
      }
    }
  }
  return null;
}

export function getAnswerComment(ctx: AnswerCommentContext): AnswerComment {
  const {
    question,
    choice,
    correctIndex,
    creatorName,
    questionIndex,
    streak,
    prevStreak,
    wrongStreak,
    prevWrongStreak,
    timeLeft,
    timerTotal,
    used,
  } = ctx;

  const rawCorrect = question.options[correctIndex] ?? '';
  const rawChosen =
    choice >= 0 && choice < question.options.length ? question.options[choice] : '';
  const isTimeout = choice < 0;
  const isCorrect = !isTimeout && choice === correctIndex;

  const creator = bidi(creatorName);
  const chosenText = bidi(rawChosen);
  const correctText = bidi(rawCorrect);

  let headline: string;
  if (isTimeout) {
    headline = TIMEOUT_HEADLINES[questionIndex % TIMEOUT_HEADLINES.length];
  } else if (isCorrect) {
    if (streak >= 5) {
      headline = `لا يُقهر! سلسلة ×${streak} · +10`;
    } else if (streak >= 3) {
      headline = `سلسلة رائعة! ×${streak} · +10`;
    } else if (streak === 2) {
      headline = 'ثنائية مميزة! +10';
    } else {
      headline = OK_HEADLINES[questionIndex % OK_HEADLINES.length];
    }
  } else {
    headline = BAD_HEADLINES[questionIndex % BAD_HEADLINES.length];
  }

  // 1. Timeout branch
  if (isTimeout) {
    const picked = pickUnused(TIMEOUT_POOL(creator, correctText), questionIndex, used);
    return { headline, note: picked.text, key: picked.key };
  }

  // 2. High-drama momentum overrides
  if (!isCorrect && prevStreak >= 3) {
    const key = `broken-streak-${prevStreak >= 5 ? 'big' : 'mid'}`;
    if (!used?.has(key)) {
      used?.add(key);
      return {
        headline,
        key,
        note: `آه! انكسرت سلسلة من ${prevStreak} إجابات متتالية على يد «${correctText}» — لا تحزن، العودة ممكنة!`,
      };
    }
  }

  if (isCorrect && (streak === 5 || streak === 7 || streak === 10)) {
    const key = `milestone-${streak}`;
    if (!used?.has(key)) {
      used?.add(key);
      const note =
        streak === 10
          ? `عشرة على عشرة بلا أي خطأ! هل أنت متأكد أنك لست ${creator} متخفياً؟`
          : streak === 7
          ? `سبع إجابات متتالية بلا رحمة! يبدو أنك تعرف أسرار ${creator} كلها.`
          : `خمس إجابات صحيحة على التوالي! أنت تقرأ أفكار ${creator} ككتاب مفتوح.`;
      return { headline, note, key };
    }
  }

  // 3. Answer-specific reaction table
  const chosenNorm = norm(rawChosen);
  const correctNorm = norm(rawCorrect);
  const matched = findAnswerRule(chosenNorm, correctNorm, isCorrect, used);
  if (matched) {
    const key = `ans-${matched.rule.key}-${matched.variant}`;
    used?.add(key);
    const note =
      matched.variant === 'ok'
        ? matched.rule.ok(creator, chosenText, correctText)
        : matched.rule.bad(creator, chosenText, correctText);
    return { headline, note, key };
  }

  // 4. Secondary momentum & speed moments
  if (isCorrect && prevWrongStreak >= 2 && !used?.has('comeback')) {
    used?.add('comeback');
    return {
      headline,
      key: 'comeback',
      note: `عودة بطولية بعد عثرتين متتاليتين! أخيراً التقطت موجة ${creator} الصحيحة.`,
    };
  }

  if (!isCorrect && wrongStreak >= 3 && !used?.has('cold-streak')) {
    used?.add('cold-streak');
    return {
      headline,
      key: 'cold-streak',
      note: `${wrongStreak} محاولات جانبت الصواب على التوالي... هل أنت متأكد أنك اخترت تحدي ${creator} الصحيح؟ الإجابة هي «${correctText}».`,
    };
  }

  if (timerTotal && timerTotal > 0 && timeLeft !== undefined && timeLeft <= 2) {
    const key = isCorrect ? 'buzzer-ok' : 'buzzer-bad';
    if (!used?.has(key)) {
      used?.add(key);
      return {
        headline,
        key,
        note: isCorrect
          ? `إنقاذ أسطوري في الرمق الأخير! لحقت بالنقطة قبل أن يُغلق الجرس.`
          : `ضغط الثانية الأخيرة أربكك قليلاً! الإجابة الصحيحة كانت «${correctText}».`,
      };
    }
  }

  if (
    isCorrect &&
    timerTotal !== undefined &&
    timerTotal >= 15 &&
    timeLeft !== undefined &&
    timerTotal - timeLeft <= 2 &&
    !used?.has('lightning-fast')
  ) {
    used?.add('lightning-fast');
    return {
      headline,
      key: 'lightning-fast',
      note: `سرعة قياسية! أجبت قبل أن يرمش المؤقت — ثقة كاملة بمعرفتك بـ${creator}.`,
    };
  }

  if (isCorrect && streak >= 3 && !used?.has('hot-streak')) {
    used?.add('hot-streak');
    return {
      headline,
      key: 'hot-streak',
      note: `نار مشتعلة! ${streak} إجابات متتالية في الصميم، وأنت تحرج بقية المتسابقين.`,
    };
  }

  // 5. Category-specific pools + general safety pool
  const catPool = isCorrect
    ? CATEGORY_OK_POOLS[question.category](creator, chosenText)
    : CATEGORY_BAD_POOLS[question.category](creator, chosenText, correctText);

  for (let offset = 0; offset < catPool.length; offset++) {
    const item = catPool[(questionIndex + offset) % catPool.length];
    if (!used?.has(item.key)) {
      used?.add(item.key);
      return { headline, note: item.text, key: item.key };
    }
  }

  const safetyPool = isCorrect ? GENERAL_OK_POOL(creator) : GENERAL_BAD_POOL(creator, correctText);
  const picked = pickUnused(safetyPool, questionIndex, used);
  return { headline, note: picked.text, key: picked.key };
}

export function getFinalVerdict(ctx: FinalVerdictContext): string {
  const { score, creatorName, bestStreak, timeouts, fastAnswers } = ctx;
  const creator = bidi(creatorName);

  if (score === 100) {
    if (fastAnswers >= 5) {
      return `علامة كاملة وبسرعة البرق! أنت لا تعرف ${creator} فحسب، بل تكاد تقرأ أفكاره قبل أن يفكر بها.`;
    }
    return `10 من 10 بلا خدش واحد! مبروك لقب الصديق الأسطوري لـ${creator} عن جدارة واستحقاق.`;
  }

  if (score === 90) {
    return `تفصلك خطوة واحدة عن الكمال! تعرف أدق تفاصيل ${creator}، وما فاتك إلا سر صغير واحد.`;
  }

  if (score === 80) {
    if (bestStreak >= 5) {
      return `نتيجة قوية جداً وسلسلة ×${bestStreak} رائعة! مكانك محجوز في الصف الأول من أصدقاء ${creator}.`;
    }
    return `أداء باهر! 8 من 10 تعني أنك شريك حقيقي في أسرار وذكريات ${creator}.`;
  }

  if (score === 70) {
    return `نتيجة جميلة تضعك في الدائرة القريبة لـ${creator} — جلسة قهوة واحدة إضافية وتصل إلى القمة!`;
  }

  if (score === 60) {
    return `نصف الطريق وأكثر بقليل! تعرف أساسيات ${creator} جيداً، لكن ما زال هناك تفاصيل ظريفة لتكتشفها.`;
  }

  if (score === 50) {
    if (timeouts >= 3) {
      return `نصف الإجابات أصابت الهدف رغم سباق المؤقت الذي خطف منك ${timeouts} أسئلة! النتيجة مشرفة تماماً.`;
    }
    return `تعادل عادل 5 من 10! تعرف الوجه العام لـ${creator}، لكن أسراره ما زالت في الخزنة.`;
  }

  if (score >= 30) {
    if (timeouts >= 3) {
      return `انتهى الوقت ${timeouts} مرات وأنت تفكر! خذ نفساً عميقاً واطلب من ${creator} جولة دردشة لتعويض الفارق.`;
    }
    return `تعرف ${creator} من بعيد وتحتاجان إلى سهرة طويلة لتحديث المعلومات!`;
  }

  if (score >= 10) {
    if (timeouts >= 3) {
      return `المؤقت هزمك في ${timeouts} جولات هذه المرة! يبدو أنك تحتاج لإعادة المحاولة بسرعة أكبر.`;
    }
    return `يبدو أن الصداقة ما زالت في مرحلة التمهيد! شارك ${creator} النتيجة لتضحكا معاً وتبدأا التعارف من جديد.`;
  }

  return `صفر في المئة إنجاز نادر بحد ذاته! أخطأت في كل الأسئلة وكأنك تلتقي ${creator} للمرة الأولى اليوم.`;
}
