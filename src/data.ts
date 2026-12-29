import { asset } from './lib/asset'
import type {
  AppNotification,
  AppState,
  Article,
  FamilyMember,
  InviteCode,
  Project,
  StepCheck,
  Tool,
} from './types'

export const BADGES = [
  { id: 'inventor', label: 'المخترع الصغير', icon: '💡', tone: 'lime', kind: 'فردية', desc: 'يحوّل فكرة جديدة إلى شيء حقيقي.' },
  { id: 'engineer', label: 'المهندس المبدع', icon: '🔧', tone: 'lime', kind: 'فردية', desc: 'يخطّط الخطوات ويثبّت الأجزاء بذكاء.' },
  { id: 'artist', label: 'الفنان الصغير', icon: '🎨', tone: 'blush', kind: 'فردية', desc: 'يضيف ألوانه ولمسته الخاصة.' },
  { id: 'persistent', label: 'بطل المثابرة', icon: '🏆', tone: 'blush', kind: 'فردية', desc: 'يكمل المحاولة حتى بعد التعثّر.' },
  { id: 'explorer', label: 'المستكشف الصغير', icon: '🧭', tone: 'cream', kind: 'فردية', desc: 'يسأل ويجرّب ليكتشف كيف تعمل الأشياء.' },
  { id: 'eco', label: 'صديق البيئة', icon: '🌱', tone: 'lime', kind: 'فردية', desc: 'يعيد استخدام المواد ويحمي الطبيعة.' },
  { id: 'cooperation', label: 'أبطال التعاون', icon: '🤝', tone: 'lime', kind: 'عائلية', desc: 'ينجز المشروع مع أفراد أسرته.' },
  { id: 'creative-family', label: 'العائلة المبدعة', icon: '🏡', tone: 'blush', kind: 'عائلية', desc: 'تشارك الأسرة الطفل الفكرة والتنفيذ.' },
  { id: 'together', label: 'معًا ننجح', icon: '✨', tone: 'blush', kind: 'عائلية', desc: 'دعمت الأسرة الطفل حتى أتمّ مشروعه.' },
  { id: 'memory-makers', label: 'صنّاع الذكريات', icon: '📸', tone: 'cream', kind: 'عائلية', desc: 'تحتفظ الأسرة بذكرى جميلة من المشروع.' },
  { id: 'innovation-team', label: 'فريق الابتكار', icon: '🚀', tone: 'lime', kind: 'عائلية', desc: 'فريق عائلي يحوّل الأفكار إلى واقع.' },
  { id: 'inspiration', label: 'رفيق الإبداع', icon: '💌', tone: 'blush', kind: 'عائلية', desc: 'يرافق الطفل بالتشجيع والملاحظات اللطيفة.' },
  { id: 'school-inspiration', label: 'ملهم المدرسة', icon: '⭐', tone: 'gold', kind: 'مدرسية', desc: 'قصة معتمدة ألهمت زملاءه في الجريدة.' },
] as const

export const badgeLabel = (id: string) => BADGES.find((b) => b.id === id)?.label ?? id

export function makeChecks(...items: string[]): StepCheck[] {
  return items.map((text) => ({ text, done: false }))
}

export function makeStep(
  id: string,
  title: string,
  description: string,
  minutes: number,
  checks: StepCheck[],
  hints: string[],
) {
  return { id, title, description, minutes, done: false, checks, hints }
}

export const ALL_TOOL_NAMES = [
  'ورق أبيض A4',
  'ورق ملون',
  'ألوان شمعية',
  'قلم رصاص',
  'مقص أطفال',
  'كرتون',
  'صمغ',
  'شريط لاصق',
  'زجاجة بلاستيكية',
]

