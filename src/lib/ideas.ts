import { asset } from './asset'
import type { ProjectStep } from '../types'
import { makeStep, makeChecks } from '../data'

export interface IdeaAnalysis {
  key: 'rocket' | 'robot' | 'garden' | 'home' | 'maker' | 'ai'
  source?: 'local' | 'ai'
  title: string
  category: string
  summary: string
  image: string
  durationLabel: string
  durationMinutes: number
  steps: ProjectStep[]
  missingTools: string[]
  skills: string[]
  badgeHint: string
  safetyNote: string
  why: string
}

const rocket: IdeaAnalysis = {
  key: 'rocket',
  title: 'صاروخي الأول',
  category: 'فضاء',
  summary: 'مجسم ورقي إبداعي للعرض وليس للإطلاق.',
  image: asset('/assets/rocket.png'),
  durationLabel: '٤٠ دقيقة',
  durationMinutes: 40,
  missingTools: ['paper-color', 'glue'],
  skills: ['فضاء', 'تصميم', 'مثابرة'],
  badgeHint: 'المخترع الصغير',
  safetyNote: 'المدة تقديرية، والمشروع مجسم للعرض فقط وليس للإطلاق.',
  why: 'فكرتك واضحة وتسمح بتنفيذها بأدوات بسيطة في المنزل.',
  steps: [
    makeStep('s1', 'ارسم شكل الصاروخ', 'تخيّل شكله على الورق قبل قصّه.', 5, makeChecks('حدّدت المخروط والجسم والأجنحة', 'رسمت الخطوط العريضة بالقلم'), ['ابدأ بأشكال بسيطة: مثلث للمقدمة وأسطوانة للجسم.', 'لا تقلق من دقّة الرسم، المهم أن تكون فكرتك واضحة.']),
    makeStep('s2', 'جهّز القطع واقصصها', 'حوّل الرسم إلى قطع ورقية جاهزة للتجميع.', 10, makeChecks('قصصت جسم الصاروخ والمخروط', 'قصصت أربعة أجنحة متقاربة الحجم'), ['اطوِ الورق مرتين قبل القص لتحصل على أجنحة متطابقة.', 'اطلب من شخص بالغ المساعدة عند قصّ الكرتون السميك.']),
    makeStep('s3', 'لوّن الأجزاء وثبّتها', 'أضف ألوانك ثم اجمع القطع معًا.', 15, makeChecks('لوّنت القطع بالألوان التي تحبها', 'ثبّتت الأجنحة بإحكام'), ['انظر إلى مساحة التلاصق بين الجناح وجسم الصاروخ، هل يمكنك جعلها أكبر؟', 'ثبّت الجناح من الجهتين قبل لصقه.', 'استخدم شريطًا لاصقًا إضافيًا على الحافة السفلية.']),
    makeStep('s4', 'اختبر ثبات المجسم وسمّه', 'ضع صاروخك على سطح مستوٍ وتأكد أنه ثابت.', 5, makeChecks('وضعت المجسم على سطح مستوٍ', 'اخترت اسمًا مميزًا لمشروعي'), ['حرّك المجسم برفق ولاحظ أي جزء يتمايل.', 'إن مال الصاروخ، أضف قاعدة كرتونية صغيرة من الأسفل.']),
  ],
}

const robot: IdeaAnalysis = {
  key: 'robot',
  title: 'روبوتي المساعد',
  category: 'روبوتات',
  summary: 'روبوت ورقي يحمل أقلامك ويرتّب مكتبك بطريقة ممتعة.',
  image: asset('/assets/robot.png'),
  durationLabel: '٣٥ دقيقة',
  durationMinutes: 35,
  missingTools: ['tape', 'paper-color'],
  skills: ['روبوتات', 'هندسة', 'إبداع'],
  badgeHint: 'المهندس المبدع',
  safetyNote: 'هذا نموذج يدوي ثابت لا يحتاج كهرباء أو بطاريات.',
  why: 'فكرتك تجمع بين الخيال التقني والصناعة اليدوية، وهي مناسبة لعمرك.',
  steps: [
    makeStep('r1', 'ارسم شكل الروبوت ووظيفته', 'قرّر ماذا سيساعدك الروبوت في فعله.', 5, makeChecks('رسمت شكل الروبوت', 'كتبت مهمته الأساسية'), ['فكّر في مشكلة صغيرة واحدة يستطيع حلها.', 'اجعل تصميمه بسيطًا وسهل التثبيت.']),
    makeStep('r2', 'اصنع الجسم والوجه', 'حوّل الكوب أو العلبة إلى جسم الروبوت.', 10, makeChecks('غلّفت الجسم بالورق الملون', 'أضفت شاشة الوجه والعينين'), ['استخدم الورق الأبيض ولوّنه إن لم يتوفر ورق ملون.', 'ثبّت الوجه في المنتصف ليبدو واضحًا.']),
    makeStep('r3', 'ركّب الذراعين وحاملة الأدوات', 'أضف الأجزاء التي تجعله مفيدًا.', 12, makeChecks('ثبّتت الذراعين من الجهتين', 'صنعت فتحة للأقلام في الأعلى'), ['اثنِ حافة الكرتون لتزيد مساحة التلاصق.', 'اختبر حمل الأقلام قبل تزيين الذراعين.']),
    makeStep('r4', 'جرّب الروبوت وأصلح ما يهتز', 'اختبره على المكتب ثم قدّم تحسينًا واحدًا.', 8, makeChecks('جرّبت وضع الأقلام داخله', 'أضفت قاعدة أو دعامة للثبات'), ['وزّع الأقلام بالتساوي حتى لا يميل.', 'أضف قاعدة كرتونية عريضة من الأسفل.']),
  ],
}

