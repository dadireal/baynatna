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
  'خلص الوقت!',
  'رن الجرس يا صاحبي!',
  'سبقتك الثواني!',
] as const;

const OK_HEADLINES = [
  'صح عليك! +10',
  'بالضبط! +10',
  'كفو والله! +10',
  'جبتها في الصميم! +10',
] as const;

const BAD_HEADLINES = [
  'غلط هالمرة!',
  'طلعت غير كذا!',
  'قريب شوي، بس لا!',
  'مقلب لطيف!',
] as const;

const ANSWER_RULES: AnswerRule[] = [
  {
    key: 'sleep',
    keywords: ['النوم', 'انام'],
    ok: c => `صح! سرير ${c} هو الوجهة السياحية الأولى طول السنة أصلاً!`,
    bad: (c, ch, co) =>
      `حسبت ${c} نايم، بس طلع اختياره «${co}»! لا تظلمه يا صاحبي.`,
  },
  {
    key: 'night-owl',
    keywords: ['نص الليل', 'ليلي'],
    ok: c => `عالم فاهم! تعرف إن يوم ${c} الحقيقي يبدأ لما العالم كله ينام!`,
    bad: (c, ch, co) =>
      `تهمت ${c} بالسهر بس جوابه طلع «${co}»... بس بيننا، التهمة لسه قريبة!`,
  },
  {
    key: 'morning-person',
    keywords: ['صباحي', 'الصبح'],
    ok: c => `معجزة نادرة! تعرف إن ${c} من الناس اللي يصحون بدري ومصحصحين.`,
    bad: (c, ch, co) =>
      `توقعت ${c} منظم ويصحى بدري، بس فاجأك بـ«${co}»!`,
  },
  {
    key: 'tiktok',
    keywords: ['تيك توك'],
    ok: c => `الخوارزمية تشهد على ${c}، وأنت كاشف الساعات اللي تضيع في المقاطع القصيرة!`,
    bad: (c, ch, co) =>
      `مش تيك توك هالمرة؛ ${c} يفضّل «${co}» — يمكن عشان يحفظ شوي من تركيزه.`,
  },
  {
    key: 'instagram',
    keywords: ['انستغرام'],
    ok: c => `خبرة والله! تعرف إن ${c} يشيك الستوري والمنشورات قبل ما يشرب موية.`,
    bad: (c, ch, co) =>
      `قلبك راح لإنستغرام، بس ${c} اختار «${co}». راجع معلوماتك شوي!`,
  },
  {
    key: 'whatsapp',
    keywords: ['واتساب'],
    ok: c => `منطقي جداً! لو اختفى واتساب يوم، انقطعت أخبار ${c} عن الكوكب كله.`,
    bad: (c, ch, co) =>
      `مع إنه واتساب معروف، بس ${c} فاجأنا واختار «${co}»!`,
  },
  {
    key: 'youtube',
    keywords: ['يوتيوب'],
    ok: c => `تعرف إن ${c} يدخل يشوف فيديو دقيقتين ويطلع بعد ثلاث ساعات!`,
    bad: (c, ch, co) =>
      `لا، مش يوتيوب؛ ${c} راح على «${co}» هالمرة.`,
  },
  {
    key: 'snapchat',
    keywords: ['سناب'],
    ok: c => `جبتها صح! تعرف حماس ${c} للسنابات والستريك اليومي.`,
    bad: (c, ch, co) =>
      `تخمين حلو، بس ${c} فضّل «${co}» بعيد عن سناب شات.`,
  },
  {
    key: 'facebook',
    keywords: ['فيسبوك'],
    ok: c => `ذاكرة قوية! تعرف إن ${c} لسه يطل على فيسبوك من باب الفضول والحنين.`,
    bad: (c, ch, co) =>
      `رجّعت ${c} لأيام البوستات الطويلة، بس اختياره الحقيقي هو «${co}»!`,
  },
  {
    key: 'music-apps',
    keywords: ['سبوتيفاي', 'انغامي', 'ابل ميوزك'],
    ok: c => `واضح إنك حافظ البلايليست اللي يعيش عليها ${c} في المشاوير!`,
    bad: (c, ch, co) =>
      `تخمين رايق، بس ${c} يسمع في «${co}»!`,
  },
  {
    key: 'shopping-apps',
    keywords: ['امازون', 'شي ان', 'نون'],
    ok: c => `تعرف بالضبط وين يروح راتب ${c} في نص الليل!`,
    bad: (c, ch, co) =>
      `حسبت الطرود تجي من هنا، بس كرتون ${c} طلع من «${co}»!`,
  },
  {
    key: 'maps',
    keywords: ['خرائط جوجل'],
    ok: c => `صح عليك! لولا خرائط جوجل كان ${c} للحين يلف في نفس الشارع.`,
    bad: (c, ch, co) =>
      `اختيار عملي، بس بوصلة ${c} راحت عند «${co}»!`,
  },
  {
    key: 'ghosting',
    keywords: ['اسحب عليها', 'اطنشها', 'اختفي فجاه', 'التطنيش'],
    ok: c => `صراحة توجع بس صح! تعرف حركات الاختفاء اللي يتقنها ${c}.`,
    bad: (c, ch, co) =>
      `ظلمت ${c} وقلت يطنش، وهو أصلاً اختار «${co}»! يبغالك تعتذر له.`,
  },
  {
    key: 'instant-reply',
    keywords: ['علي طول', 'فورا'],
    ok: c => `سرعة البرق! تعرف إن ${c} يرد قبل ما تخلص كتابة الكلمة الثانية.`,
    bad: (c, ch, co) =>
      `أحسنت الظن بسرعة ${c}، بس الحقيقة طلعت «${co}»!`,
  },
  {
    key: 'voice-notes',
    keywords: ['فويس نوت', 'رسائل صوتيه'],
    ok: c => `من جد! لما ${c} يبدأ فويس نوت تحس إنها حلقة بودكاست مجانية.`,
    bad: (c, ch, co) =>
      `حسبته راعي فويس نوتات، بس ${c} اختار «${co}».`,
  },
  {
    key: 'stickers',
    keywords: ['ملصق'],
    ok: c => `صح! مكتبة الملصقات عند ${c} تتكلم بداله في كل سالفة.`,
    bad: (c, ch, co) =>
      `لا، ما اكتفى بالملصقات؛ جواب ${c} كان «${co}»!`,
  },
  {
    key: 'calls',
    keywords: ['مكالمات'],
    ok: c => `تعرف وضع ${c} مع المكالمات تماماً، جبتها!`,
    bad: (c, ch, co) =>
      `مفاجأة! ${c} ما اختار المكالمات، اختار «${co}»!`,
  },
  {
    key: 'laugh-style',
    keywords: ['هههه', 'متت'],
    ok: c => `تسمع نبرة ضحكة ${c} من الشاشة كأنه جالس جنبك!`,
    bad: (c, ch, co) =>
      `هالضحكة مش ضحكة ${c}؛ أسلوبه هنا هو «${co}»!`,
  },
  {
    key: 'wallah',
    keywords: ['والله'],
    ok: c => `سمعتها بصوته وأنت تقرأ السؤال، صح؟ جبتها!`,
    bad: (c, ch, co) =>
      `مش «${ch}» هالمرة؛ لازمة ${c} طلعت «${co}»!`,
  },
  {
    key: 'apologize',
    keywords: ['اعتذر'],
    ok: c => `تعرف أسلوب ${c} اللطيف لما يبغى يعتذر بأدب من الطلعة!`,
    bad: (c, ch, co) =>
      `حسبت ${c} بيعتذر كالعادة، بس فاجأك بـ«${co}»!`,
  },
  {
    key: 'memes',
    keywords: ['ميمز'],
    ok: c => `الميمز لغة عالمية، وأنت و${c} تتكلمونها بطلاقة!`,
    bad: (c, ch, co) =>
      `محاولة حلوة! بس جو ${c} راح هنا عند «${co}».`,
  },
  {
    key: 'coffee',
    keywords: ['قهوه'],
    ok: c => `بالضبط! القهوة عند ${c} مش مشروب، هذي بنزين عشان يشتغل المخ.`,
    bad: (c, ch, co) =>
      `الكل يراهن على القهوة، بس ${c} قلب التوقعات واختار «${co}»!`,
  },
  {
    key: 'tea',
    keywords: ['شاي'],
    ok: c => `مزاج رايق! تعرف إن كاسة الشاي عند ${c} تعدل مزاج اليوم كله.`,
    bad: (c, ch, co) =>
      `خسارة يا عشاق الشاي؛ جواب ${c} كان «${co}»!`,
  },
  {
    key: 'water',
    keywords: ['ماء'],
    ok: c => `صاحب صحي ومنضبط! تعرف إن ${c} ما يستغني عن الموية.`,
    bad: (c, ch, co) =>
      `الموية حلوة، بس ${c} اختار «${co}»! ذكّره يشرب موية اليوم.`,
  },
  {
    key: 'juice',
    keywords: ['عصير'],
    ok: c => `انتعاش! تعرف اختيارات ${c} الرايقة والبعيدة عن التعقيد.`,
    bad: (c, ch, co) =>
      `مش العصير؛ مزاج ${c} راح لـ«${co}»!`,
  },
  {
    key: 'pizza',
    keywords: ['بيتزا'],
    ok: c => `مين يقدر يرفضها؟ وأنت تعرف إن البيتزا تحسم أي نقاش عند ${c}!`,
    bad: (c, ch, co) =>
      `البيتزا ما تنرفض عادةً، بس ${c} فاجأنا واختار «${co}»!`,
  },
  {
    key: 'burger',
    keywords: ['برغر'],
    ok: c => `اختيار لذيذ وصح! تعرف نقطة ضعف ${c} قدام البرغر.`,
    bad: (c, ch, co) =>
      `شكلك أنت اللي اشتهيت البرغر الحين، بس ${c} اختار «${co}»!`,
  },
  {
    key: 'pasta-rice',
    keywords: ['مكرونه', 'شاورما'],
    ok: c => `خبرة في ذوق الأكل! تعرف الأكلة اللي تفرح قلب ${c} على طول.`,
    bad: (c, ch, co) =>
      `الأكلة الصح عند ${c} هي «${co}» مش «${ch}»!`,
  },
  {
    key: 'sweets',
    keywords: ['كنافه', 'شوكولاته', 'ايس كريم', 'كيك'],
    ok: c => `ذوقك حلو! كشفت الحلى اللي مستحيل ${c} يقاومه.`,
    bad: (c, ch, co) =>
      `التخمين حلو، بس قلب ${c} متعلق بـ«${co}»!`,
  },
  {
    key: 'dislike-food',
    keywords: ['باذنجان', 'سمك', 'فطر', 'بصل'],
    ok: c => `تستاهل وسام الصداقة! حافظ كويس ايش اللي يبعد ${c} عن السفرة على طول.`,
    bad: (c, ch, co) =>
      `انتبه لو عزمت ${c} على العشاء! الشي اللي مستحيل ياكله هو «${co}».`,
  },
  {
    key: 'fifa-football',
    keywords: ['فيفا', 'كره القدم'],
    ok: c => `قول في التسعين! تعرف حماس ${c} للكورة.`,
    bad: (c, ch, co) =>
      `شوتة قوية بس فوق العارضة! جواب ${c} الصح هو «${co}».`,
  },
  {
    key: 'pubg-games',
    keywords: ['ببجي', 'ماين كرافت', 'لودو'],
    ok: c => `أيوة! أنت من الشلة اللي عارفة سهرات ${c} في هاللعبة.`,
    bad: (c, ch, co) =>
      `اختيار قوي، بس ${c} يضيع وقته في «${co}»!`,
  },
  {
    key: 'chess',
    keywords: ['شطرنج'],
    ok: c => `كش ملك! تعرف إن ${c} يحب التخطيط الهادي ويفوز بذكاء.`,
    bad: (c, ch, co) =>
      `نقلة ذكية، بس ${c} كان يميل لـ«${co}»!`,
  },
  {
    key: 'horror',
    keywords: ['رعب'],
    ok: c => `قلب ميت! تعرف إن ${c} يتفرج رعب وبعدين ينام واللمبة شغالة.`,
    bad: (c, ch, co) =>
      `دخلت ${c} بيت مسكون وهو أصلاً يفضّل «${co}»!`,
  },
  {
    key: 'comedy',
    keywords: ['كوميدي', 'كوميديا'],
    ok: c => `أكيد! ${c} يدور الضحك أول شي، وأنت عارف جوه.`,
    bad: (c, ch, co) =>
      `مع إننا نحب الضحك، بس ${c} فضّل «${co}» هالمرة!`,
  },
  {
    key: 'action',
    keywords: ['اكشن'],
    ok: c => `انفجارات وحماس وجواب صح! تعرف قد ايش ${c} يحب الأكشن.`,
    bad: (c, ch, co) =>
      `هدّي اللعب شوي؛ اختيار ${c} كان «${co}» مش الأكشن!`,
  },
  {
    key: 'romance-scifi',
    keywords: ['رومانسي', 'خيال علمي'],
    ok: c => `لقطتها صح! تعرف الجانب الخيالي في ذوق ${c}.`,
    bad: (c, ch, co) =>
      `خيال جميل، بس ذوق ${c} رسى على «${co}»!`,
  },
  {
    key: 'cartoons',
    keywords: ['سبونج بوب', 'توم وجيري', 'ناروتو', 'لوفي', 'انمي'],
    ok: c => `الطفل اللي جوا ${c} يصفق لك الحين على هالمعرفة!`,
    bad: (c, ch, co) =>
      `غلطت في نوستالجيا ${c}؛ شخصيته المفضلة هنا هي «${co}»!`,
  },
  {
    key: 'cooking',
    keywords: ['الطبخ'],
    ok: c => `شيف ولا ذوّاق؟ المهم إنك عارف حب ${c} للمطبخ!`,
    bad: (c, ch, co) =>
      `دخلت ${c} المطبخ وهو أصلاً يفضّل «${co}»! لا تنتظر منه طبخة اليوم.`,
  },
  {
    key: 'reading',
    keywords: ['القراءه'],
    ok: c => `مثقف ويعرف مثقف! عارف إن ${c} يحب القعدة مع كتاب.`,
    bad: (c, ch, co) =>
      `تقدير حلو لـ${c}، بس الجواب الصح كان «${co}»!`,
  },
  {
    key: 'sports',
    keywords: ['الرياضه', 'رياضه'],
    ok: c => `نشاط وحركة! تعرف إن ${c} يحب الرياضة والانطلاق.`,
    bad: (c, ch, co) =>
      `عطيت ${c} لياقة زيادة من عندك، بس جوابه كان «${co}»!`,
  },
  {
    key: 'drawing',
    keywords: ['الرسم'],
    ok: c => `نظرة فنان! تعرف إن جوا ${c} فنان حقيقي.`,
    bad: (c, ch, co) =>
      `تخمين فني حلو، بس ${c} اختار «${co}»!`,
  },
  {
    key: 'winter',
    keywords: ['الشتاء'],
    ok: c => `أهل البطانيات والمطر والمشروبات الدافية! تعرف قلب ${c} الشتوي.`,
    bad: (c, ch, co) =>
      `حسبته يحب البرد، بس ${c} من فريق «${co}»!`,
  },
  {
    key: 'summer',
    keywords: ['الصيف'],
    ok: c => `الشمس والبحر والإجازة! تعرف إن ${c} ينبسط في أجواء الصيف.`,
    bad: (c, ch, co) =>
      `ودّيت ${c} البحر وهو يفضّل «${co}»!`,
  },
  {
    key: 'spring-autumn',
    keywords: ['الربيع', 'الخريف'],
    ok: c => `ذوق رايق وهادي! تعرف إن ${c} يحب الجو المعتدل.`,
    bad: (c, ch, co) =>
      `نسيم حلو بس في الاتجاه الغلط؛ فصل ${c} المفضل هو «${co}»!`,
  },
  {
    key: 'cats',
    keywords: ['القطط'],
    ok: c => `أكيد! محد يقدر يقاوم البسس قدام ${c}، وأنت شاهد.`,
    bad: (c, ch, co) =>
      `حتى مع لطافة القطط، ${c} اختار «${co}» هالمرة!`,
  },
  {
    key: 'animals-other',
    keywords: ['الكلاب', 'الخيول', 'الطيور'],
    ok: c => `جبتها صح! تعرف الحيوان اللي يسرق ابتسامة ${c}.`,
    bad: (c, ch, co) =>
      `اختيار لطيف، بس قلب ${c} يميل أكثر لـ«${co}»!`,
  },
  {
    key: 'travel',
    keywords: ['اليابان', 'تركيا', 'ايطاليا', 'ماليزيا'],
    ok: c => `احجز تذكرتين على طول! تعرف وجهة أحلام ${c} كأنك بتسافر معاه.`,
    bad: (c, ch, co) =>
      `أخذت ${c} في رحلة لـ«${ch}»، بس شنطته جاهزة لـ«${co}»!`,
  },
  {
    key: 'pet-peeves',
    keywords: ['التاخير', 'الكذب', 'التطنيش'],
    ok: c => `درس مجاني في السلامة: تعرف بالضبط ايش اللي يرفع ضغط ${c} في ثانية!`,
    bad: (c, ch, co) =>
      `معلومة مهمة للمستقبل: أكثر شي ينرفز ${c} من جد هو «${co}»!`,
  },
  {
    key: 'heavy-screen',
    keywords: ['اكثر من 8'],
    ok: c => `كشفت الحقيقة! تعرف إن شاشة ${c} ما تطفي أبداً.`,
    bad: (c, ch, co) =>
      `تهمت ${c} بإدمان الجوال مع إن الواقع هنا هو «${co}»!`,
  },
  {
    key: 'light-screen',
    keywords: ['اقل من 3'],
    ok: c => `ثقة كبيرة في انضباط ${c}، وطلعت صح من جد!`,
    bad: (c, ch, co) =>
      `تفاؤل حلو بخصوص وقت الجوال، بس جواب ${c} كان «${co}»!`,
  },
  {
    key: 'none-option',
    keywords: ['نادر ما انزل', 'ما اتابع رياضه', 'ما العب'],
    ok: c => `قاري هدوء ${c} صح! تعرف إنه يكتفي بالمشاهدة من بعيد.`,
    bad: (c, ch, co) =>
      `توقعت ${c} ماله في الموضوع، بس اختار «${co}» هالمرة!`,
  },
];