export function buildTools(missingIds: string[] = ['paper-color', 'glue']): Tool[] {
  const base: Omit<Tool, 'owned' | 'altStatus'>[] = [
    {
      id: 'paper-color',
      name: 'ورق ملون',
      icon: '🎨',
      missing: true,
      altName: 'ورق أبيض + ألوان شمعية',
      altNote: 'لوّن الورق الأبيض بالألوان الموجودة لديك، بعد التأكد من توفرها.',
    },
    {
      id: 'glue',
      name: 'صمغ',
      icon: '🧴',
      missing: true,
      altName: 'شريط لاصق',
      altNote: 'ثبّت الأجزاء بالشريط اللاصق بدل الصمغ، وتأكد من إحكام الحواف.',
    },
    {
      id: 'cardboard',
      name: 'كرتون',
      icon: '📦',
    },
    {
      id: 'scissors',
      name: 'مقص أطفال',
      icon: '✂️',
    },
    {
      id: 'crayons',
      name: 'ألوان شمعية',
      icon: '🖍️',
    },
    {
      id: 'paper-white',
      name: 'ورق أبيض A4',
      icon: '📄',
    },
    {
      id: 'tape',
      name: 'شريط لاصق',
      icon: '🧻',
      missing: true,
      altName: 'دباسة صغيرة أو خيط',
      altNote: 'اربط الأجزاء بخيط متين أو ثبّتها بدباسة صغيرة بمساعدة شخص بالغ.',
    },
    {
      id: 'pencil',
      name: 'قلم رصاص',
      icon: '✏️',
    },
  ]
  return base.map((t) => {
    const owned = !missingIds.includes(t.id)
    const hasAlt = Boolean(t.altName) && !owned
    return {
      ...t,
      owned,
      altStatus: hasAlt ? 'suggested' : 'none',
    }
  })
}

export function makeFamily(acceptedIds: string[], pendingIds: string[] = []): Project['family'] {
  const rel: Record<string, string> = {
    mom: 'أمي',
    dad: 'أبي',
    sis: 'أختي نورة',
    bro: 'أخي سعود',
  }
  return [
    ...acceptedIds.map((id) => ({ id: `pm-${id}`, memberId: id, relation: rel[id], status: 'accepted' as const })),
    ...pendingIds.map((id) => ({ id: `pm-${id}`, memberId: id, relation: rel[id], status: 'pending' as const })),
  ]
}

const rocketSteps = [
  makeStep(
    's1',
    'ارسم شكل الصاروخ',
    'تخيّل شكله على الورق قبل قصّه.',
    5,
    makeChecks('حدّدت المخروط والجسم والأجنحة', 'رسمت الخطوط العريضة بالقلم'),
    ['ابدأ بأشكال بسيطة: مثلث للمقدمة وأسطوانة للجسم.', 'لا تقلق من دقّة الرسم، المهم أن تكون فكرتك واضحة.'],
  ),
  makeStep(
    's2',
    'جهّز القطع واقصصها',
    'حوّل الرسم إلى قطع ورقية جاهزة للتجميع.',
    10,
    makeChecks('قصصت جسم الصاروخ والمخروط', 'قصصت أربعة أجنحة متقاربة الحجم'),
    ['اطوِ الورق مرتين قبل القص لتحصل على أجنحة متطابقة.', 'اطلب من شخص بالغ المساعدة عند قصّ الكرتون السميك.'],
  ),
  makeStep(
    's3',
    'لوّن الأجزاء وثبّتها',
    'أضف ألوانك ثم اجمع القطع معًا.',
    15,
    makeChecks('لوّنت القطع بالألوان التي تحبها', 'ثبّتت الأجنحة بإحكام'),
    ['انظر إلى مساحة التلاصق بين الجناح وجسم الصاروخ، هل يمكنك جعلها أكبر؟', 'ثبّت الجناح من الجهتين قبل لصقه.', 'استخدم شريطًا لاصقًا إضافيًا على الحافة السفلية.'],
  ),
  makeStep(
    's4',
    'اختبر ثبات المجسم وسمّه',
    'ضع صاروخك على سطح مستوٍ وتأكد أنه ثابت.',
    5,
    makeChecks('وضعت المجسم على سطح مستوٍ', 'اخترت اسمًا مميزًا لمشروعي'),
    ['حرّك المجسم برفق ولاحظ أي جزء يتمايل.', 'إن مال الصاروخ، أضف قاعدة كرتونية صغيرة من الأسفل.'],
  ),
]

const seedEncouragementP2 = {
  id: 'e1',
  from: 'أم محمد',
  relation: 'ماما',
  message: 'زرعت الجمال بإيدك يا بطل، وأحببتُ اهتمامك بالطبيعة!',
  stars: 5,
  badges: ['eco', 'creative-family'],
  date: 'قبل يومين',
}