const garden: IdeaAnalysis = {
  key: 'garden',
  title: 'حديقتي الصغيرة',
  category: 'بيئة',
  summary: 'حديقة مصغّرة من علب معاد استخدامها ونباتات سهلة العناية.',
  image: asset('/assets/garden.png'),
  durationLabel: '٣٠ دقيقة',
  durationMinutes: 30,
  missingTools: ['paper-color', 'glue'],
  skills: ['استدامة', 'عناية', 'فن'],
  badgeHint: 'صديق البيئة',
  safetyNote: 'استخدم نباتات غير شوكية، واغسل يديك بعد التعامل مع التراب.',
  why: 'فكرتك مفيدة للبيئة وتسمح بإعادة استخدام مواد موجودة في البيت.',
  steps: [
    makeStep('g1', 'نظّف العلبة واملأها بالتراب', 'حوّل العلبة القديمة إلى أصيص صغير.', 7, makeChecks('غسلت العلبة وجففتها', 'أضفت التراب حتى منتصفها'), ['اترك فتحة صغيرة في الأسفل لتصريف الماء.', 'لا تملأ العلبة حتى الحافة.']),
    makeStep('g2', 'ازرع النبتة بعناية', 'ثبّت الجذور وأضف بقية التراب.', 8, makeChecks('ثبّت النبتة في المنتصف', 'رويت النبتة قليلًا'), ['لا تسكب ماءً كثيرًا، رطوبة خفيفة تكفي.', 'اضغط التراب برفق حول الجذور.']),
    makeStep('g3', 'زيّن العلبة وسمّها', 'أضف لمسة فنية واسمًا للنبتة.', 8, makeChecks('أضفت البطاقة والزينة', 'اخترت اسمًا للنبتة'), ['استخدم شريطًا لاصقًا مقاومًا للماء إن توفر.', 'غرّد البطاقة على الجهة المواجهة للضوء.']),
    makeStep('g4', 'اختر مكانًا مشمسًا وراقبها', 'ضع النبتة في مكان مناسب وسجّل موعد الري.', 7, makeChecks('وضعت النبتة قرب الضوء', 'سجلت موعد الري'), ['راقب ميل الأوراق لتعرف إن كانت تحتاج ضوءًا أكثر.', 'اختر مكانًا بعيدًا عن متناول الأطفال الصغار.']),
  ],
}

const home: IdeaAnalysis = {
  key: 'home',
  title: 'بيتي الذكي',
  category: 'طاقة',
  summary: 'مجسم منزلي يوضّح كيف تستفيد البيوت من الطاقة الشمسية.',
  image: asset('/assets/smarthome.png'),
  durationLabel: '٥٠ دقيقة',
  durationMinutes: 50,
  missingTools: ['tape', 'paper-color'],
  skills: ['طاقة', 'هندسة', 'عرض'],
  badgeHint: 'المهندس المبدع',
  safetyNote: 'المجسم تعليمي ولا يحتوي أي دوائر كهربائية حقيقية.',
  why: 'فكرتك تربط بين الهندسة والحياة اليومية وتصلح للعرض والمشاركة.',
  steps: [
    makeStep('h1', 'ارسم مخطط البيت', 'حدّد الغرف والسطح الشمسي.', 8, makeChecks('رسمت الجدران والسقف', 'حددت مكان الألواح الشمسية'), ['ابدأ بمربع كبير ثم أضف السقف المثلث.', 'خصّص جزءًا صغيرًا للحديقة.']),
    makeStep('h2', 'قصّ وثبّت جدران الكرتون', 'حوّل المخطط إلى مجسم.', 12, makeChecks('قصصت الجدران الأربعة', 'ثبّتت الجدران معًا'), ['ثبّت الزوايا من الداخل لتكون أقوى.', 'استخدم الكرتون السميك للقاعدة.']),
    makeStep('h3', 'ركّب الألواح الشمسية', 'أضف تفاصيل الطاقة المتجددة.', 15, makeChecks('صنعت ألواحًا صغيرة', 'أضفت مسارًا ورقيًا للطاقة'), ['أضف خطوطًا صغيرة على الألواح لتبدو مقسّمة.', 'ثبّت الألواح بميل بسيط نحو الشمس.']),
    makeStep('h4', 'اعرض البيت واشرح فكرته', 'قدّم نموذجك لاصفًا كيف يوفّر الطاقة.', 10, makeChecks('جهزت جملة شرح قصيرة', 'أريت المجسم لعائلتي'), ['ابدأ بجملة: هذا البيت يستخدم الشمس لتوليد الطاقة.', 'اختم بسؤال يدفع المستمع للتفكير.']),
  ],
}