const TIMEOUT_POOL = (creator: string, correct: string): PoolEntry[] => [
  {
    key: 'to-1',
    text: `سرحت شوي فطارت النقطة! الجواب كان «${correct}».`,
  },
  {
    key: 'to-2',
    text: `شكله السؤال دوّخك عن ${creator}؛ الصح هو «${correct}».`,
  },
  {
    key: 'to-3',
    text: `المؤقت ما يرحم يا صاحبي! لو أسرعت نص ثانية كنت اخترت «${correct}»، صح؟`,
  },
  {
    key: 'to-4',
    text: `خلص الوقت وأنت تفتش في ذكرياتك مع ${creator}! الجواب الصح: «${correct}».`,
  },
  {
    key: 'to-5',
    text: `صفارة النهاية سبقت صبعك! احفظها للمرة الجاية: الجواب هو «${correct}».`,
  },
  {
    key: 'to-6',
    text: `وين رحت؟ كنت تنتظر غش من صديق ولا ايش؟ كان الجواب «${correct}».`,
  },
];

const CATEGORY_OK_POOLS: Record<Category, (creator: string, chosen: string) => PoolEntry[]> = {
  apps: (c, ch) => [
    { key: 'cat-apps-ok-1', text: `أنت تعرف خريطة جوال ${c} وتطبيقاته أكثر من البطارية نفسها!` },
    { key: 'cat-apps-ok-2', text: `جبتها صح في عالم الشاشات! واضح إنك مراقب نشاط ${c} عن قرب.` },
    { key: 'cat-apps-ok-3', text: `اختيار «${ch}» في مكانه تمام! خبرتك في جوال ${c} رهيبة!` },
    { key: 'cat-apps-ok-4', text: `قاري عادات ${c} الرقمية كأنك تشوف إشعاراته لحظة بلحظة!` },
  ],
  chat: (c, ch) => [
    { key: 'cat-chat-ok-1', text: `من كثر سوالفكم سوا، حفظت أسلوب ${c} في الشات عن ظهر قلب!` },
    { key: 'cat-chat-ok-2', text: `واضح إن قروبكم كله ضحك؛ اختيار «${ch}» فضح معرفتك العميقة بـ${c}!` },
    { key: 'cat-chat-ok-3', text: `حتى نبرة الرسايل من ورا الشاشة ما تفوتك لما يكون الموضوع عن ${c}.` },
    { key: 'cat-chat-ok-4', text: `أنت الشخص اللي يعرف ايش يقصد ${c} قبل ما يرسل الرسالة الثانية!` },
  ],
  games: (c, ch) => [
    { key: 'cat-games-ok-1', text: `نقطة ذهبية! تعرف كيف يروق ${c} ويستمتع بوقته باختيار «${ch}».` },
    { key: 'cat-games-ok-2', text: `نفس الجو الترفيهي! تعرف بالضبط ايش يشد ${c} في وقت الفراغ.` },
    { key: 'cat-games-ok-3', text: `كفو! خبرتك بهوايات ${c} تخليك تنظم له أحلى سهرة.` },
    { key: 'cat-games-ok-4', text: `قراءة ممتازة لمزاج ${c}؛ مستحيل تنخدع في أسئلة اللعب والهوايات!` },
  ],
  memories: (c, ch) => [
    { key: 'cat-mem-ok-1', text: `الذكريات ما تكذب! هالنقطة تثبت إن مواقفك مع ${c} محفورة في الذاكرة.` },
    { key: 'cat-mem-ok-2', text: `صحبة حقيقية! تذكرت «${ch}» مع ${c} كأن الموقف صار أمس.` },
    { key: 'cat-mem-ok-3', text: `هالشي ما يعرفه إلا اللي عاش التفاصيل الخاصة مع ${c}!` },
    { key: 'cat-mem-ok-4', text: `رهيب! التفاصيل الصغيرة بينك وبين ${c} لسه حية وواضحة تماماً.` },
  ],
  prefs: (c, ch) => [
    { key: 'cat-prefs-ok-1', text: `معرفتك بذوق ${c} عشرة من عشرة! اختيار «${ch}» كان صح.` },
    { key: 'cat-prefs-ok-2', text: `لو أحد طلب منك تجيب هدية لـ${c}، بتجيبها صح من أول مرة!` },
    { key: 'cat-prefs-ok-3', text: `فاهم ذوق ${c} الشخصي صح؛ ما ترددت ثانية في الجواب.` },
    { key: 'cat-prefs-ok-4', text: `جواب رايق! تعرف بالضبط ايش يعجب ${c} وايش يحطه أول شي.` },
  ],
};

