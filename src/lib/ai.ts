import { asset } from './asset'
import { makeChecks, makeStep } from '../data'
import type { IdeaAnalysis } from './ideas'
import type { ProjectStep } from '../types'

const AI_ENDPOINT = 'https://text.pollinations.ai/openai'
const AI_MODEL = 'openai-fast'
const COOLDOWN_KEY = 'malmoos-ai-cooldown'
const COOLDOWN_AFTER_REPLY = 46
const MAX_WAIT_SECONDS = 58
const REQUEST_TIMEOUT_MS = 50000

const TOOL_IDS = ['paper-color', 'glue', 'tape', 'cardboard', 'scissors', 'crayons', 'paper-white', 'pencil']
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const FALLBACK_SAFETY = 'نفّذ المشروع على طاولة مرتبة، واطلب مساعدة شخص بالغ عند استخدام المقص أو الأدوات الحادة.'

export type AiErrorCode = 'rate' | 'network' | 'parse' | 'server'

export class AiError extends Error {
  code: AiErrorCode
  retryAfter: number

  constructor(code: AiErrorCode, retryAfter = 0) {
    super(code)
    this.name = 'AiError'
    this.code = code
    this.retryAfter = retryAfter
  }
}

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)])
}

export function aiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AiError && err.code === 'rate') {
    return `المساعد الذكي مشغول لحظيًا — جرّب مرة أخرى بعد ${toArabicDigits(Math.max(err.retryAfter, 5))} ثانية.`
  }
  return fallback
}

export function aiCooldownLeft(): number {
  try {
    const until = Number(localStorage.getItem(COOLDOWN_KEY) ?? 0)
    return Math.max(0, Math.ceil((until - Date.now()) / 1000))
  } catch {
    return 0
  }
}

function setCooldown(seconds: number) {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now() + seconds * 1000))
  } catch {
    /* التخزين غير متاح */
  }
}

interface ChatMessage {
  role: 'system' | 'user'
  content: string
}

interface ChatOptions {
  maxWaitSeconds?: number
  onWait?: (secondsLeft: number) => void
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

async function waitSeconds(total: number, onWait?: (secondsLeft: number) => void) {
  for (let s = Math.ceil(total); s > 0; s--) {
    onWait?.(s)
    await sleep(1000)
  }
  onWait?.(0)
}

async function requestOnce(messages: ChatMessage[]): Promise<string> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: 0.6,
        private: true,
        referrer: 'malmoos',
        response_format: { type: 'json_object' },
      }),
      signal: ctrl.signal,
    })
  } catch {
    throw new AiError('network')
  } finally {
    window.clearTimeout(timer)
  }

  if (!res.ok) {
    if (res.status === 402 || res.status === 429) {
      let retryAfter = Number(res.headers.get('retry-after'))
      if (!Number.isFinite(retryAfter) || retryAfter <= 0) {
        retryAfter = 0
        try {
          const text = await res.text()
          const match = text.match(/retry after (\d+)\s*s/i)
          if (match) retryAfter = Number(match[1])
        } catch {
          /* تجاهل */
        }
      }
      if (!retryAfter) retryAfter = 45
      setCooldown(retryAfter)
      throw new AiError('rate', retryAfter)
    }
    throw new AiError('server')
  }

  let data: unknown
  try {
    data = await res.json()
  } catch {
    throw new AiError('parse')
  }
  const content = (data as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new AiError('parse')
  setCooldown(COOLDOWN_AFTER_REPLY)
  return content
}

async function chat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<string> {
  const maxWait = opts.maxWaitSeconds ?? 0
  const pending = aiCooldownLeft()
  if (pending > 0) {
    if (pending > maxWait) throw new AiError('rate', pending)
    await waitSeconds(pending + 1, opts.onWait)
  }
  let attempt = 0
  for (;;) {
    attempt += 1
    try {
      return await requestOnce(messages)
    } catch (err) {
      if (err instanceof AiError && err.code === 'rate' && attempt < 3 && err.retryAfter <= maxWait) {
        await waitSeconds(err.retryAfter + 1, opts.onWait)
        continue
      }
      throw err
    }
  }
}

