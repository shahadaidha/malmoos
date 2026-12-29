import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  FilePenLine,
  ImagePlus,
  Lock,
  PartyPopper,
  PenLine,
  RefreshCw,
  School,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
} from 'lucide-react'
import { useStore } from '../store'
import { localImageForUpload } from '../lib/ideas'
import { EmptyState, Sparkles as SparkleDots, StarBurst, useToast } from '../components/ui'
import type { Article } from '../types'

const storySkills = ['ابتكار', 'حل المشكلات', 'تعاون', 'استدامة', 'طاقة', 'هندسة', 'فنون', 'عرض']

const pipeline = [
  { n: 1, title: 'اكتب القصة', desc: 'عنوان، صور، وما تعلمته.' },
  { n: 2, title: 'موافقة ولي الأمر', desc: 'يراجع المحتوى قبل إرساله.' },
  { n: 3, title: 'مراجعة المعلم', desc: 'يتأكد من المناسبة والجودة.' },
  { n: 4, title: 'النشر في الجريدة', desc: 'تصل قصتك لزملائك برمزك.' },
]

export function StoryWriter() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { state, submitStory } = useStore()
  const project = state.projects.find((p) => p.id === projectId)
  const child = state.children.find((c) => c.id === project?.childId)
  const existing = state.articles.find((a) => a.projectId === projectId && a.childId === project?.childId)

  const [title, setTitle] = useState(project?.title ?? '')
  const [body, setBody] = useState('')
  const [learned, setLearned] = useState(project?.learned ?? '')
  const [image, setImage] = useState(project?.image ?? '')
  const [skills, setSkills] = useState<string[]>(['ابتكار'])
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!project) return
    setTitle(existing?.title ?? project.title)
    setBody(existing?.body ?? '')
    setLearned(existing?.learned ?? project.learned ?? '')
    setImage(existing?.image ?? project.image)
    setSkills(existing?.skills ?? ['ابتكار'])
    setError('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  if (!project) {
    return (
      <EmptyState
        title="لم نجد المشروع"
        text="اختر مشروعًا مكتملًا من شجرتك لتكتب قصته."
        action={<Link to="/child/tree" className="btn btn-primary"><TreePine size={17} /> شجرة إنجازاتي</Link>}
      />
    )
  }

  if (existing?.status === 'published') {
    return <Navigate to={`/child/published/${existing.id}`} replace />
  }

  const backLink = `/child/tree/${project.id}`

  if (project.status !== 'completed') {
    return (
      <div className="story-locked card">
        <span className="locked-ic"><Lock size={28} /></span>
        <h2>أكمل مشروعك أولًا، ثم احكِ قصته!</h2>
        <p>القصة الجيدة تبدأ بإنجاز حقيقي. أكمل الخطوات المتبقية من «{project.title}» ثم عد إلى هنا.</p>
        <Link to={`/child/project/${project.id}`} className="btn btn-primary"><RefreshCw size={17} /> أكمل المشروع</Link>
      </div>
    )
  }

  if (!child?.linkedToSchool) {
    return (
      <div className="story-locked card">
        <span className="locked-ic blush"><School size={28} /></span>
        <h2>اربط حسابك بمدرستك أولًا</h2>
        <p>الجريدة المدرسية مساحة خاصة بطلاب المدرسة. اطلب من ولي أمرك ربط حسابك من «مساحة ولي الأمر ← ربط المدرسة» باستخدام رمز الانضمام.</p>
        <div className="row-gap center">
          <button className="btn btn-primary" onClick={() => navigate('/family/link-school')}>فتح صفحة ربط المدرسة</button>
          <Link to={backLink} className="btn btn-ghost">العودة إلى إنجازي</Link>
        </div>
      </div>
    )
  }

  const toggleSkill = (s: string) => setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))

  const onUpload = async (file?: File) => {
    if (!file) return
    try {
      setImage(await localImageForUpload(file))
      toast('تم تحديث صورة المشروع.')
    } catch {
      toast('تعذّر قراءة الصورة.', 'info')
    }
  }

  const save = (asDraft: boolean) => {
    if (!title.trim()) {
      setError('أضف عنوانًا جذابًا لقصتك.')
      return
    }
    if (!asDraft) {
      if (body.trim().length < 30) {
        setError('اكتب حكاية مشروعك في ٣٠ حرفًا على الأقل: الفكرة، الخطوات، وأصعب لحظة.')
        return
      }
      if (learned.trim().length < 5) {
        setError('أخبرنا ماذا تعلّمت من المشروع.')
        return
      }
      if (skills.length === 0) {
        setError('اختر مهارة واحدة على الأقل تعلمتها.')
        return
      }
    }
    setError('')
    const id = submitStory({
      projectId: project.id,
      childId: project.childId,
      childName: child.name,
      className: child.className,
      title: title.trim(),
      body: body.trim(),
      learned: learned.trim(),
      image,
      skills,
      asDraft,
    })
    toast(asDraft ? 'حفظنا مسودتك. يمكنك متابعتها في أي وقت.' : 'أرسلنا قصتك لولي أمرك للموافقة قبل وصولها للمعلم.')
    navigate(`/child/published/${id}`)
  }

  return (
    <div className="story-page">
      <div className="inline-top">
        <Link to={backLink} className="btn btn-ghost btn-sm"><ArrowRight size={16} /> صفحة الإنجاز</Link>
        <span className="step-pill"><PenLine size={13} /> الخطوة ١ من ٤: كتابة القصة</span>
      </div>

      <div className="story-heading">
        <div>
          <span className="eyebrow">جريدة المدرسة</span>
          <h1>اكتب قصة مشروعك</h1>
          <p>شاركنا فكرتك وتجربتك، لعل قصتك تكون الشرارة التي تلهم صديقًا في الفصل.</p>
        </div>
        <StarBurst size={64} tone="lime" />
      </div>

      {existing?.status === 'changes_requested' && existing.teacherNote && (
        <div className="review-feedback-banner">
          <FilePenLine size={20} />
          <div>
            <strong>ملاحظة قبل النشر</strong>
            <p>{existing.teacherNote}</p>
          </div>
        </div>
      )}

      <div className="story-grid">
        <section className="story-form-card card">
          <label className="field story-title-field">
            <span><Star size={15} fill="currentColor" /> عنوان المشروع</span>
            <input value={title} onChange={(e) => { setTitle(e.target.value); setError('') }} placeholder="مثال: صاروخي الأول" maxLength={70} />
          </label>

          <label className="field">
            <span><BookOpen size={15} /> قصة المشروع <small>· ابدأ بالفكرة، ثم الخطوات، ثم أصعب لحظة تجاوزتها</small></span>
            <textarea rows={7} value={body} onChange={(e) => { setBody(e.target.value); setError('') }} placeholder="أردت أن أصنع… في البداية فكرت أن… ثم واجهت… وعندما جرّبت…" maxLength={360} />
            <small className="counter">{body.length} / 360</small>
          </label>

          <label className="field">
            <span><Sparkles size={15} /> ماذا تعلّمت؟</span>
            <textarea rows={3} value={learned} onChange={(e) => { setLearned(e.target.value); setError('') }} placeholder="تعلّمت كيف أستبدل الأدوات وأصنع مجسمًا بنفسي دون أن أستسلم." maxLength={220} />
            <small className="counter">{learned.length} / 220</small>
          </label>

          <div className="field">
            <span><Star size={15} /> المهارات التي تدرّبت عليها</span>
            <div className="chip-select">
              {storySkills.map((s) => (
                <button type="button" key={s} className={`pick-chip ${skills.includes(s) ? 'selected' : ''}`} onClick={() => toggleSkill(s)}>
                  {skills.includes(s) && <Check size={13} />} {s}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="privacy-note soft">
            <ShieldCheck size={18} />
            <p><strong>خصوصية وأمان:</strong> تُرسَل قصتك لولي أمرك أولًا للموافقة، ثم لمعلمك للمراجعة. تبقى تعليقات أسرتك ونجوم التشجيع في معرضك الخاص ولا تظهر في الجريدة.</p>
          </div>

          <div className="story-actions">
            <button className="btn btn-primary btn-lg" onClick={() => save(false)}>
              <Send size={18} /> إرسال للمراجعة والنشر في الجريدة
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => save(true)}>
              <FilePenLine size={18} /> حفظ كمسودة
            </button>
          </div>
        </section>

        <aside className="story-side">
          <div className="story-photo-card">
            <span className="photo-tape" aria-hidden="true" />
            <div className="story-photo-frame">
              <img src={image} alt={title || project.title} />
              <span className="photo-caption">صورتك للمشروع</span>
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0])} />
            <button className="btn btn-soft btn-sm btn-block" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={16} /> تغيير صورة المشروع
            </button>
            <small>اختر صورة واضحة لا تظهر وجهك أو معلوماتك الشخصية.</small>
          </div>

          <div className="story-pipeline-card card">
            <h3>رحلة قصتك</h3>
            <ol>
              {pipeline.map((s) => (
                <li key={s.n} className={s.n === 1 ? 'active' : ''}>
                  <span>{s.n}</span>
                  <div>
                    <strong>{s.title}</strong>
                    <small>{s.desc}</small>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="story-tip-card">
            <span>💡</span>
            <p><strong>نصيحة كاتب:</strong> الجملة الصادقة عن المشكلة التي واجهتك أجمل من قائمة طويلة من الخطوات المثالية.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function statusIndex(status: Article['status']) {
  if (status === 'pending_parent' || status === 'changes_requested' || status === 'draft' || status === 'rejected') return 1
  if (status === 'pending_review') return 2
  return 3
}

export function StoryStatusPage() {
  const { articleId } = useParams()
  const { state } = useStore()
  const article = state.articles.find((a) => a.id === articleId)

  if (!article) {
    return (
      <EmptyState
        title="لم نجد القصة"
        text="ربما لم تُرسل بعد. افتح صفحة إنجازك وابدأ كتابة القصة."
        action={<Link to="/child/tree" className="btn btn-primary"><TreePine size={17} /> شجرة إنجازاتي</Link>}
      />
    )
  }

  const project = state.projects.find((p) => p.id === article.projectId)
  const child = state.children.find((c) => c.id === article.childId)
  const editLink = project ? `/child/project/${project.id}/story` : '/child/tree'
  const treeLink = project ? `/child/tree/${project.id}` : '/child/tree'

  if (article.status === 'published') {
    return (
      <div className="celebrate-screen publish-screen">
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, i) => <i key={i} className={`c${i % 5}`} style={{ right: `${(i * 4.9 + 2) % 100}%`, animationDelay: `${(i % 7) * 0.35}s` }} />)}
        </div>
        <div className="celebrate-card publish-card card">
          <span className="sticker sticker-lime"><PartyPopper size={14} /> جريدة {state.school.name}</span>
          <div className="publish-head">
            <StarBurst size={70} tone="lime" />
            <h1>تم نشر مشروعك!</h1>
            <p className="celebrate-sub">مبارك يا {article.childName}! قصتك أصبحت مصدر إلهام لزملائك في المدرسة.</p>
          </div>
          <div className="publish-article-preview">
            <div className="publish-img">
              <img src={article.image} alt={article.title} />
              <span className="sticker sticker-dark">قصة الأسبوع</span>
            </div>
            <div className="publish-copy">
              <span className="eyebrow">بقلم {article.childName} · {article.className}</span>
              <h2>{article.title}</h2>
              <p>{article.excerpt}</p>
              <div className="skill-row">
                {article.skills.map((s) => <span key={s} className="skill-pill dark">{s}</span>)}
              </div>
            </div>
          </div>
          <div className="award-banner gold">
            <span className="award-star"><Star size={27} fill="currentColor" /></span>
            <div>
              <small>وسام مدرسي جديد</small>
              <strong>ملهم المدرسة</strong>
            </div>
            <School size={26} />
          </div>
          <div className="privacy-note soft">
            <ShieldCheck size={18} />
            <p>شجرة إنجازاتك ورسائل عائلتك تبقى خاصة بك، حتى لو انتقلت إلى مدرسة أخرى. قصتك المنشورة فقط هي التي تظهر في الجريدة.</p>
          </div>
          <div className="celebrate-actions">
            <Link to={`/school/newspaper/${article.id}`} className="btn btn-primary btn-lg"><BookOpen size={19} /> اقرأ مقالي في الجريدة</Link>
            <Link to={treeLink} className="btn btn-ghost btn-lg"><TreePine size={18} /> العودة إلى شجرة إنجازاتي</Link>
          </div>
        </div>
      </div>
    )
  }

  const isRevise = article.status === 'changes_requested' || article.status === 'rejected'
  const isDraft = article.status === 'draft'
  const activeStep = statusIndex(article.status)

  const heading = isDraft
    ? 'مسودتك محفوظة بأمان'
    : isRevise
      ? 'لنحسّن قصتك معًا'
      : article.status === 'pending_review'
        ? 'قصتك لدى معلمك الآن!'
        : 'وصلت قصتك إلى ولي أمرك'

  const sub = isDraft
    ? 'يمكنك العودة في أي وقت لإكمال القصة وإرسالها للموافقة.'
    : isRevise
      ? 'قرأ أحد المراجعين قصتك وأضاف ملاحظة تساعدك على جعلها أقوى. التعديل خطوة طبيعية في رحلة كل كاتب.'
      : article.status === 'pending_review'
        ? 'المعلم يراجع المحتوى للتأكد من مناسبته للنشر. سنخبرك فور صدور القرار.'
        : 'ولي أمرك يراجع القصة الآن. بعد الموافقة ستصل تلقائيًا إلى معلمك لمراجعتها.'

  return (
    <div className="status-page">
      <div className="inline-top">
        <Link to={treeLink} className="btn btn-ghost btn-sm"><ArrowRight size={16} /> صفحة الإنجاز</Link>
        <span className="step-pill"><Clock3 size={13} /> قيد المتابعة</span>
      </div>

      <section className={`status-card card ${isRevise ? 'revise' : isDraft ? 'draft' : ''}`}>
        <div className="status-main">
          <span className="status-icon">
            {isRevise ? <FilePenLine size={28} /> : isDraft ? <FilePenLine size={28} /> : article.status === 'pending_review' ? <Eye size={28} /> : <Send size={28} />}
          </span>
          <span className="sticker sticker-blush">{isRevise ? 'ملاحظة للمراجعة' : isDraft ? 'مسودة' : 'قيد الموافقة'}</span>
          <h1>{heading}</h1>
          <p>{sub}</p>

          {isRevise && article.teacherNote && (
            <div className="review-feedback-banner inline">
              <FilePenLine size={20} />
              <div>
                <strong>الملاحظة المرفقة</strong>
                <p>{article.teacherNote}</p>
              </div>
            </div>
          )}

          <ol className="story-timeline">
            {pipeline.map((s, i) => {
              const done = article.status === 'pending_review' ? s.n <= 2 : false
              const active = s.n === activeStep && !['pending_review'].includes(article.status)
              return (
                <li key={s.n} className={`${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                  <span className="tl-dot">{done ? <Check size={15} /> : s.n}</span>
                  <div>
                    <strong>{s.title}</strong>
                    <small>{s.desc}</small>
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="status-actions">
            {isDraft || isRevise ? (
              <Link to={editLink} className="btn btn-primary btn-lg"><PenLine size={18} /> {isRevise ? 'عدّل القصة وأعد الإرسال' : 'أكمل كتابة القصة'}</Link>
            ) : (
              <Link to="/child" className="btn btn-primary btn-lg"><Sparkles size={18} /> عُد إلى مساحتي</Link>
            )}
            <Link to={treeLink} className="btn btn-ghost btn-lg"><TreePine size={18} /> صفحة الإنجاز</Link>
          </div>
        </div>

        <aside className="status-aside">
          <div className="mini-article-card">
            <img src={article.image} alt={article.title} />
            <div>
              <small>معاينة قصتك</small>
              <strong>{article.title || (project?.title ?? 'قصتي')}</strong>
              <span>{article.childName} · {article.className}</span>
            </div>
          </div>
          {project && (
            <div className="mini-article-meta">
              <span><CheckCircle2 size={15} /> المشروع مكتمل</span>
              <span><ShieldCheck size={15} /> موافقة ولي الأمر مطلوبة</span>
              <span><School size={15} /> مراجعة المعلم قبل النشر</span>
            </div>
          )}
          <div className="privacy-note soft">
            <ShieldCheck size={18} />
            <p>لن تظهر قصتك في الجريدة قبل موافقة ولي الأمر واعتماد المعلم. رسائل عائلتك ونجوم التشجيع لا تنتقل مع القصة.</p>
          </div>
        </aside>
      </section>
    </div>
  )
}