const CATEGORY_BAD_POOLS: Record<
  Category,
  (creator: string, chosen: string, correct: string) => PoolEntry[]
> = {
  apps: (c, ch, co) => [
    { key: 'cat-apps-bad-1', text: `تخمين حلو، بس جوال ${c} يقول إن الجواب كان «${co}»!` },
    { key: 'cat-apps-bad-2', text: `اخترت «${ch}»، و${c} أصلاً مقضي وقته في «${co}» من وراك!` },
    { key: 'cat-apps-bad-3', text: `شكله ${c} غيّر عاداته الرقمية قريب لـ«${co}» بدون ما يقولك.` },
    { key: 'cat-apps-bad-4', text: `محاولة حلوة في خريطة التطبيقات، بس الجواب الصح كان «${co}»!` },
  ],
  chat: (c, ch, co) => [
    { key: 'cat-chat-bad-1', text: `يبغالكم قعدة شات أطول! جواب ${c} هنا كان «${co}».` },
    { key: 'cat-chat-bad-2', text: `توقعت «${ch}»، بس رسالة ${c} المفاجئة كانت تحمل «${co}»!` },
    { key: 'cat-chat-bad-3', text: `خالف ${c} توقعاتك هنا واختار «${co}» — مقلب خفيف!` },
    { key: 'cat-chat-bad-4', text: `سوء تفاهم بسيط في الشات! الصح عند ${c} هو «${co}».` },
  ],
  games: (c, ch, co) => [
    { key: 'cat-games-bad-1', text: `راحت عليك هالجولة؛ ${c} يفضّل «${co}» على «${ch}»!` },
    { key: 'cat-games-bad-2', text: `سجّل ${c} مراوغة حلوة هنا؛ الجواب الصح هو «${co}».` },
    { key: 'cat-games-bad-3', text: `ما صابت هالمرة، مفتاح الفوز كان «${co}»!` },
    { key: 'cat-games-bad-4', text: `تحتاج تراجع اهتمامات ${c} شوي؛ اختار هنا «${co}»!` },
  ],
  memories: (c, ch, co) => [
    { key: 'cat-mem-bad-1', text: `خانتك الذاكرة ولا ${c} غيّر القصة شوي؟ الصح كان «${co}»!` },
    { key: 'cat-mem-bad-2', text: `اختيار «${ch}» لطيف، بس الذكرى اللي يقصدها ${c} هي «${co}»!` },
    { key: 'cat-mem-bad-3', text: `شكلكم تحتاجون طلعة جديدة عشان تنعشون الذاكرة؛ الجواب هو «${co}».` },
    { key: 'cat-mem-bad-4', text: `نقطة فلتت من الأرشيف! تذكّر إن المقصود كان «${co}».` },
  ],
  prefs: (c, ch, co) => [
    { key: 'cat-prefs-bad-1', text: `مفاجأة في الذوق الشخصي! ${c} يفضّل «${co}» مش «${ch}».` },
    { key: 'cat-prefs-bad-2', text: `الناس أذواق، وذوق ${c} راح هالمرة عند «${co}»!` },
    { key: 'cat-prefs-bad-3', text: `سجّل هالمعلومة عندك عن ${c}: الجواب الصح هو «${co}»!` },
    { key: 'cat-prefs-bad-4', text: `تخمين منطقي، بس بعيد عن مزاج ${c} اللي اختار «${co}»!` },
  ],
};