const seedEncouragementP3 = {
  id: 'e2',
  from: 'أبو محمد',
  relation: 'بابا',
  message: 'فكرة تلمع مثل الشمس! فخور بك وبطريقتك في تجربة كل خطوة.',
  stars: 5,
  badges: ['inventor', 'engineer', 'cooperation'],
  date: 'قبل أسبوع',
}

export const seedProjects: Project[] = [
  {
    id: 'p1',
    childId: 'c1',
    title: 'صاروخي الأول',
    idea: 'أريد أن أصنع صاروخًا كبيرًا يطير إلى الفضاء!',
    summary: 'مجسم ورقي إبداعي للعرض وليس للإطلاق.',
    category: 'فضاء',
    image: asset('/assets/rocket.png'),
    status: 'in_progress',
    mode: 'family',
    durationLabel: '٤٠ دقيقة',
    durationMinutes: 40,
    currentStep: 2,
    steps: rocketSteps.map((s, i) => (i < 2 ? { ...s, done: true, checks: s.checks.map((c) => ({ ...c, done: true })) } : s)),
    tools: buildTools(['paper-color', 'glue']).map((t) => (t.owned ? t : { ...t })),
    alternativesApproved: false,
    createdAt: 'اليوم',
    family: makeFamily(['mom', 'sis'], ['dad']),
    encouragements: [],
    schoolInspirationAward: false,
  },
  {
    id: 'p2',
    childId: 'c1',
    title: 'حديقتي الصغيرة',
    idea: 'أريد أن أصنع حديقة صغيرة من العلب القديمة.',
    summary: 'حديقة مصغّرة على الشرفة من علب معاد استخدامها.',
    category: 'بيئة',
    image: asset('/assets/garden.png'),
    status: 'completed',
    mode: 'family',
    durationLabel: '٣٠ دقيقة',
    durationMinutes: 30,
    currentStep: 3,
    steps: [
      makeStep('g1', 'نظّف العلبة واملأها بالتراب', 'حوّل العلبة القديمة إلى أصيص صغير.', 8, makeChecks('غسلت العلبة وجففتها', 'أضفت التراب حتى منتصفها'), ['اترك فتحة صغيرة في الأسفل لتصريف الماء.']),
      makeStep('g2', 'ازرع النبتة بعناية', 'ثبّت الجذور وأضف بقية التراب.', 10, makeChecks('ثبّت النبتة في المنتصف', 'رويت النبتة قليلًا'), ['لا تسكب ماءً كثيرًا، رطوبة خفيفة تكفي.']),
      makeStep('g3', 'زيّن العلبة وسمّها', 'أضف لمسة فنية واسمًا للنبتة.', 7, makeChecks('أضفت البطاقة والزينة', 'اخترت اسمًا للنبتة'), ['استخدم شريطًا لاصقًا مقاومًا للماء إن توفر.']),
      makeStep('g4', 'اختبر مكان النبتة', 'اختر مكانًا مشمسًا مناسبًا.', 5, makeChecks('وضعت النبتة قرب الضوء', 'سجلت موعد الري'), ['راقب ميل الأوراق لتعرف إن كانت تحتاج ضوءًا أكثر.']),
    ].map((s) => ({ ...s, done: true, checks: s.checks.map((c) => ({ ...c, done: true })) })),
    tools: buildTools(['paper-color', 'glue']),
    alternativesApproved: true,
    learned: 'تعلّمت كيف أعيد استخدام العلب القديمة وأعتني بالنباتات بمسؤولية.',
    createdAt: 'قبل 6 أيام',
    completedAt: 'قبل 4 أيام',
    family: makeFamily(['mom', 'dad'], ['sis']),
    encouragements: [seedEncouragementP2],
    schoolInspirationAward: false,
  },
  {
    id: 'p3',
    childId: 'c1',
    title: 'بيتي الذكي',
    idea: 'أريد بيتًا صغيرًا فيه طاقة شمسية يساعد في حفظ الطاقة.',
    summary: 'مجسم منزلي يوضّح كيف تستفيد البيوت من الشمس.',
    category: 'طاقة',
    image: asset('/assets/smarthome.png'),
    status: 'completed',
    mode: 'solo',
    durationLabel: '٥٥ دقيقة',
    durationMinutes: 55,
    currentStep: 3,
    steps: [
      makeStep('h1', 'ارسم مخطط البيت', 'حدّد الغرف والسطح الشمسي.', 10, makeChecks('رسمت الجدران والسقف', 'حددت مكان الألواح الشمسية'), ['ابدأ بمربع كبير ثم أضف السقف المثلث.']),
      makeStep('h2', 'قصّ وثبّت جدران الكرتون', 'حوّل المخطط إلى مجسم.', 15, makeChecks('قصصت الجدران الأربعة', 'ثبّتت الجدران معًا'), ['ثبّت الزوايا من الداخل لتكون أقوى.']),
      makeStep('h3', 'ركّب الألواح الشمسية', 'أضف تفاصيل الطاقة المتجددة.', 15, makeChecks('صنعت ألواحًا صغيرة', 'أضفت سلكًا ورقيًا يصل للبيت'), ['أضف خطوطًا صغيرة على الألواح لتبدو مقسّمة.']),
      makeStep('h4', 'اعرض البيت واشرح فكرته', 'قدّم نموذجك لاصفًا كيف يوفّر الطاقة.', 15, makeChecks('جهزت جملة شرح قصيرة', 'أريت المجسم لعائلتي'), ['ابدأ بجملة: هذا البيت يستخدم الشمس لتوليد الطاقة.']),
    ].map((s) => ({ ...s, done: true, checks: s.checks.map((c) => ({ ...c, done: true })) })),
    tools: buildTools(['tape', 'paper-color']),
    alternativesApproved: true,
    learned: 'تعلّمت كيف أحوّل فكرة الطاقة الشمسية إلى مجسم يشرحها للآخرين.',
    createdAt: 'قبل 12 يومًا',
    completedAt: 'قبل 9 أيام',
    family: [],
    encouragements: [seedEncouragementP3],
    schoolInspirationAward: false,
  },
]

