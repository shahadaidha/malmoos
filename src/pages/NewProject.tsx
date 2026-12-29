import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Info,
  Mic,
  PencilLine,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Type,
  User,
  Users,
  WandSparkles,
  X,
} from 'lucide-react'
import { useStore } from '../store'
import { analyzeIdea, localImageForUpload, type IdeaAnalysis } from '../lib/ideas'
import { AiError, aiCooldownLeft, aiErrorMessage, aiGeneratePlan, aiSuggestIdeas, toArabicDigits } from '../lib/ai'
import { buildTools } from '../data'
import { StarBurst, useToast } from '../components/ui'
import type { Tool } from '../types'

const wizardSteps = [
  { n: 1, label: 'فكرتك' },
  { n: 2, label: 'طريقة التنفيذ' },
  { n: 3, label: 'الأدوات والبدائل' },
  { n: 4, label: 'خطة التنفيذ' },
]

const prompts = [
  'أريد أن أصنع صاروخًا كبيرًا يطير إلى الفضاء',
  'أريد أن أصنع روبوتًا يساعدني في ترتيب مكتبي',
  'أريد أن أصنع حديقة صغيرة من العلب القديمة',
  'أريد أن أصنع بيتًا صغيرًا يعمل بالطاقة الشمسية',
]

export function NewProject() {
  const { state, addProjectFromAnalysis } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]

  const [step, setStep] = useState(1)
  const [method, setMethod] = useState<'text' | 'voice' | 'image'>('text')
  const [idea, setIdea] = useState(searchParams.get('idea') ?? '')
  const [imageData, setImageData] = useState<string | undefined>(undefined)
  const [recording, setRecording] = useState(false)
  const [recordSec, setRecordSec] = useState(0)
  const [error, setError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [aiWait, setAiWait] = useState(0)
  const [suggesting, setSuggesting] = useState(false)
  const [aiIdeas, setAiIdeas] = useState<string[]>([])
  const [ideaCooldown, setIdeaCooldown] = useState(() => aiCooldownLeft())
  const [analysis, setAnalysis] = useState<IdeaAnalysis | null>(null)
  const [mode, setMode] = useState<'family' | 'solo'>('family')
  const [familyIds, setFamilyIds] = useState<string[]>(['mom', 'dad'])
  const [tools, setTools] = useState<Tool[]>([])
  const [searchingAlt, setSearchingAlt] = useState(false)
  const [altShown, setAltShown] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!recording) return
    const t = window.setInterval(() => setRecordSec((s) => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [recording])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  useEffect(() => {
    if (ideaCooldown <= 0) return
    const t = window.setTimeout(() => setIdeaCooldown((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearTimeout(t)
  }, [ideaCooldown])

  const goStep = (n: number) => {
    if (!analysis) return
    setStep(n)
  }

  const suggestIdeas = async () => {
    if (suggesting || ideaCooldown > 0) return
    setSuggesting(true)
    try {
      const list = await aiSuggestIdeas({
        age: child.age,
        grade: child.grade,
        interest: idea.trim().length >= 3 ? idea.trim() : undefined,
      })
      setAiIdeas(list)
      setIdeaCooldown(aiCooldownLeft())
      toast('المساعد الذكي يقترح عليك هذه الأفكار — اختر ما يعجبك!')
    } catch (err) {
      if (err instanceof AiError && err.code === 'rate') setIdeaCooldown(Math.max(1, err.retryAfter))
      toast(aiErrorMessage(err, 'المساعد الذكي غير متاح الآن؛ اختر من الأفكار الجاهزة أو اكتب فكرتك بنفسك.'), 'info')
    } finally {
      setSuggesting(false)
    }
  }

  const runAnalyze = async () => {
    if (analyzing) return
    if (idea.trim().length < 5) {
      setError('احكِ لنا فكرتك بجملة أو جملتين على الأقل (٥ أحرف).')
      return
    }
    if (recording) setRecording(false)
    setError('')
    setAnalyzing(true)
    setAiWait(0)
    try {
      const result = await aiGeneratePlan({
        idea: idea.trim(),
        age: child.age,
        grade: child.grade,
        method,
        imageData: method === 'image' ? imageData : undefined,
        onWait: setAiWait,
      })
      setAnalysis(result)
      setTools(buildTools(result.missingTools))
      setAltShown(false)
      setStep(2)
      toast('المساعد الذكي جهّز لك خطة مشروعك!')
    } catch (err) {
      const result = analyzeIdea(idea, method === 'image' ? 'image' : method, imageData)
      setAnalysis(result)
      setTools(buildTools(result.missingTools))
      setAltShown(false)
      setStep(2)
      toast(aiErrorMessage(err, 'تعذّر الوصول إلى المساعد الذكي الآن، فجهّزنا لك خطة من محرك ملموس الداخلي.'), 'info')
    } finally {
      setAiWait(0)
      setAnalyzing(false)
    }
  }

  const stopRecording = () => {
    setRecording(false)
    if (idea.trim().length < 5) {
      setIdea('أريد أن أصنع صاروخًا كبيرًا يطير إلى الفضاء')
    }
    toast('حوّلنا تسجيلك إلى نص (محاكاة تجريبية). يمكنك تعديل الفكرة كما تحب.', 'info')
  }

  const startRecording = () => {
    setRecordSec(0)
    setRecording(true)
  }

  const onUpload = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast('اختر صورة بصيغة JPG أو PNG.', 'info')
      return
    }
    try {
      const data = await localImageForUpload(file)
      setImageData(data)
      toast('وصلت الرسمة! اكتب لنا ماذا تحب أن تصنع منها.')
    } catch {
      toast('تعذّر رفع الصورة، جرّب صورة أخرى.', 'info')
    }
  }

  const toggleMember = (id: string) => {
    setFamilyIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const toggleOwned = (id: string) => {
    setTools((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const owned = !t.owned
        return {
          ...t,
          owned,
          altStatus: owned ? 'none' : t.altName ? 'suggested' : 'none',
        }
      }),
    )
  }

  const searchAlternatives = () => {
    setSearchingAlt(true)
    window.setTimeout(() => {
      setSearchingAlt(false)
      setAltShown(true)
      toast('وجدنا بدائل ذكية من الأدوات المتوفرة لديك.')
    }, 650)
  }

  const setAltStatus = (id: string, approved: boolean) => {
    setTools((prev) => prev.map((t) => (t.id === id ? { ...t, altStatus: approved ? 'approved' : 'suggested' } : t)))
  }

  const missing = tools.filter((t) => !t.owned && t.altName)
  const allResolved = missing.every((t) => t.altStatus === 'approved')

  const confirmTools = () => {
    if (missing.length > 0 && !allResolved) {
      toast('اعتمد كل بديل مقترح أولًا، أو حدّث الأدوات المتوفرة لديك.', 'info')
      return
    }
    setStep(4)
  }

  const startExecution = () => {
    if (!analysis) return
    const id = addProjectFromAnalysis(analysis, mode, tools, mode === 'family' ? familyIds : [], idea.trim(), child.id)
    toast('خطتك جاهزة! حان وقت العمل بيديك.')
    navigate(`/child/project/${id}`)
  }

  return (
    <div className="wizard-page">
      <div className="wizard-head">
        <button className="btn btn-ghost btn-sm" onClick={() => (step === 1 ? navigate('/child') : setStep(step - 1))}>
          <ArrowRight size={16} /> {step === 1 ? 'العودة للرئيسية' : 'الخطوة السابقة'}
        </button>
        <div className="wizard-title">
          <span className="eyebrow">فكرة جديدة</span>
          <h1>من فكرة في بالك… إلى مشروع ملموس</h1>
        </div>
        <button className="icon-btn" onClick={() => navigate('/child')} aria-label="إغلاق المعالج">
          <X size={19} />
        </button>
      </div>

      <ol className="wizard-steps" aria-label="خطوات إنشاء المشروع">
        {wizardSteps.map((s, i) => (
          <li key={s.n} className={`${step === s.n ? 'active' : ''} ${step > s.n ? 'done' : ''}`}>
            <button
              onClick={() => {
                if (s.n === 1) setStep(1)
                else if (s.n <= 3 && analysis) setStep(s.n)
                else if (s.n === 4 && analysis && step >= 4) setStep(4)
              }}
              disabled={s.n > 1 && !analysis}
            >
              <span className="wiz-num">{step > s.n ? <Check size={16} /> : s.n}</span>
              <span className="wiz-label">{s.label}</span>
            </button>
            {i < wizardSteps.length - 1 && <i className="wiz-line" />}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <section className="wizard-card card">
          <div className="wizard-card-head">
            <div>
              <span className="sticker sticker-lime"><Sparkles size={13} /> الخطوة ١</span>
              <h2>ما الفكرة التي تدور في بالك؟</h2>
              <p>لا تحتاج أن تكون فكرة مكتملة. احكِها بطريقتك وسنساعدك على ترتيبها.</p>
            </div>
            <StarBurst size={62} tone="lime" />
          </div>

          <div className="method-tabs" role="tablist" aria-label="طريقة إدخال الفكرة">
            <button className={method === 'text' ? 'active' : ''} onClick={() => setMethod('text')} role="tab" aria-selected={method === 'text'}>
              <Type size={18} /> أكتب فكرتي
            </button>
            <button className={method === 'voice' ? 'active' : ''} onClick={() => setMethod('voice')} role="tab" aria-selected={method === 'voice'}>
              <Mic size={18} /> أسجّل صوتي
            </button>
            <button className={method === 'image' ? 'active' : ''} onClick={() => setMethod('image')} role="tab" aria-selected={method === 'image'}>
              <ImagePlus size={18} /> أرفع رسمة
            </button>
          </div>

          {method === 'voice' && (
            <div className={`voice-box ${recording ? 'recording' : ''}`}>
              <button className="voice-btn" onClick={() => (recording ? stopRecording() : startRecording())} aria-label={recording ? 'إيقاف التسجيل' : 'بدء التسجيل'}>
                {recording ? <Square size={26} fill="currentColor" /> : <Mic size={30} />}
              </button>
              <div className="voice-copy">
                <strong>{recording ? 'أسمعك… احكِ بحماس!' : recordSec > 0 ? 'التسجيل جاهز' : 'اضغط الميكروفون واحكِ فكرتك'}</strong>
                <span>
                  {recording
                    ? `جارٍ التسجيل ${String(Math.floor(recordSec / 60)).padStart(2, '0')}:${String(recordSec % 60).padStart(2, '0')}`
                    : 'التسجيل التجريبي يحوّل صوتك إلى نص يمكنك تعديله بالأسفل.'}
                </span>
              </div>
              {recording && (
                <div className="wave" aria-hidden="true">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <i key={i} style={{ animationDelay: `${i * 0.08}s` }} />
                  ))}
                </div>
              )}
            </div>
          )}

          {method === 'image' && (
            <div className="upload-row">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0])} />
              {imageData ? (
                <div className="upload-preview">
                  <img src={imageData} alt="الرسمة المرفوعة" />
                  <div>
                    <strong>وصلت رسمتك الجميلة!</strong>
                    <span>اكتب بالأسفل ماذا تريد أن تصنع منها.</span>
                    <button className="text-btn" onClick={() => fileRef.current?.click()}>تغيير الصورة</button>
                  </div>
                </div>
              ) : (
                <button className="upload-zone" onClick={() => fileRef.current?.click()}>
                  <span><ImagePlus size={24} /></span>
                  <div>
                    <strong>ارفع رسمة أو صورة لفكرتك</strong>
                    <small>PNG أو JPG — يمكنك التقاط صورة لدفترك</small>
                  </div>
                  <Plus size={20} />
                </button>
              )}
            </div>
          )}

          <label className="idea-field">
            <span>{method === 'voice' ? 'فكرتك (بعد تحويل الصوت إلى نص)' : method === 'image' ? 'ماذا تحب أن تصنع من رسمتك؟' : 'فكرتك بجملة أو جملتين'}</span>
            <textarea
              rows={4}
              value={idea}
              onChange={(e) => {
                setIdea(e.target.value)
                setError('')
              }}
              placeholder="مثال: أريد أن أصنع صاروخًا كبيرًا يطير إلى الفضاء!"
              maxLength={280}
            />
            <small className="counter">{idea.length} / 280</small>
          </label>
          {error && <p className="form-error">{error}</p>}

          <div className="prompt-row">
            <span>أو جرّب إحدى الأفكار:</span>
            {prompts.map((p) => (
              <button key={p} onClick={() => { setIdea(p); setMethod('text'); setError('') }}>{p}</button>
            ))}
          </div>

          <div className="ai-idea-box">
            <div className="ai-idea-head">
              <span className="ai-badge"><Bot size={15} /> مساعد ملموس الذكي</span>
              <p>محتار في الفكرة؟ اكتب كلمة عن شيء تحبه (مثل: قطار، فضاء، قطط) ثم دع المساعد الذكي يقترح عليك أفكارًا آمنة وجديدة.</p>
            </div>
            <div className="ai-idea-actions">
              <button className="btn btn-ai" onClick={suggestIdeas} disabled={suggesting || ideaCooldown > 0}>
                {suggesting
                  ? <><RefreshCw size={17} className="spin" /> المساعد الذكي يفكّر…</>
                  : ideaCooldown > 0
                    ? <><RefreshCw size={17} /> متاح بعد {toArabicDigits(ideaCooldown)} ث</>
                    : <><WandSparkles size={17} /> {aiIdeas.length ? 'اقترح أفكارًا أخرى' : 'اقترح لي أفكارًا'}</>}
              </button>
              {aiIdeas.length > 0 && <span className="ai-idea-hint">اختر فكرة تعجبك، ثم اضغط «حوّل فكرتي إلى خطة».</span>}
            </div>
            {aiIdeas.length > 0 && (
              <div className="ai-idea-chips">
                {aiIdeas.map((text) => (
                  <button
                    key={text}
                    className={idea === text ? 'selected' : ''}
                    onClick={() => { setIdea(text); setMethod('text'); setError('') }}
                  >
                    <Sparkles size={13} /> {text}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="wizard-actions">
            <span className="reassure"><Sparkles size={15} /> لا توجد إجابة خاطئة، فكرتك هي البداية الصحيحة.</span>
            <button className="btn btn-primary btn-lg" onClick={runAnalyze} disabled={analyzing}>
              {analyzing
                ? aiWait > 0
                  ? <><RefreshCw size={18} className="spin" /> المساعد الذكي يستعد… {toArabicDigits(aiWait)} ث</>
                  : <><RefreshCw size={18} className="spin" /> المساعد الذكي يفكّر معك…</>
                : <><Sparkles size={18} /> حوّل فكرتي إلى خطة</>}
            </button>
          </div>
        </section>
      )}

      {step === 2 && analysis && (
        <div className="wizard-two-col">
          <section className="analysis-card card">
            <div className="analysis-top">
              <div className="analysis-img">
                <img src={analysis.image} alt={analysis.title} />
                <span className="sticker sticker-dark">فهمنا فكرتك!</span>
              </div>
              <div className="analysis-copy">
                {analysis.source === 'ai'
                  ? <span className="eyebrow ai-eyebrow"><Sparkles size={13} /> خطة من مساعد ملموس الذكي</span>
                  : <span className="eyebrow">اقتراح مساعد ملموس</span>}
                <h2>{analysis.title}</h2>
                <p>{analysis.summary}</p>
                <div className="tag-row">
                  <span className="tag lime">{analysis.category}</span>
                  <span className="tag blush"><Clock3 size={13} /> {analysis.durationLabel} تقديريًا</span>
                  <span className="tag paper">{analysis.steps.length} خطوات</span>
                </div>
                <div className="why-note">
                  <Info size={17} />
                  <p><strong>لماذا فهمناها هكذا؟</strong> {analysis.why}</p>
                </div>
                <div className="skill-row">
                  {analysis.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
                </div>
              </div>
            </div>
            <button className="text-btn" onClick={() => setStep(1)}><PencilLine size={15} /> عدّل فكرتي</button>
          </section>

          <section className="mode-card-wrap card">
            <span className="sticker sticker-lime">الخطوة ٢</span>
            <h2>كيف تحب أن تنفّذ المشروع؟</h2>
            <p>اختر الطريقة الأقرب لك. يمكنك دائمًا طلب مساعدة شخص بالغ عند الحاجة.</p>
            <div className="mode-options">
              <button className={`mode-option ${mode === 'family' ? 'selected' : ''}`} onClick={() => setMode('family')}>
                <span className="mode-ic"><Users size={24} /></span>
                <div>
                  <strong>مع عائلتي</strong>
                  <small>مشاركة ممتعة، أدوات أكثر، وأوسمة عائلية خاصة.</small>
                </div>
                <span className="radio-dot" />
              </button>
              <button className={`mode-option ${mode === 'solo' ? 'selected' : ''}`} onClick={() => setMode('solo')}>
                <span className="mode-ic blush"><User size={24} /></span>
                <div>
                  <strong>بمفردي</strong>
                  <small>أعمل على فكرتي وأطلب تلميحًا من مساعد ملموس وقتما أحتاج.</small>
                </div>
                <span className="radio-dot" />
              </button>
            </div>

            {mode === 'family' ? (
              <div className="family-pick">
                <strong>من تريد أن يشاركك؟</strong>
                <div className="family-chip-grid">
                  {state.familyMembers.map((m) => {
                    const on = familyIds.includes(m.id)
                    return (
                      <button key={m.id} className={`member-pick ${on ? 'selected' : ''}`} onClick={() => toggleMember(m.id)}>
                        <span className={`member-ava ava-${m.color}`}>{m.avatar}</span>
                        <span>
                          <strong>{m.relation}</strong>
                          <small>{m.name}</small>
                        </span>
                        <span className="member-check">{on && <Check size={13} />}</span>
                      </button>
                    )
                  })}
                </div>
                <small className="field-hint">سنرسل لهم دعوة للمشاركة. من يقبل يستطيع رؤية المشروع وإرسال التشجيع.</small>
              </div>
            ) : (
              <div className="solo-note">
                <ShieldAlert size={18} />
                <p>العمل الفردي رائع أيضًا! ستحتفظ بنجومك وأوسمتك الفردية، ويمكنك مشاركة إنجازك مع عائلتك بعد الانتهاء.</p>
              </div>
            )}

            <div className="wizard-actions end">
              <button className="btn btn-primary btn-lg" onClick={() => setStep(3)}>
                التالي: جهّز أدواتك <ArrowLeft size={18} />
              </button>
            </div>
          </section>
        </div>
      )}

      {step === 3 && analysis && (
        <section className="wizard-card card">
          <div className="wizard-card-head">
            <div>
              <span className="sticker sticker-lime">الخطوة ٣</span>
              <h2>ماذا لديك في البيت؟</h2>
              <p>اختر الأدوات المتوفرة لديك. لا تحتاج لشراء شيء — سنقترح بدائل ذكية من المتوفر.</p>
            </div>
            <span className="tools-count"><strong>{tools.filter((t) => t.owned).length}</strong> / {tools.length} أداة متوفرة</span>
          </div>

          <div className="tool-grid">
            {tools.map((tool) => (
              <button key={tool.id} className={`tool-card ${tool.owned ? 'owned' : 'missing'}`} onClick={() => toggleOwned(tool.id)} aria-pressed={tool.owned}>
                <span className="tool-emoji">{tool.icon}</span>
                <span className="tool-name">{tool.name}</span>
                <span className="tool-state">{tool.owned ? <><Check size={14} /> متوفر</> : 'غير متوفر'}</span>
              </button>
            ))}
          </div>

          {missing.length === 0 ? (
            <div className="all-tools-banner">
              <span><CheckCircle2 size={22} /></span>
              <div>
                <strong>رائع! كل الأدوات متوفرة لديك</strong>
                <p>يمكنك الانتقال مباشرة إلى خطة التنفيذ.</p>
              </div>
            </div>
          ) : !altShown ? (
            <div className="alt-search-box">
              <div>
                <span className="sticker sticker-blush">تنبيه</span>
                <h3>ينقصك: {missing.map((m) => m.name).join('، ')}</h3>
                <p>هل تريد شراءها؟ لا داعي! يمكننا اقتراح بدائل منزلية آمنة من الأدوات الموجودة لديك.</p>
              </div>
              <button className="btn btn-blush btn-lg" onClick={searchAlternatives} disabled={searchingAlt}>
                {searchingAlt ? <><RefreshCw size={18} className="spin" /> نبحث لك…</> : <><Search size={18} /> ابحث لي عن بدائل</>}
              </button>
            </div>
          ) : (
            <div className="alternatives-block">
              <div className="alt-head">
                <div>
                  <span className="sticker sticker-lime"><Sparkles size={13} /> محرك البدائل الذكية</span>
                  <h3>لقينا لك بدائل مناسبة!</h3>
                  <p>اعتمد كل بديل يناسبك، وسنحدّث الخطة تلقائيًا بدون تغيير فكرتك.</p>
                </div>
                <span className="alt-progress">{missing.filter((m) => m.altStatus === 'approved').length} / {missing.length} معتمد</span>
              </div>
              <div className="alt-list">
                {missing.map((tool) => (
                  <div key={tool.id} className={`alt-card ${tool.altStatus === 'approved' ? 'approved' : ''}`}>
                    <div className="alt-swap">
                      <div className="alt-side missing-side">
                        <span className="alt-emoji">{tool.icon}</span>
                        <div><small>غير متوفر</small><strong>{tool.name}</strong></div>
                      </div>
                      <span className="alt-arrow"><ArrowLeft size={20} /></span>
                      <div className="alt-side found-side">
                        <span className="alt-emoji">✨</span>
                        <div><small>البديل المقترح</small><strong>{tool.altName}</strong></div>
                      </div>
                    </div>
                    <p className="alt-note">{tool.altNote}</p>
                    <div className="alt-foot">
                      <span className={`alt-status ${tool.altStatus}`}>
                        {tool.altStatus === 'approved' ? <><CheckCircle2 size={15} /> تم اعتماد البديل</> : 'جاهز للاعتماد'}
                      </span>
                      {tool.altStatus === 'approved' ? (
                        <button className="text-btn" onClick={() => setAltStatus(tool.id, false)}>تراجع</button>
                      ) : (
                        <button className="btn btn-primary btn-sm" onClick={() => setAltStatus(tool.id, true)}><Check size={15} /> اعتماد البديل</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="wizard-actions">
            <button className="btn btn-ghost" onClick={() => setStep(2)}><ArrowRight size={17} /> رجوع</button>
            {missing.length === 0 ? (
              <button className="btn btn-primary btn-lg" onClick={confirmTools}>اعرض خطة التنفيذ <ArrowLeft size={18} /></button>
            ) : !altShown ? (
              <button className="btn btn-primary btn-lg" disabled title="ابحث عن بدائل أولًا">تابع إلى الخطة <ArrowLeft size={18} /></button>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={confirmTools} disabled={!allResolved}>
                تأكيد البدائل وتحديث الخطة <ArrowLeft size={18} />
              </button>
            )}
          </div>
        </section>
      )}

      {step === 4 && analysis && (
        <section className="plan-layout">
          <div className="plan-main">
            <div className="plan-hero card">
              <div className="plan-hero-copy">
                <span className="sticker sticker-lime"><CheckCircle2 size={13} /> كل شيء جاهز!</span>
                <h2>خطتك لصنع «{analysis.title}»</h2>
                <p>خطوات قصيرة وآمنة باستخدام الأدوات التي اخترتها. نفّذ الخطوة على راحتك ثم عُد للتطبيق.</p>
                <div className="tag-row">
                  <span className="tag lime"><Clock3 size={13} /> {analysis.durationLabel} تقديريًا</span>
                  <span className="tag blush">{analysis.steps.length} خطوات</span>
                  <span className="tag paper">{mode === 'family' ? 'مع العائلة' : 'بمفردي'}</span>
                </div>
              </div>
              <div className="plan-hero-art"><img src={analysis.image} alt={analysis.title} /></div>
            </div>

            <div className="plan-steps-card card">
              <h3>خطوات المشروع</h3>
              <ol className="plan-steps">
                {analysis.steps.map((s, i) => (
                  <li key={s.id}>
                    <span className="plan-num">{i + 1}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.description}</p>
                      <small><Clock3 size={13} /> {s.minutes} دقائق</small>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="plan-side">
            <div className="plan-side-card card">
              <h3>الأدوات المعتمدة</h3>
              <ul className="approved-tools-list">
                {tools.filter((t) => t.owned || t.altStatus === 'approved').map((t) => (
                  <li key={t.id}>
                    <span className="check-dot"><Check size={13} /></span>
                    <div>
                      <strong>{t.altStatus === 'approved' ? t.altName : t.name}</strong>
                      <small>{t.altStatus === 'approved' ? `بديل عن ${t.name}` : 'متوفر لديك'}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {missing.some((m) => m.altStatus === 'approved') && (
              <div className="plan-side-card adjust-card">
                <h3>كيف تغيّرت الخطة؟</h3>
                <ul>
                  {missing.filter((m) => m.altStatus === 'approved').map((m) => (
                    <li key={m.id}><strong>{m.altName}</strong> بدل {m.name}، مع تثبيت الأجزاء جيدًا.</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="safety-note">
              <ShieldAlert size={18} />
              <p>{analysis.safetyNote} اطلب مساعدة شخص بالغ عند الحاجة، وتوقّف إذا شعرت بأي خطر.</p>
            </div>

            <button className="btn btn-primary btn-lg btn-block" onClick={startExecution}>
              <Play size={19} fill="currentColor" /> ابدأ التنفيذ
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => setStep(3)}>تعديل الأدوات</button>
          </aside>
        </section>
      )}
    </div>
  )
}