function parseJson<T>(raw: string): T {
  const text = raw
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end <= start) {
    console.warn('[malmoos-ai] لا يوجد JSON في الرد:', raw.slice(0, 500))
    throw new AiError('parse')
  }
  const body = text.slice(start, end + 1)
  try {
    return JSON.parse(body) as T
  } catch {
    /* جرّب تنظيفًا بسيطًا */
  }
  try {
    return JSON.parse(body.replace(/,\s*([}\]])/g, '$1')) as T
  } catch {
    console.warn('[malmoos-ai] تعذّر تحليل JSON:', body.slice(0, 700))
    throw new AiError('parse')
  }
}

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[A-Za-z][A-Za-z'’-]*/g, ' ')
    .replace(/["'«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.round(n)))
}

function imageFor(text: string): string {
  const t = text.replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  if (/صاروخ|فضا|طيران|يطير|طياره|قمر|كوكب|نجم|مركبه/.test(t)) return asset('/assets/rocket.png')
  if (/حديق|نبات|زرع|بيئ|اصيص|اخضر|زهر|طبيع|شجره/.test(t)) return asset('/assets/garden.png')
  if (/بيت|منزل|غرف|طاق|شمس|كهرب|لمب|مبن/.test(t)) return asset('/assets/smarthome.png')
  return asset('/assets/robot.png')
}

const PERSONA = `أنت «مساعد ملموس الذكي»، مساعد تربوي لطيف داخل تطبيق «ملموس» يحوّل أفكار الأطفال (7-12 سنة) إلى مشاريع يدوية ممتعة.
القواعد الثابتة:
- اكتب كل النصوص بعربية فصحى بسيطة ودافئة ومشجّعة، بجمل قصيرة، دون أي كلمات إنجليزية أو حروف لاتينية.
- المشروع يدوي وآمن تمامًا: ممنوع منعًا باتًا النار، الكهرباء، الأسلاك، البطاريات، المواد الكيميائية، الأدوات الحادة الحقيقية، أي شيء خطير.
- استخدم أدوات منزلية بسيطة ومواد معاد استخدامها.
- أعد JSON صحيحًا فقط دون أي نص إضافي.`

export interface AiPlanInput {
  idea: string
  age: number
  grade?: string
  method?: 'text' | 'voice' | 'image'
  imageData?: string
  onWait?: (secondsLeft: number) => void
}

function planPrompt(input: AiPlanInput): string {
  return `فكرة الطفل: «${input.idea}»
عمر الطفل: ${input.age} سنة${input.grade ? ` — ${input.grade}` : ''}
${input.imageData ? 'أرفق الطفل رسمة لفكرته، فاجعل الخطوات قريبة من الرسمة والصناعة اليدوية.' : ''}

أعد JSON بهذا الشكل بالضبط:
{
 "title": "اسم قصير وجذاب للمشروع (2-4 كلمات)",
 "category": "تصنيف من كلمة أو كلمتين (مثل: فضاء، روبوتات، بيئة، طاقة، فنون، علوم، هندسة)",
 "summary": "جملة أو جملتان تصفان المشروع النهائي",
 "durationMinutes": 35,
 "skills": ["مهارة", "مهارة", "مهارة"],
 "missingTools": ["paper-color"],
 "badgeHint": "اسم وسام قصير",
 "why": "جملة واحدة لماذا تناسب الخطة فكرة الطفل",
 "safetyNote": "جملة سلامة قصيرة خاصة بالمشروع",
 "steps": [
  {"title": "عنوان خطوة قصير", "description": "جملة أو جملتان تشرحان ماذا يفعل الطفل", "minutes": 8, "checks": ["عبارة تحقق قصيرة تبدأ بفعل ماضٍ مثل: رسمت الفكرة الأساسية", "عبارة تحقق ثانية"], "hints": ["تلميح لطيف يوجّه الطفل دون إعطاء الحل جاهزًا", "تلميح ثانٍ"]}
 ]
}
الشروط:
- steps: من 3 إلى 4 خطوات عملية مرتبة من البداية حتى النتيجة النهائية، لا تضف خطوة للعرض أو التقديم، ومجموع minutes قريب من durationMinutes.
- checks: من 2 إلى 3 عبارات تحقق قصيرة لكل خطوة.
- hints: من 2 إلى 3 تلميحات لطيفة لكل خطوة.
- missingTools: اختر فقط من هذه المعرفات ما قد لا يتوفر غالبًا في البيت: "paper-color" (ورق ملون)، "glue" (صمغ)، "tape" (شريط لاصق)، "cardboard" (كرتون)، "scissors" (مقص أطفال)، "crayons" (ألوان شمعية)، "paper-white" (ورق أبيض)، "pencil" (قلم رصاص).`
}

function normalizeSteps(raw: unknown): ProjectStep[] {
  const list = Array.isArray(raw) ? raw : []
  const steps: ProjectStep[] = []
  list.slice(0, 4).forEach((item, index) => {
    const s = (item ?? {}) as Record<string, unknown>
    const title = clean(s.title, 48) || `الخطوة ${toArabicDigits(index + 1)}`
    const description = clean(s.description, 160) || 'نفّذ هذه الخطوة بهدوء ثم علّم عليها.'
    const minutes = clampNumber(s.minutes, 2, 20, 8)
    const checks = (Array.isArray(s.checks) ? s.checks : []).map((c) => clean(c, 70)).filter(Boolean).slice(0, 3)
    if (checks.length === 0) checks.push('نفّذت هذه الخطوة حتى النهاية')
    if (checks.length < 2) checks.push('راجعت عملي وتأكدت أنه مرتب')
    const hints = (Array.isArray(s.hints) ? s.hints : []).map((h) => clean(h, 150)).filter(Boolean).slice(0, 3)
    if (hints.length === 0) hints.push('خذ نفسًا، رتّب أدواتك أمامك، وابدأ بأصغر جزء في هذه الخطوة.')
    steps.push(makeStep(`ai-${index + 1}`, title, description, minutes, makeChecks(...checks), hints))
  })
  return steps
}

function normalizePlan(raw: Record<string, unknown>, input: AiPlanInput): IdeaAnalysis {
  const steps = normalizeSteps(raw.steps)
  if (steps.length < 3) {
    console.warn('[malmoos-ai] خطة غير مكتملة، عدد الخطوات:', steps.length)
    throw new AiError('parse')
  }

  const sumMinutes = steps.reduce((total, s) => total + s.minutes, 0)
  const durationMinutes = clampNumber(raw.durationMinutes, 15, 90, sumMinutes)
  const title = clean(raw.title, 42) || 'مشروعي الجديد'
  const category = clean(raw.category, 20) || 'ابتكار'
  const summary = clean(raw.summary, 170) || 'مشروع يدوي ممتع مستوحى من فكرتك.'
  const why = clean(raw.why, 150) || 'لأنها تقسم فكرتك إلى خطوات صغيرة يمكن تنفيذها بأدوات البيت.'
  const safety = clean(raw.safetyNote, 120)
  const skills = (Array.isArray(raw.skills) ? raw.skills : []).map((s) => clean(s, 20)).filter(Boolean).slice(0, 3)
  const missingTools = (Array.isArray(raw.missingTools) ? raw.missingTools : [])
    .map((t) => (typeof t === 'string' ? t.trim() : ''))
    .filter((t, i, arr) => TOOL_IDS.includes(t) && arr.indexOf(t) === i)
    .slice(0, 4)

  return {
    key: 'ai',
    source: 'ai',
    title,
    category,
    summary,
    image: input.imageData && input.method === 'image' ? input.imageData : imageFor(`${title} ${category} ${input.idea}`),
    durationLabel: `${toArabicDigits(durationMinutes)} دقيقة`,
    durationMinutes,
    steps,
    missingTools,
    skills: skills.length ? skills : ['ابتكار', 'تنفيذ', 'تركيز'],
    badgeHint: clean(raw.badgeHint, 24) || 'المخترع الصغير',
    safetyNote: safety ? `${safety} ${FALLBACK_SAFETY}` : FALLBACK_SAFETY,
    why,
  }
}

export async function aiGeneratePlan(input: AiPlanInput): Promise<IdeaAnalysis> {
  const raw = await chat(
    [
      { role: 'system', content: PERSONA },
      { role: 'user', content: planPrompt(input) },
    ],
    { maxWaitSeconds: MAX_WAIT_SECONDS, onWait: input.onWait },
  )
  return normalizePlan(parseJson<Record<string, unknown>>(raw), input)
}

export interface AiIdeasInput {
  age: number
  grade?: string
  interest?: string
}

export async function aiSuggestIdeas(input: AiIdeasInput): Promise<string[]> {
  const prompt = `اقترح 3 أفكار مشاريع يدوية ممتعة وآمنة يمكن تنفيذها في البيت، لطفل عمره ${input.age} سنة${input.grade ? ` (${input.grade})` : ''}.
${input.interest ? `اهتمام الطفل أو كلماته: «${input.interest}». اجعل الأفكار قريبة من هذا الاهتمام.` : 'نوّع الأفكار بين الفضاء والروبوتات والبيئة والطاقة والفنون.'}
كل فكرة جملة قصيرة من 6 إلى 12 كلمة تبدأ بـ «أريد أن أصنع...» وتصف شيئًا ملموسًا يصنعه الطفل بيديه.
أعد JSON بهذا الشكل فقط: {"ideas": ["...", "...", "..."]}`
  const raw = await chat(
    [
      { role: 'system', content: PERSONA },
      { role: 'user', content: prompt },
    ],
    { maxWaitSeconds: 0 },
  )
  const data = parseJson<{ ideas?: unknown }>(raw)
  const ideas = (Array.isArray(data.ideas) ? data.ideas : [])
    .map((idea) => clean(idea, 120))
    .filter((idea, i, arr) => idea.length >= 8 && arr.indexOf(idea) === i)
    .slice(0, 3)
  if (!ideas.length) throw new AiError('parse')
  return ideas
}

export interface AiHintInput {
  projectTitle: string
  stepTitle: string
  stepDescription: string
  age: number
  problem?: string
  previousHints?: string[]
  onWait?: (secondsLeft: number) => void
}

const HINT_PERSONA = `أنت «مساعد ملموس الذكي»، مساعد تربوي لطيف داخل تطبيق «ملموس» يرافق الأطفال (7-12 سنة) أثناء تنفيذ مشاريعهم اليدوية.
القواعد الثابتة:
- مهمتك تلميح واحد قصير جدًا (جملتان كحد أقصى): لا تعطِ الحل جاهزًا أبدًا، بل اقترح تجربة صغيرة أو سؤالًا يفتح تفكير الطفل.
- اكتب بعربية فصحى بسيطة ودافئة ومشجّعة، دون أي كلمات إنجليزية.
- إن ذكر الطفل شيئًا خطيرًا (نار، كهرباء، أسلاك، مواد كيميائية، أداة حادة) فانصحه بالتوقف فورًا وطلب مساعدة شخص بالغ، دون أي تفاصيل أخرى.
- إن كانت المشكلة غير واضحة، اطرح عليه سؤالًا صغيرًا يساعده على وصفها.
- أعد JSON صحيحًا فقط بهذا الشكل: {"hint": "..."}`

export async function aiHint(input: AiHintInput): Promise<string> {
  const previous = (input.previousHints ?? []).filter(Boolean)
  const prompt = `المشروع: «${input.projectTitle}»
الخطوة الحالية: «${input.stepTitle}» — ${input.stepDescription}
عمر الطفل: ${input.age} سنة
${input.problem ? `المشكلة التي واجهها: «${input.problem}»` : 'الطفل لم يكتب مشكلة محددة، لكنه توقف عند هذه الخطوة ويحتاج تلميحًا لتكملتها.'}
${previous.length ? `تلميحات قرأها سابقًا (لا تكررها):\n- ${previous.join('\n- ')}\n` : ''}اكتب تلميحًا جديدًا مختلفًا عما قرأه، خطوة صغيرة واحدة يستطيع تجربتها الآن.`
  const raw = await chat(
    [
      { role: 'system', content: HINT_PERSONA },
      { role: 'user', content: prompt },
    ],
    { maxWaitSeconds: MAX_WAIT_SECONDS, onWait: input.onWait },
  )
  const data = parseJson<{ hint?: unknown }>(raw)
  const hint = clean(data.hint, 260)
  if (hint.length < 8) throw new AiError('parse')
  return hint
}