export const seedFamilyMembers: FamilyMember[] = [
  { id: 'mom', name: 'أم محمد', relation: 'أمي', avatar: '👩🏻', color: 'blush' },
  { id: 'dad', name: 'أبو محمد', relation: 'أبي', avatar: '👨🏽', color: 'lime' },
  { id: 'sis', name: 'نورة', relation: 'أختي', avatar: '👧🏻', color: 'clay' },
  { id: 'bro', name: 'سعود', relation: 'أخي', avatar: '👦🏻', color: 'cream' },
]

export const seedArticles: Article[] = [
  {
    id: 'a1',
    childId: 'c_noor',
    childName: 'نور أحمد',
    className: 'الصف الخامس — أ',
    title: 'ابتكار نور لمنزل بالطاقة الشمسية',
    excerpt: 'حوّلت نور فكرة بسيطة عن الشمس إلى مجسم منزلي يضيء بلا كهرباء.',
    body: 'لاحظت نور أن مصباح مدخل بيتهم يبقى مضاءً طوال النهار. فكّرت: لماذا لا نجعل الشمس نفسها هي التي تعتني بالبيت؟\n\nبدأت برسم منزل صغير على الكرتون، ثم أضافت ألواحًا مستطيلة على السطح ولوّنتها بالأزرق الداكن والخطوط الفضية. استخدمت أسلاكًا ورقية لإيصال «الطاقة» إلى مصباح صغير في الداخل.\n\nواجهت مشكلة عندما كان السقف ثقيلًا ويميل إلى الخلف. جرّبت إضافة دعامة صغيرة من الداخل، فثبت السقف أخيرًا. تقول نور: «أصعب خطوة كانت التثبيت، لكن عندما نجحت شعرت أنني مهندسة حقيقية».',
    learned: 'تعلّمت أن الطاقة الشمسية يمكن أن تشغّل أشياء كثيرة، وأن المشكلة الصغيرة قد تحتاج فكرة بسيطة فقط.',
    skills: ['طاقة', 'ابتكار', 'حل المشكلات'],
    image: asset('/assets/smarthome.png'),
    status: 'published',
    createdAt: 'قبل يومين',
    likes: 48,
    comments: 12,
    featured: true,
    parentApproved: true,
  },
  {
    id: 'a2',
    childId: 'c_salma',
    childName: 'سلمى خالد',
    className: 'الصف الرابع — ب',
    title: 'حديقة مدرستنا المستدامة',
    excerpt: 'علب طعام قديمة تحوّلت إلى حديقة ملوّنة تعتني بها سلمى وزملاؤها كل صباح.',
    body: 'في زاوية صغيرة من ساحة المدرسة، قررت سلمى وزملاؤها صنع حديقة من علب الطعام المعدنية القديمة. جمعوا العلب، وغسلوها، وملؤوها بالتراب، ثم زرعوا فيها نباتات سهلة العناية.\n\nوزّعت سلمى بطاقات صغيرة على كل أصيص تحمل اسم النبتة وموعد ريّها. اليوم، يبدأ فريق الحديقة صباحه بمراجعة الأوراق وسقي النباتات قبل الطابور.\n\nتقول سلمى: «أجمل شيء أن نرى شيئًا مهملًا يصبح جميلًا ومفيدًا».',
    learned: 'تعلّمت كيف نعيد استخدام الأشياء بدل رميها، وكيف نوزّع المهام داخل الفريق.',
    skills: ['استدامة', 'تعاون', 'بيئة'],
    image: asset('/assets/garden.png'),
    status: 'published',
    createdAt: 'قبل 4 أيام',
    likes: 37,
    comments: 9,
    parentApproved: true,
  },
  {
    id: 'a3',
    childId: 'c_faisal',
    childName: 'فيصل عمر',
    className: 'الصف السادس — أ',
    title: 'روبوت يساعد في ترتيب الفصل',
    excerpt: 'من كوب ورقي وعلبة كرتون، صنع فيصل مساعدًا صغيرًا يحمل الأقلام والمقصات.',
    body: 'كانت الأقلام تتوزّع على طاولات الفصل كل يوم. فكّر فيصل في صديق صغير يساعدهم على ترتيبها. استخدم كوبًا ورقيًا كبيرًا لجسم الروبوت، وغطّاه بورق أخضر، ثم أضاف شاشة وجه داكنة بعينين دائريتين.\n\nصنع ذراعين من الكرتون المقوّى وثبّتهما بشريط لاصق من الجهتين. في الأعلى وضع فتحة واسعة لوضع الأقلام والمقصات.\n\nجرّبه الفصل لأسبوع كامل، ووجد فيصل أن الروبوت يحتاج قاعدة أثقل حتى لا يميل. أضاف قاعدة من الكرتون السميك فصار ثابتًا. يقول فيصل: «الروبوت لا يحرّك يده فعلًا، لكنه ذكّرنا كلنا بترتيب أدواتنا!».',
    learned: 'تعلّمت أن أبني نموذجًا يجسّد الفكرة، وأن أختبره وأطوّره بعد الملاحظات.',
    skills: ['روبوتات', 'ابتكار', 'تعاون'],
    image: asset('/assets/robot.png'),
    status: 'published',
    createdAt: 'قبل أسبوع',
    likes: 63,
    comments: 15,
    parentApproved: true,
  },
  {
    id: 'a4',
    childId: 'c_layan',
    childName: 'ليان سعد',
    className: 'الصف الخامس — ب',
    title: 'محمية الحي الصغيرة',
    excerpt: 'فكرة لتحويل مساحة مهجورة في الحي إلى ركن أخضر للعائلات والطيور.',
    body: 'أريد أن أحوّل المساحة الترابية خلف بيتنا إلى محمية صغيرة. خطتي أن نزرع نباتات محلية لا تحتاج ماءً كثيرًا، ونصنع مغسلة طيور من زجاجات بلاستيكية معاد استخدامها، ونضع لوحة صغيرة تشرح للزوار كيف يعتنون بالنباتات.\n\nطلبت من جيراني مشاركة أدوات الزراعة، وسنجمع القصاصات الورقية والبذور من حدائقنا. أتخيّل المكان بعد شهر مليئًا باللون والعصافير.\n\nأهم خطوة عندي هي أن نتشارك جميعًا العناية بالمكان، فلا يقتصر العمل على يوم واحد.',
    learned: 'تعلّمت أن المشروع الجيد يبدأ بفكرة واضحة، ويكبر عندما يشارك فيه من حولنا.',
    skills: ['بيئة', 'مبادرة', 'تعاون'],
    image: asset('/assets/garden.png'),
    status: 'pending_review',
    createdAt: 'أمس',
    likes: 0,
    comments: 0,
    parentApproved: true,
  },
  {
    id: 'a5',
    childId: 'c_abdullah',
    childName: 'عبدالله ناصر',
    className: 'الصف السادس — أ',
    title: 'آلة الري الذكية',
    excerpt: 'نموذج صغير يسقي النباتات عندما تجف التربة، لتوفير الماء في الصيف.',
    body: 'لاحظ عبدالله أن نباتات الحديقة تذبل في أيام الصيف لأن أحدًا ينسى ريّها. فكّر في نموذج آلة ري تعمل عند الحاجة فقط.\n\nصنع خزانًا من زجاجة بلاستيكية، وثبّته فوق أصيص كرتوني، وصنع «حسّاسًا» ورقيًا يتغيّر لونه عند البلل. جرّب النموذج ثلاث مرات وحسّن مكان الأنبوب حتى لا ينسكب الماء خارج الأصيص.\n\nيريد عبدالله لاحقًا إضافة مؤقّت بسيط، لكنه يرى أن الفكرة الأساسية واضحة: الري عند الحاجة أفضل من الري دائمًا.',
    learned: 'تعلّمت أن أجرّب النموذج أكثر من مرة وأن أصلح الخطأ خطوة بخطوة.',
    skills: ['هندسة', 'زراعة', 'حل المشكلات'],
    image: asset('/assets/smarthome.png'),
    status: 'pending_review',
    createdAt: 'أمس',
    likes: 0,
    comments: 0,
    parentApproved: true,
  },
]

