import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Heart,
  ImagePlus,
  Lightbulb,
  MessageCircleQuestion,
  PartyPopper,
  Play,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Sparkles,
  Star,
  TreePine,
  Upload,
  Wrench,
} from 'lucide-react'
import { useStore } from '../store'
import { localImageForUpload } from '../lib/ideas'
import { aiErrorMessage, aiHint, toArabicDigits } from '../lib/ai'
import { EmptyState, PageHero, Sparkles as SparkleDots, StarBurst, useToast } from '../components/ui'

export function ProjectExecution() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { state, updateProject, completeProject } = useStore()
  const project = state.projects.find((p) => p.id === projectId)

  const [phase, setPhase] = useState<'execute' | 'capture' | 'celebrate'>('execute')
  const [hintOpen, setHintOpen] = useState(false)
  const [hintIndex, setHintIndex] = useState(0)
  const [problem, setProblem] = useState('')
  const [problemDraft, setProblemDraft] = useState('')
  const [aiHintText, setAiHintText] = useState('')
  const [aiHintLoading, setAiHintLoading] = useState(false)
  const [aiWait, setAiWait] = useState(0)
  const [title, setTitle] = useState('')
  const [learned, setLearned] = useState('')
  const [duration, setDuration] = useState('40')
  const [preview, setPreview] = useState('')
  const [formError, setFormError] = useState('')
  const [finalData, setFinalData] = useState<{ title: string; image: string; minutes: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setPhase('execute')
    setHintOpen(false)
    setHintIndex(0)
    setProblem('')
    setProblemDraft('')
    setAiHintText('')
    setAiHintLoading(false)
    setAiWait(0)
    setFormError('')
    setFinalData(null)
  }, [projectId])

  useEffect(() => {
    if (!project) return
    setTitle(project.title)
    setLearned(project.learned ?? '')
    setDuration(String(project.durationMinutes))
    setPreview(project.image)
  }, [projectId, project?.id])

  if (!project) {
    return (
      <EmptyState
        title="لم نجد هذا المشروع"
        text="ربما تم حذفه أو أن الرابط غير صحيح."
        action={<Link to="/child/projects" className="btn btn-primary">العودة إلى مشاريعي</Link>}
      />
    )
  }

  if (phase === 'celebrate') {
    const image = finalData?.image ?? preview ?? project.image
    const finalTitle = finalData?.title ?? title ?? project.title
    const minutes = finalData?.minutes ?? Number(duration) ?? project.durationMinutes
    return (
      <div className="celebrate-screen">
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => <i key={i} className={`c${i % 5}`} style={{ right: `${(i * 5.3 + 3) % 100}%`, animationDelay: `${(i % 6) * 0.4}s` }} />)}
        </div>
        <div className="celebrate-card card">
          <span className="sticker sticker-lime"><PartyPopper size={14} /> تم الإنجاز</span>
          <StarBurst size={78} tone="gold" />
          <h1>مبروك يا مبدع!</h1>
          <p className="celebrate-sub">حوّلت فكرتك إلى شيء حقيقي يمكنك أن تفخر به.</p>
          <div className="celebrate-art">
            <span className="celebrate-ring" aria-hidden="true" />
            <img src={image} alt={finalTitle} />
            <SparkleDots />
          </div>
          <h2 className="celebrate-title">{finalTitle}</h2>
          <div className="celebrate-stats">
            <div className="mini-stat tone-lime">
              <strong>{project.steps.length} خطوات</strong>
              <span>تمّت بنجاح</span>
            </div>
            <div className="mini-stat tone-blush">
              <strong>{minutes} دقيقة</strong>
              <span>وقت التنفيذ خارج الشاشة</span>
            </div>
          </div>
          <div className="award-banner">
            <span className="award-star"><Star size={26} fill="currentColor" /></span>
            <div>
              <small>وسام الإنجاز</small>
              <strong>المخترع الصغير</strong>
            </div>
            <Rocket size={26} />
          </div>
          <div className="privacy-note soft">
            <Heart size={18} />
            <p>أرسلنا إشعارًا لعائلتك لتشاركك الفرحة. مشروعك محفوظ في معرضك الخاص ولن يظهر للمدرسة إلا إذا اخترت كتابة قصته.</p>
          </div>
          <div className="celebrate-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate(`/child/tree/${project.id}`)}>
              <TreePine size={19} /> اذهب إلى شجرة إنجازاتي
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/child')}>العودة للرئيسية</button>
          </div>
        </div>
      </div>
    )
  }

  if (project.status === 'completed') {
    return <Navigate to={`/child/tree/${project.id}`} replace />
  }

  const safeIndex = Math.min(project.currentStep, project.steps.length - 1)
  const step = project.steps[safeIndex]
  const allChecked = step.checks.every((c) => c.done)
  const doneSteps = project.steps.filter((s) => s.done).length
  const pct = Math.round((doneSteps / project.steps.length) * 100)
  const isLast = safeIndex === project.steps.length - 1

  const toggleCheck = (checkIndex: number) => {
    updateProject(project.id, (p) => ({
      ...p,
      steps: p.steps.map((s, si) =>
        si === safeIndex ? { ...s, checks: s.checks.map((c, ci) => (ci === checkIndex ? { ...c, done: !c.done } : c)) } : s,
      ),
    }))
  }

  const finishStep = () => {
    if (!allChecked) return
    if (isLast) {
      updateProject(project.id, (p) => ({
        ...p,
        steps: p.steps.map((s, i) => (i === safeIndex ? { ...s, done: true, checks: s.checks.map((c) => ({ ...c, done: true })) } : s)),
      }))
      setPhase('capture')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    updateProject(project.id, (p) => ({
      ...p,
      currentStep: safeIndex + 1,
      steps: p.steps.map((s, i) => (i === safeIndex ? { ...s, done: true, checks: s.checks.map((c) => ({ ...c, done: true })) } : s)),
    }))
    setHintOpen(false)
    setHintIndex(0)
    setProblem('')
    setAiHintText('')
    toast(`رائع! أنجزت الخطوة ${safeIndex + 1}. لنكمل الخطوة التالية.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const nextHint = () => {
    const count = step.hints.length
    if (hintIndex >= count - 1) {
      setHintIndex(0)
      toast('أعدنا لك أول تلميح. جرّب خطوة صغيرة الآن ثم عد!', 'info')
    } else {
      setHintIndex(hintIndex + 1)
    }
  }

  const askAiHint = async (problemText: string) => {
    if (aiHintLoading) return
    setAiHintLoading(true)
    setAiWait(0)
    try {
      const hint = await aiHint({
        projectTitle: project.title,
        stepTitle: step.title,
        stepDescription: step.description,
        problem: problemText.trim() || undefined,
        age: state.children.find((c) => c.id === project.childId)?.age ?? 9,
        previousHints: [...step.hints, ...(aiHintText ? [aiHintText] : [])],
        onWait: setAiWait,
      })
      setAiHintText(hint)
    } catch (err) {
      toast(aiErrorMessage(err, 'المساعد الذكي غير متاح الآن؛ جرّب التلميحات الجاهزة بالأعلى.'), 'info')
    } finally {
      setAiWait(0)
      setAiHintLoading(false)
    }
  }

  const submitProblem = () => {
    const text = problemDraft.trim()
    if (!text) return
    setProblem(text)
    setProblemDraft('')
    askAiHint(text)
  }

  const onUpload = async (file?: File) => {
    if (!file) return
    try {
      const data = await localImageForUpload(file)
      setPreview(data)
      toast('رائعة! هذه صورة إنجازك.')
    } catch {
      toast('تعذّر قراءة الصورة، جرّب صورة أخرى.', 'info')
    }
  }

  const openCapture = () => setPhase('capture')

  const submitCapture = () => {
    if (!title.trim()) {
      setFormError('اكتب اسمًا لمشروعك.')
      return
    }
    if (learned.trim().length < 5) {
      setFormError('شاركنا ماذا تعلّمت — جملة واحدة تكفي.')
      return
    }
    const mins = Number(duration)
    if (!mins || mins < 5) {
      setFormError('أدخل مدة تنفيذ تقديرية (٥ دقائق على الأقل).')
      return
    }
    setFormError('')
    setFinalData({ title: title.trim(), image: preview || project.image, minutes: mins })
    completeProject(project.id, { title: title.trim(), learned: learned.trim(), durationMinutes: mins, image: preview || project.image })
    setPhase('celebrate')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (phase === 'capture') {
    return (
      <div className="capture-page">
        <div className="wizard-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setPhase('execute')}>
            <ArrowRight size={16} /> لم أنتهِ بعد
          </button>
          <div className="wizard-title">
            <span className="eyebrow">الخطوة الأخيرة</span>
            <h1>صوّر إنجازك يا مبدع!</h1>
          </div>
          <span className="step-pill">٤ من ٤ خطوات</span>
        </div>

        <div className="capture-grid">
          <section className="capture-photo-card card">
            <div className="capture-photo">
              <img src={preview || project.image} alt={title || project.title} />
              <span className="photo-ribbon"><Camera size={14} /> صورة مشروعي النهائي</span>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0])} />
              <button className="btn btn-paper btn-sm photo-change" onClick={() => fileRef.current?.click()}>
                <ImagePlus size={16} /> تغيير الصورة
              </button>
            </div>
            <div className="capture-photo-side">
              <span className="sticker sticker-lime"><Sparkles size={13} /> لقطة تستحق الفخر</span>
              <h2>{(title || project.title).trim() || 'إنجازي الجديد'}</h2>
              <p>{project.summary}</p>
              <div className="capture-tips">
                <span><Check size={14} /> صوّر المشروع من الجهة الأوضح</span>
                <span><Check size={14} /> أضف خلفية مرتبة إن استطعت</span>
                <span><Check size={14} /> لا تُظهر وجهك أو معلوماتك الشخصية</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Upload size={16} /> ارفع صورة من جهازك</button>
            </div>
          </section>

          <section className="capture-form-card card">
            <div className="card-heading">
              <span className="eyebrow">بطاقة الإنجاز</span>
              <h2>احكِ لنا عن مشروعك</h2>
            </div>
            <div className="form-stack">
              <label className="field">
                <span>اسم المشروع</span>
                <div className="input-wrap">
                  <Rocket size={18} />
                  <input value={title} onChange={(e) => { setTitle(e.target.value); setFormError('') }} placeholder="مثال: صاروخي الأول" maxLength={60} />
                </div>
              </label>
              <label className="field">
                <span>ماذا تعلّمت؟</span>
                <textarea rows={3} value={learned} onChange={(e) => { setLearned(e.target.value); setFormError('') }} placeholder="مثال: تعلمت كيف أستبدل الأدوات وأصنع مجسمًا بنفسي." maxLength={220} />
                <small className="counter">{learned.length} / 220</small>
              </label>
              <label className="field">
                <span>مدة العمل خارج الشاشة (تقدير الطفل)</span>
                <div className="input-wrap duration-input">
                  <Clock3 size={18} />
                  <input type="number" min={5} max={300} value={duration} onChange={(e) => { setDuration(e.target.value); setFormError('') }} />
                  <span>دقيقة</span>
                </div>
              </label>
              {formError && <p className="form-error">{formError}</p>}
              <div className="privacy-note soft">
                <ShieldAlert size={18} />
                <p>تُحفظ الصورة والذكرى في معرضك الخاص وتصل لعائلتك فقط. لا تنتقل إلى الجريدة المدرسية تلقائيًا.</p>
              </div>
              <button className="btn btn-primary btn-lg btn-block" onClick={submitCapture}>
                إنهاء المشروع وإرسال الإشعار للعائلة <ArrowLeft size={18} />
              </button>
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="exec-page">
      <div className="exec-top">
        <Link to="/child/projects" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> مشاريعي</Link>
        <span className="exec-brand"><Rocket size={16} /> الخطوة {safeIndex + 1} من {project.steps.length}</span>
      </div>

      <div className="exec-stepper" aria-label="تقدم المشروع">
        {project.steps.map((s, i) => (
          <div key={s.id} className={`exec-step-pill ${s.done || i < safeIndex ? 'done' : ''} ${i === safeIndex ? 'active' : ''}`}>
            <span>{s.done || i < safeIndex ? <Check size={15} /> : i + 1}</span>
            <small>{s.title}</small>
          </div>
        ))}
      </div>

      <section className="exec-hero">
        <span className="sticker sticker-dark"><Play size={13} fill="currentColor" /> حان وقت التنفيذ خارج الشاشة</span>
        <h1>الخطوة {safeIndex + 1}: {step.title}</h1>
        <p>نفّذ الخطوة بيديك على راحتك، ثم عُد إلى التطبيق واضغط «أنهيت هذه الخطوة».</p>
        <SparkleDots className="exec-sparkles" />
      </section>

      <div className="exec-grid">
        <div className="exec-main">
          <div className="exec-project-line card">
            <img src={project.image} alt={project.title} />
            <div>
              <span className="eyebrow">{project.category} · {project.mode === 'family' ? 'مشروع عائلي' : 'عمل فردي'}</span>
              <strong>{project.title}</strong>
              <p>{step.description}</p>
            </div>
            <span className="time-pill"><Clock3 size={14} /> {step.minutes} دقائق</span>
          </div>

          <section className="exec-do-card card">
            <div className="exec-do-head">
              <div>
                <span className="eyebrow">ماذا تفعل الآن؟</span>
                <h2>خطوات هذه المرحلة</h2>
              </div>
              <span className={`check-count ${allChecked ? 'complete' : ''}`}>
                {step.checks.filter((c) => c.done).length} / {step.checks.length}
              </span>
            </div>
            <div className="exec-checks">
              {step.checks.map((c, i) => (
                <button key={i} className={`exec-check ${c.done ? 'done' : ''}`} onClick={() => toggleCheck(i)} aria-pressed={c.done}>
                  <span className="check-box">{c.done && <Check size={17} />}</span>
                  <span className="check-text">{c.text}</span>
                </button>
              ))}
            </div>

            {hintOpen && (
              <div className="hint-panel">
                <div className="hint-head">
                  <span className="hint-ic"><Lightbulb size={21} /></span>
                  <div>
                    <strong>لنفكر معًا!</strong>
                    <small>لن نعطيك الحل جاهزًا، لكننا سنقترب منه معًا خطوة صغيرة.</small>
                  </div>
                </div>
                {problem && <div className="problem-echo"><MessageCircleQuestion size={16} /> <span>المشكلة: {problem}</span></div>}
                <div className="hint-body">
                  <span className="hint-label">تلميح {hintIndex + 1}{step.hints.length > 1 ? ` من ${step.hints.length}` : ''}</span>
                  <p>{step.hints[hintIndex] ?? step.hints[0]}</p>
                </div>
                {!problem && (
                  <div className="problem-form">
                    <input
                      value={problemDraft}
                      onChange={(e) => setProblemDraft(e.target.value)}
                      placeholder="اكتب ما المشكلة التي واجهتك؟ (اختياري)"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') submitProblem()
                      }}
                    />
                    <button className="btn btn-soft btn-sm" onClick={submitProblem}>
                      شارك المشكلة
                    </button>
                  </div>
                )}

                <div className="ai-hint-box">
                  <div className="ai-hint-head">
                    <span className="ai-hint-ic"><Bot size={20} /></span>
                    <div>
                      <strong>المساعد الذكي يفكّر معك</strong>
                      <small>
                        {problem
                          ? 'قرأ مشكلتك، وسيقترح عليك تجربة صغيرة تساعدك على تجاوزها بنفسك.'
                          : 'تريد تلميحًا مخصصًا لخطوتك؟ اطلبه من المساعد الذكي في أي وقت.'}
                      </small>
                    </div>
                  </div>
                  {aiHintText && (
                    <div className="ai-hint-body">
                      <span className="hint-label ai">تلميح المساعد الذكي</span>
                      <p>{aiHintText}</p>
                    </div>
                  )}
                  <button className="btn btn-ai btn-sm" onClick={() => askAiHint(problem)} disabled={aiHintLoading}>
                    {aiHintLoading
                      ? aiWait > 0
                        ? <><RefreshCw size={16} className="spin" /> يستعد… {toArabicDigits(aiWait)} ث</>
                        : <><RefreshCw size={16} className="spin" /> المساعد الذكي يفكّر…</>
                      : aiHintText
                        ? <><RefreshCw size={16} /> تلميح ذكي آخر</>
                        : <><Sparkles size={16} /> اسأل المساعد الذكي</>}
                  </button>
                </div>

                <div className="hint-actions">
                  <button className="btn btn-soft" onClick={nextHint}><RefreshCwIcon /> أعطني تلميحًا آخر</button>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setHintOpen(false)
                      toast('ممتاز! جرّبت بنفسك ووجدت الطريق. أكمل الخطوة ثم عد إلينا.')
                    }}
                  >
                    <CheckCircle2 size={17} /> جرّبت وحلّت المشكلة!
                  </button>
                </div>
              </div>
            )}

            <div className="exec-progress">
              <div className="progress-track"><span style={{ width: `${Math.round(((doneSteps + (allChecked ? 0.5 : 0)) / project.steps.length) * 100)}%` }} /></div>
              <small>التقدم: {doneSteps} من {project.steps.length} خطوات مكتملة</small>
            </div>

            <div className="exec-actions">
              <button className="btn btn-primary btn-lg btn-block" onClick={finishStep} disabled={!allChecked}>
                {isLast ? <><Camera size={19} /> أنهيت آخر خطوة — صوّر إنجازك!</> : <>أنهيت هذه الخطوة <ArrowLeft size={19} /></>}
              </button>
              {!allChecked && <small className="exec-helper">أكمل عناصر الخطوة أعلاه أولًا، ثم اضغط هنا.</small>}
              {!hintOpen && (
                <button className="btn btn-ghost btn-lg btn-block" onClick={() => setHintOpen(true)}>
                  <MessageCircleQuestion size={19} /> واجهت مشكلة، أحتاج تلميحًا
                </button>
              )}
            </div>
          </section>

          <div className="safety-note">
            <ShieldAlert size={18} />
            <p>عند وجود مشكلة تتعلق بالسلامة، توقّف واطلب مساعدة ولي الأمر فورًا. الأدوات الحادة والمواد اللاصقة تحتاج إشراف شخص بالغ.</p>
          </div>
        </div>

        <aside className="exec-side">
          <div className="side-card project-side-preview">
            <img src={project.image} alt={project.title} />
            <span className="eyebrow">مشروعك</span>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            <div className="project-side-meta">
              <span><Clock3 size={15} /> {project.durationLabel}</span>
              <span><Wrench size={15} /> {project.tools.filter((t) => t.owned || t.altStatus === 'approved').length} أدوات</span>
            </div>
          </div>

          <div className="side-card allowed-tools-card">
            <h3>أدواتك المعتمدة</h3>
            <ul className="tool-chip-list">
              {project.tools.filter((t) => t.owned || t.altStatus === 'approved').slice(0, 6).map((t) => (
                <li key={t.id}><span>{t.icon}</span> {t.altStatus === 'approved' ? t.altName : t.name}</li>
              ))}
            </ul>
          </div>

          <div className="side-card gentle-reminder">
            <span className="reminder-ic"><Heart size={19} /></span>
            <h3>تذكير لطيف</h3>
            <p>السرعة ليست مهمة. جرّب، لاحظ، وعدّل — هذه هي طريقة المخترعين الحقيقيين.</p>
            <button className="text-btn" onClick={openCapture}>أنجزت كل الخطوات؟ اذهب لصفحة الإنجاز <ArrowLeft size={14} /></button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function RefreshCwIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 0 0-15.5-6.3L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 15.5 6.3L21 16" />
      <path d="M21 21v-5h-5" />
    </svg>
  )
}