const GENERAL_OK_POOL = (c: string): PoolEntry[] => [
  { key: 'gen-ok-1', text: `قراءة ممتازة لمخ ${c}! خليك ماشي على نفس الرتم.` },
  { key: 'gen-ok-2', text: `في الصميم! شكلك عندك نسخة احتياطية من أفكار ${c}!` },
  { key: 'gen-ok-3', text: `دقة رهيبة! تتعامل مع أسئلة ${c} كأنك أنت اللي كاتبها.` },
];

const GENERAL_BAD_POOL = (c: string, co: string): PoolEntry[] => [
  { key: 'gen-bad-1', text: `حصل خير! حتى أقرب الصحاب يغلطون أحياناً؛ جواب ${c} كان «${co}».` },
  { key: 'gen-bad-2', text: `سؤال يخدع من ${c}! الصح كان «${co}»، عوّضها في الجاي.` },
  { key: 'gen-bad-3', text: `معلومة جديدة انضافت لرصيدك عن ${c}: الجواب الصح هو «${co}».` },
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
      headline = `ولّعت! سلسلة ×${streak} · +10`;
    } else if (streak >= 3) {
      headline = `سلسلة قوية! ×${streak} · +10`;
    } else if (streak === 2) {
      headline = 'ثنائية حلوة! +10';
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
        note: `آه! انكسرت سلسلة ${prevStreak} إجابات صح ورا بعض بسبب «${correctText}» — بسيطة، تقدر ترجع!`,
      };
    }
  }

  if (isCorrect && (streak === 5 || streak === 7 || streak === 10)) {
    const key = `milestone-${streak}`;
    if (!used?.has(key)) {
      used?.add(key);
      const note =
        streak === 10
          ? `عشرة من عشرة بدون ولا غلطة! اعترف، أنت ${creator} متنكر صح؟`
          : streak === 7
          ? `سبع إجابات صح ورا بعض بدون رحمة! واضح إنك عارف أسرار ${creator} كلها.`
          : `خمس إجابات صح ورا بعض! تقرأ أفكار ${creator} كأنها كتاب مفتوح.`;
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
      note: `رجعة بطل بعد غلطتين ورا بعض! أخيراً لقطت موجة ${creator} الصح.`,
    };
  }

  if (!isCorrect && wrongStreak >= 3 && !used?.has('cold-streak')) {
    used?.add('cold-streak');
    return {
      headline,
      key: 'cold-streak',
      note: `${wrongStreak} محاولات غلط ورا بعض... متأكد إنك دخلت تحدي ${creator} الصح يا صاحبي؟ الجواب هو «${correctText}».`,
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
          ? `إنقاذ أسطوري على آخر ثانية! لحقت النقطة قبل ما يقفل الجرس.`
          : `ضغط آخر ثانية ربكك شوي! الجواب الصح كان «${correctText}».`,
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
      note: `سرعة صاروخية! جاوبت قبل ما يرمش المؤقت — ثقة كاملة بمعرفتك بـ${creator}.`,
    };
  }

  if (isCorrect && streak >= 3 && !used?.has('hot-streak')) {
    used?.add('hot-streak');
    return {
      headline,
      key: 'hot-streak',
      note: `نار يا حبيبي نار! ${streak} إجابات صح ورا بعض، كذا تحرج باقي الشلة.`,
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
      return `علامة كاملة وبسرعة البرق! أنت مش بس تعرف ${creator}، أنت تقريباً تقرأ أفكاره قبل ما يفكر فيها.`;
    }
    return `10 من 10 بدون ولا خدش! مبروك عليك لقب الصاحب الأسطوري لـ${creator}.`;
  }

  if (score === 90) {
    return `باقي لك خطوة واحدة على الكمال! تعرف أدق تفاصيل ${creator}، وما فاتك إلا سر صغير واحد.`;
  }

  if (score === 80) {
    if (bestStreak >= 5) {
      return `نتيجة قوية جداً وسلسلة ×${bestStreak} رهيبة! مكانك محجوز في الصف الأول من أصحاب ${creator}.`;
    }
    return `أداء رهيب! 8 من 10 يعني إنك شريك حقيقي في أسرار وذكريات ${creator}.`;
  }

  if (score === 70) {
    return `نتيجة حلوة تحطك في الدائرة القريبة من ${creator} — قعدة قهوة وحدة زيادة وتوصل للقمة!`;
  }

  if (score === 60) {
    return `نص الطريق وأكثر شوي! تعرف أساسيات ${creator} كويس، بس لسه فيه تفاصيل حلوة تكتشفها.`;
  }

  if (score === 50) {
    if (timeouts >= 3) {
      return `نص الإجابات صح مع إن المؤقت خطف منك ${timeouts} أسئلة! نتيجة مش بطالة أبداً.`;
    }
    return `تعادل عادل 5 من 10! تعرف ${creator} بشكل عام، بس أسراره لسه في التجوري.`;
  }

  if (score >= 30) {
    if (timeouts >= 3) {
      return `خلص الوقت ${timeouts} مرات وأنت تفكر! خذ نفس واطلب من ${creator} قعدة سوالف عشان تعوّض.`;
    }
    return `تعرف ${creator} من بعيد وتحتاجون سهرة طويلة عشان تحدثون المعلومات!`;
  }

  if (score >= 10) {
    if (timeouts >= 3) {
      return `المؤقت هزمك في ${timeouts} جولات هالمرة! شكلك تحتاج تعيد المحاولة أسرع شوي.`;
    }
    return `شكلها الصحبة لسه في البداية! شارك ${creator} النتيجة عشان تضحكون سوا وتبدأون التعارف من جديد.`;
  }

  return `صفر في المية إنجاز نادر لوحده! غلطت في كل الأسئلة كأنك تقابل ${creator} أول مرة اليوم.`;
}