export const seedInviteCodes: InviteCode[] = [
  {
    id: 'ic1',
    code: 'MLM-4826',
    classId: 'cl1',
    grade: 'الصف الرابع — أ',
    teacherName: 'سارة العتيبي',
    status: 'active',
    uses: 14,
    createdAt: 'اليوم',
  },
  {
    id: 'ic2',
    code: 'MLM-7391',
    classId: 'cl2',
    grade: 'الصف الرابع — ب',
    teacherName: 'نورة الشهري',
    status: 'active',
    uses: 11,
    createdAt: 'أمس',
  },
  {
    id: 'ic3',
    code: 'MLM-2150',
    classId: 'cl3',
    grade: 'الصف الخامس — أ',
    teacherName: 'ريم الحربي',
    status: 'used',
    uses: 26,
    createdAt: 'قبل 4 أيام',
  },
]

function seedState(): AppState {
  const notifications: AppNotification[] = [
    {
      id: 'n-c1',
      role: 'child',
      kind: 'encouragement',
      title: 'رسالة تشجيع من ماما',
      body: '«زرعت الجمال بإيدك يا بطل، وأحببتُ اهتمامك بالطبيعة!»',
      time: 'قبل يومين',
      read: true,
      link: '/child/tree/p2',
    },
    {
      id: 'n-c2',
      role: 'child',
      kind: 'challenge',
      title: 'تحدي الأسبوع: صمّم شيئًا يفيد بيتك',
      body: 'فكّر في مشكلة صغيرة حولك وحلّها بيديك. الجريدة المدرسية تنتظر قصتك!',
      time: 'اليوم',
      read: false,
      link: '/child/new',
    },
    {
      id: 'n-c3',
      role: 'child',
      kind: 'progress',
      title: 'خطوتان وتصل إلى الإطلاق!',
      body: 'أكملت خطوتين من «صاروخي الأول». تبقّى القليل.',
      time: 'قبل ساعة',
      read: false,
      link: '/child/project/p1',
    },
    {
      id: 'n-p1',
      role: 'parent',
      kind: 'progress',
      title: 'محمد بدأ مشروع «صاروخي الأول»',
      body: 'شارك محمد فكرته واختار أدواته. شجّعه على إكمال الخطوات.',
      time: 'اليوم',
      read: false,
      link: '/family/child/c1',
    },
    {
      id: 'n-p2',
      role: 'parent',
      kind: 'family',
      title: 'محمد أضافك إلى فريق «صاروخي الأول»',
      body: 'يمكنك متابعة الخطوات وإرسال كلمة تشجيع في أي وقت.',
      time: 'أمس',
      read: true,
      link: '/family/encourage/p1',
    },
    {
      id: 'n-t1',
      role: 'teacher',
      kind: 'review',
      title: 'مشروعان بانتظار مراجعتك',
      body: 'ليان وعبدالله أرسلا قصتيهما للنشر في الجريدة المدرسية.',
      time: 'اليوم',
      read: false,
      link: '/school/review',
    },
    {
      id: 'n-a1',
      role: 'admin',
      kind: 'school',
      title: '3 قصص منشورة هذا الأسبوع',
      body: 'الجريدة المدرسية جاهزة، وهناك مشروعان جديدان بانتظار المعلمين.',
      time: 'اليوم',
      read: false,
      link: '/school',
    },
  ]

  return {
    version: 3,
    theme: 'light',
    session: null,
    activeChildId: 'c1',
    children: [
      {
        id: 'c1',
        name: 'محمد',
        age: 9,
        grade: 'الصف الرابع',
        className: 'الصف الرابع — أ',
        schoolId: 'sch1',
        classId: 'cl1',
        linkedToSchool: true,
        parentName: 'أم محمد',
        avatarColor: 'lime',
      },
      {
        id: 'c2',
        name: 'سعود',
        age: 8,
        grade: 'الصف الثالث',
        className: 'غير مرتبط بفصل بعد',
        linkedToSchool: false,
        parentName: 'أم محمد',
        avatarColor: 'blush',
      },
    ],
    projects: seedProjects,
    articles: seedArticles,
    notifications,
    school: {
      id: 'sch1',
      name: 'مدرسة الإبداع الابتدائية',
      stage: 'ابتدائي — بنين وبنات',
      adminName: 'أ. عبدالعزيز الدوسري',
      email: 'admin@ibdaa.edu.sa',
      phone: '0500000000',
    },
    teachers: [
      { id: 't1', name: 'سارة العتيبي', email: 'sara@school.edu.sa', subject: 'اللغة العربية', status: 'active', color: 'lime' },
      { id: 't2', name: 'نورة الشهري', email: 'noura@school.edu.sa', subject: 'الرياضيات', status: 'active', color: 'blush' },
      { id: 't3', name: 'ريم الحربي', email: 'reem@school.edu.sa', subject: 'العلوم', status: 'active', color: 'clay' },
      { id: 't4', name: 'هاجر المطيري', email: 'hajar@school.edu.sa', subject: 'الفنون', status: 'pending', color: 'plum' },
    ],
    classes: [
      { id: 'cl1', name: 'الصف الرابع — أ', grade: 'الرابع', teacherId: 't1', studentsCount: 24 },
      { id: 'cl2', name: 'الصف الرابع — ب', grade: 'الرابع', teacherId: 't2', studentsCount: 22 },
      { id: 'cl3', name: 'الصف الخامس — أ', grade: 'الخامس', teacherId: 't3', studentsCount: 26 },
      { id: 'cl4', name: 'الصف السادس — ب', grade: 'السادس', teacherId: 't4', studentsCount: 21 },
    ],
    inviteCodes: seedInviteCodes,
    familyMembers: seedFamilyMembers,
  }
}

export const createInitialState = (): AppState => seedState()

export const skillOptions = ['ابتكار', 'حل المشكلات', 'تعاون', 'استدامة', 'طاقة', 'هندسة', 'فنون', 'برمجة']

export const bulletinThemes = [
  { id: 'all', label: 'الكل' },
  { id: 'ابتكار', label: 'ابتكار' },
  { id: 'حل المشكلات', label: 'حل المشكلات' },
  { id: 'تعاون', label: 'تعاون' },
  { id: 'استدامة', label: 'استدامة' },
  { id: 'طاقة', label: 'طاقة' },
]