const maker: IdeaAnalysis = {
  key: 'maker',
  title: 'ابتكاري الجديد',
  category: 'ابتكار',
  summary: 'مشروع يدوي ممتع يحوّل فكرتك إلى شيء يمكن لمسه ومشاركته.',
  image: asset('/assets/robot.png'),
  durationLabel: '٣٥ دقيقة',
  durationMinutes: 35,
  missingTools: ['paper-color', 'glue'],
  skills: ['ابتكار', 'تنفيذ', 'عرض'],
  badgeHint: 'المخترع الصغير',
  safetyNote: 'المدة تقديرية، واطلب مساعدة شخص بالغ عند استخدام المقص أو الأدوات الحادة.',
  why: 'فكرتك صالحة للتحويل إلى نموذج ملموس، وسنبدأ بأبسط نسخة ممكنة.',
  steps: [
    makeStep('m1', 'ارسم فكرتك', 'حوّل الفكرة إلى رسم بسيط يوضّح الشكل.', 5, makeChecks('رسمت الفكرة الأساسية', 'حددت أهم جزء فيها'), ['قسّم الفكرة إلى شكلين أو ثلاثة فقط.', 'اكتب بجانب الرسم ماذا تريد أن يفعل المشروع.']),
    makeStep('m2', 'جهّز الأدوات والقطع', 'اختر الخامات المناسبة واقصصها.', 10, makeChecks('جمعت الأدوات المتوفرة', 'قصصت القطع الأساسية'), ['ابدأ بالكرتون لأنه يتحمل التثبيت.', 'استبدل أي أداة ناقصة ببديل آمن.']),
    makeStep('m3', 'نفّذ الأجزاء الأساسية', 'جمّع القطع تدريجيًا وتأكد من ثباتها.', 12, makeChecks('ثبّتت الأجزاء الرئيسية', 'أضفت لمسة من تصميمي'), ['ثبّت أولًا ثم زيّن، كي لا تتلف الزينة.', 'جرب ثبات كل جزء قبل الانتقال للذي بعده.']),
    makeStep('m4', 'جرّب مشروعك وحسّنه', 'اختبر الفكرة وأصلح أصغر مشكلة تلاحظها.', 8, makeChecks('جرّبت المشروع مرة كاملة', 'أجريت تحسينًا واحدًا على الأقل'), ['لاحظ أكثر جزء يتحرك أو يتغير، وابدأ به.', 'اطلب رأي شخص آخر بلطف.']),
  ],
}

const templates = [rocket, robot, garden, home, maker]

export function analyzeIdea(text: string, method: 'text' | 'voice' | 'image', imageName?: string): IdeaAnalysis {
  const normalized = text.replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').trim()
  let template = maker
  if (/صاروخ|فضاء|طيران|يطير|طياره|مركبه/.test(normalized)) template = rocket
  else if (/روبوت|الي|ترتيب|مساعد ذكي|برمجه/.test(normalized)) template = robot
  else if (/حديقه|نبات|زرع|بذور|بيئه|اصيص|اخضر/.test(normalized)) template = garden
  else if (/بيت|منزل|غرفه|طاقه|شمس|كهرباء|لمبه/.test(normalized)) template = home

  const cleaned = text.trim()
  const shortFallback =
    cleaned.length > 3
      ? cleaned.replace(/^(أريد|اريد|أحب|ودي|نفسي)\s*(أن|ان)?\s*/, '').split(/\s+/).slice(0, 4).join(' ')
      : ''

  return {
    ...template,
    title: template === maker && shortFallback.length > 3 ? `فكرة ${shortFallback}` : template.title,
    image: method === 'image' && imageName ? imageName : template.image,
    steps: template.steps.map((s) => ({ ...s, done: false, checks: s.checks.map((c) => ({ ...c, done: false })) })),
  }
}

export function localImageForUpload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('تعذّر قراءة الصورة'))
    reader.readAsDataURL(file)
  })
}

export function generateCode(classes: { grade: string }[], index: number) {
  const base = 1000 + Math.floor(Math.random() * 8999)
  return `MLM-${base}`
}
