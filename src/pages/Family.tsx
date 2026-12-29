import { useMemo, useState, type FormEvent } from 'react'
import { asset } from '../lib/asset'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Heart,
  Lightbulb,
  Link2,
  Lock,
  MessageCircle,
  QrCode,
  School,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
  Users,
  X,
} from 'lucide-react'
import { useStore } from '../store'
import { BADGES, badgeLabel } from '../data'
import { Avatar, EmptyState, PageHero, SectionTitle, StarBurst, Stars, useToast } from '../components/ui'
import type { Project } from '../types'

const quickMessages = [
  'فخورة فيك يا مبدعي! أحببت فكرتك وصبرك.',
  'محاولتك أهم من النتيجة، وأنا فخور بك كثيرًا.',
  'فكرة رائعة وتنفيذ أجمل! واصل شغفك.',
  'أعجبني كيف حوّلت الفكرة إلى شيء ملموس بيديك.',
]

const familyBadgeIds = ['inventor', 'engineer', 'artist', 'persistent', 'explorer', 'eco', 'cooperation', 'creative-family', 'together', 'memory-makers', 'innovation-team', 'inspiration']

export function FamilyHome() {
  const { state, selectChild } = useStore()
  const navigate = useNavigate()
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const projects = state.projects.filter((p) => p.childId === child.id)
  const completed = projects.filter((p) => p.status === 'completed')
  const pending = completed.filter((p) => p.encouragements.length === 0)
  const latestCompleted = completed[0]
  const latestEncProject = completed[completed.length - 1]
  const pendingApprovals = state.articles.filter((a) => a.status === 'pending_parent' && state.children.some((c) => c.id === a.childId))
  const publishedCount = state.articles.filter((a) => a.status === 'published' && a.childId === child.id).length

  const totalMinutes = completed.reduce((sum, p) => sum + p.durationMinutes, 0)
  const totalBadges = new Set<string>()
  completed.forEach((p) => {
    p.encouragements.forEach((e) => e.badges.forEach((b) => totalBadges.add(b)))
    if (p.schoolInspirationAward) totalBadges.add('school-inspiration')
  })

  const activeChildStats = (id: string) => {
    const list = state.projects.filter((p) => p.childId === id)
    return {
      total: list.length,
      completed: list.filter((p) => p.status === 'completed').length,
      active: list.find((p) => p.status === 'in_progress'),
      latest: list.find((p) => p.status === 'completed'),
    }
  }

  return (
    <div className="page-stack family-page">
      <PageHero
        eyebrow="مساحة ولي الأمر"
        title={`رحلة ${child.name} الإبداعية`}
        sub="تابع المحاولات والمهارات والتجارب العملية، وامنح طفلك تشجيعًا يبني ثقته — لا مجرد علامة."
        tone="blush"
        image={asset('/assets/hero.png')}
        imageAlt="طفل وروبوت"
      >
        {pending.length > 0 ? (
          <Link to={`/family/encourage/${pending[0].id}`} className="btn btn-primary btn-lg">
            <Heart size={19} /> احتفِ بإنجاز {child.name} الآن
          </Link>
        ) : latestCompleted ? (
          <Link to={`/family/encourage/${latestCompleted.id}`} className="btn btn-primary btn-lg">
            <Send size={18} /> أرسل تشجيعًا جديدًا
          </Link>
        ) : null}
        <Link to="/family/link-school" className="btn btn-ghost btn-lg">
          <School size={18} /> ربط مدرسة الطفل
        </Link>
      </PageHero>

      {state.children.length > 1 && (
        <div className="child-switch-row">
          <span>أتابع الآن:</span>
          {state.children.map((c) => (
            <button key={c.id} className={`child-switch ${c.id === child.id ? 'active' : ''}`} onClick={() => selectChild(c.id)}>
              <Avatar name={c.name} color={c.avatarColor} size="sm" /> {c.name}
              {c.id === child.id && <Check size={14} />}
            </button>
          ))}
        </div>
      )}

      {pendingApprovals.map((a) => (
        <div key={a.id} className="alert-banner blush">
          <span className="alert-ic"><BookOpen size={22} /></span>
          <div>
            <strong>بانتظار موافقتك: قصة «{a.title}»</strong>
            <p>كتب {a.childName} قصته ويريد مشاركتها في الجريدة المدرسية. راجع المحتوى ثم وافق أو اطلب تعديلًا.</p>
          </div>
          <Link to={`/family/approval/${a.id}`} className="btn btn-dark">راجع القصة <ArrowLeft size={16} /></Link>
        </div>
      ))}

      {pending.map((p) => (
        <div key={p.id} className="pending-celebration">
          <img src={p.image} alt={p.title} />
          <div>
            <span className="sticker sticker-lime"><Sparkles size={13} /> وصلك إشعار فرح</span>
            <h3>أكمل {child.name} مشروع «{p.title}»!</h3>
            <p>قضى {p.durationMinutes} دقيقة من الإبداع خارج الشاشة. شاهد الإنجاز وشاركه فرحته برسالة ونجوم.</p>
          </div>
          <Link to={`/family/encourage/${p.id}`} className="btn btn-primary btn-lg"><Heart size={18} /> احتفِ بإنجازه</Link>
        </div>
      ))}

      <section className="stat-strip" aria-label="ملخص رحلة الطفل">
        <div className="stat-card tone-lime">
          <span className="stat-ic"><CheckCircle2 size={20} /></span>
          <strong>{completed.length}</strong>
          <span>مشروع مكتمل</span>
        </div>
        <div className="stat-card tone-blush">
          <span className="stat-ic"><Clock3 size={20} /></span>
          <strong>{totalMinutes}</strong>
          <span>دقيقة خارج الشاشة</span>
        </div>
        <div className="stat-card tone-mauve">
          <span className="stat-ic"><Star size={20} /></span>
          <strong>{totalBadges.size}</strong>
          <span>وسام مكتسب</span>
        </div>
        <div className="stat-card tone-paper">
          <span className="stat-ic"><BookOpen size={20} /></span>
          <strong>{publishedCount}</strong>
          <span>قصة منشورة</span>
        </div>
      </section>

      <div className="home-grid">
        <div className="home-main">
          <section>
            <SectionTitle title="أبنائي في ملموس" sub="لكل طفل مساحته الخاصة وشجرته التي يكبر بها." />
            <div className="children-grid">
              {state.children.map((c) => {
                const st = activeChildStats(c.id)
                const schoolLinked = c.linkedToSchool
                return (
                  <article key={c.id} className={`child-card card ${c.id === child.id ? 'selected' : ''}`}>
                    <div className="child-card-head">
                      <Avatar name={c.name} color={c.avatarColor} size="lg" />
                      <div>
                        <h3>{c.name}</h3>
                        <span>{c.grade} · {c.age} سنوات</span>
                      </div>
                      <span className={`school-state ${schoolLinked ? 'on' : 'off'}`}>
                        {schoolLinked ? <><School size={13} /> مرتبط بمدرسة</> : 'غير مرتبط بمدرسة'}
                      </span>
                    </div>
                    <p className="child-class-line">{schoolLinked ? c.className : 'اربط حسابه بمدرسته ليشارك قصص مشاريعه مع زملائه.'}</p>
                    <div className="child-card-stats">
                      <span><strong>{st.completed}</strong> مكتمل</span>
                      <span><strong>{st.active ? '١' : '٠'}</strong> قيد التنفيذ</span>
                      <span><strong>{st.total}</strong> فكرة</span>
                    </div>
                    <div className="child-card-actions">
                      <Link to={`/family/child/${c.id}`} className="btn btn-primary btn-sm" onClick={() => selectChild(c.id)}>
                        لوحة الرحلة <ArrowLeft size={15} />
                      </Link>
                      {st.latest && (
                        <Link to={`/family/encourage/${st.latest.id}`} className="btn btn-ghost btn-sm" onClick={() => selectChild(c.id)}>
                          <Heart size={15} /> شجّع إنجازًا
                        </Link>
                      )}
                      {!st.latest && st.total === 0 && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            selectChild(c.id)
                            navigate('/child')
                          }}
                        >
                          افتح مساحة {c.name} <ArrowLeft size={15} />
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section>
            <SectionTitle
              title="إنجازات تحتفي بها العائلة"
              sub={`لحظات ${child.name} التي تستحق أن تُروى مرارًا.`}
              action={<Link to="/child/tree" className="text-btn">شجرة الإنجازات <ArrowLeft size={15} /></Link>}
            />
            <div className="family-achievements">
              {completed.length === 0 && (
                <div className="card soft-empty">
                  <span className="big-emoji">🌱</span>
                  <div>
                    <strong>أول إنجاز في الطريق</strong>
                    <p>عندما يكمل {child.name} مشروعه الأول سيصلك إشعار هنا لتشاركه الفرحة.</p>
                  </div>
                </div>
              )}
              {completed.map((p) => (
                <article key={p.id} className="family-achievement card">
                  <img src={p.image} alt={p.title} />
                  <div className="family-achievement-copy">
                    <div className="family-achievement-top">
                      <div>
                        <span className="eyebrow">{p.category} · {p.durationMinutes} دقيقة</span>
                        <h3>{p.title}</h3>
                      </div>
                      <span className="status-chip completed"><Check size={13} /> مكتمل</span>
                    </div>
                    <p>{p.learned || p.summary}</p>
                    {p.encouragements.length > 0 ? (
                      <div className="family-enc-preview">
                        <Stars value={p.encouragements[p.encouragements.length - 1].stars} size={16} />
                        <span>آخر تشجيع: «{p.encouragements[p.encouragements.length - 1].message}»</span>
                      </div>
                    ) : (
                      <div className="family-enc-preview waiting"><Heart size={15} /> لم يصل تشجيع بعد — كن أول من يرسل!</div>
                    )}
                    <div className="family-achievement-actions">
                      <Link to={`/family/encourage/${p.id}`} className="btn btn-blush btn-sm"><Heart size={15} /> أرسل تشجيعًا</Link>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          selectChild(p.childId)
                          navigate(`/child/tree/${p.id}`)
                        }}
                      >
                        شاهد صفحة الإنجاز <ArrowLeft size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="home-side">
          <section className="side-card tip-card">
            <div className="enc-spotlight-head">
              <span className="enc-heart lime"><Lightbulb size={18} /></span>
              <span>تشجيع يبني الثقة</span>
            </div>
            <ul className="tip-list">
              <li><strong>امدح المحاولة لا النتيجة فقط</strong><span>«أعجبني كيف جرّبت مرة أخرى» أقوى من «ممتاز».</span></li>
              <li><strong>اسأل عن الخطوة الأصعب</strong><span>دعه يحكي، واستمع قبل أن تقدّم حلًا.</span></li>
              <li><strong>شاركه الفضول</strong><span>«ماذا لو جرّبنا…؟» أفضل من «دعني أفعلها لك».</span></li>
            </ul>
          </section>

          <section className="side-card school-connect-card">
            <div className="next-badge-top">
              <span className="badge-orb dark"><School size={20} /></span>
              <div>
                <small>المدرسة والجريدة</small>
                <strong>{child.linkedToSchool ? `${child.name} مرتبط بالمدرسة` : 'اربط مدرسة طفلك'}</strong>
              </div>
            </div>
            <p>
              {child.linkedToSchool
                ? `${child.name} في ${child.className} من ${state.school.name}. يمكنه الآن كتابة قصص مشاريعه للمراجعة والنشر.`
                : 'أدخل رمز الانضمام الذي حصلت عليه من المدرسة لتفعيل مشاركة القصص المعتمدة فقط.'}
            </p>
            <Link to="/family/link-school" className="btn btn-soft btn-block">
              {child.linkedToSchool ? 'إدارة الربط المدرسي' : 'ربط الحساب برمز الانضمام'} <ArrowLeft size={16} />
            </Link>
          </section>

          {latestEncProject && (
            <section className="side-card enc-spotlight">
              <div className="enc-spotlight-head">
                <span className="enc-heart"><Heart size={18} fill="currentColor" /></span>
                <span>أحدث رسالة أرسلتها العائلة</span>
              </div>
              <p>«{latestEncProject.encouragements[latestEncProject.encouragements.length - 1].message}»</p>
              <Stars value={latestEncProject.encouragements[latestEncProject.encouragements.length - 1].stars} size={20} />
              <div className="enc-meta">
                <span>— {latestEncProject.encouragements[latestEncProject.encouragements.length - 1].relation}</span>
                <span className="muted">على «{latestEncProject.title}»</span>
              </div>
            </section>
          )}

          <section className="side-card privacy-side-card">
            <span className="privacy-side-ic"><ShieldCheck size={22} /></span>
            <h3>خصوصية طفلك محفوظة</h3>
            <p>معرض الطفل الخاص، أوسمته، ورسائلك العائلية لا تظهر للمدرسة. ما يُنشر هو القصة التي توافق عليها فقط.</p>
          </section>
        </aside>
      </div>
    </div>
  )
}

export function EncouragePage() {
  const { projectId } = useParams()
  const { state, sendEncouragement } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const project = state.projects.find((p) => p.id === projectId)
  const child = state.children.find((c) => c.id === project?.childId)

  const [stars, setStars] = useState(5)
  const [hover, setHover] = useState(0)
  const [message, setMessage] = useState('')
  const [badges, setBadges] = useState<string[]>(['inventor', 'engineer', 'cooperation', 'creative-family'])
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  if (!project || !child) {
    return (
      <EmptyState
        title="لم نجد المشروع"
        text="عد إلى مساحة العائلة واختر إنجازًا للاحتفاء به."
        action={<Link to="/family" className="btn btn-primary">مساحة العائلة</Link>}
      />
    )
  }

  const toggleBadge = (id: string) => setBadges((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]))
  const displayStars = hover || stars
  const existing = project.encouragements

  const saveDraft = () => {
    try {
      localStorage.setItem(`malmoos-enc-draft-${project.id}`, JSON.stringify({ stars, message, badges }))
      setSaved(true)
      toast('حفظنا رسالتك في المحفظة كمسودة على هذا الجهاز.')
    } catch {
      toast('تعذّر حفظ المسودة.', 'info')
    }
  }

  const send = () => {
    if (message.trim().length < 5) {
      setError('اكتب كلمة تشجيع صادقة لطفلك (٥ أحرف على الأقل).')
      return
    }
    setError('')
    const latest = existing[existing.length - 1]
    sendEncouragement(project.id, {
      from: 'أم محمد',
      relation: 'ماما',
      message: message.trim(),
      stars,
      badges: badges.length > 0 ? badges : latest ? latest.badges : ['inventor'],
    })
    try {
      localStorage.removeItem(`malmoos-enc-draft-${project.id}`)
    } catch {
      // ignore
    }
    toast(`وصل تشجيعك إلى ${child.name}! نجومك وأوسمتك أضيفت إلى إنجازه.`)
    navigate(`/family/child/${child.id}`)
  }

  return (
    <div className="encourage-page">
      <div className="inline-top">
        <Link to="/family" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> مساحة العائلة</Link>
        <span className="step-pill"><Heart size={13} /> لحظة احتفاء</span>
      </div>

      <div className="encourage-heading">
        <span className="sticker sticker-lime"><Sparkles size={14} /> إنجاز يستحق الاحتفاء</span>
        <h1>احتفِ بإنجاز {child.name}</h1>
        <p>كلمة دافئة اليوم تصنع ثقة تدوم سنوات. اختر نجومك، اكتب رسالتك، وأضف وسامًا يحكي قصته.</p>
        <StarBurst size={70} tone="blush" />
      </div>

      <div className="encourage-grid">
        <aside className="encourage-side">
          <div className="encourage-project-card card">
            <div className="encourage-project-img">
              <img src={project.image} alt={project.title} />
              <span className="sticker sticker-dark"><Check size={13} /> مشروع مكتمل</span>
            </div>
            <div className="encourage-project-copy">
              <span className="eyebrow">{child.name} · {project.category}</span>
              <h2>{project.title}</h2>
              <p>{project.learned || project.summary}</p>
              <div className="encourage-meta-row">
                <span><Clock3 size={15} /> {project.durationMinutes} دقيقة تنفيذ</span>
                <span><CheckCircle2 size={15} /> {project.steps.length} خطوات</span>
              </div>
            </div>
          </div>

          {existing.length > 0 && (
            <div className="past-messages card">
              <h3>رسائل التشجيع السابقة</h3>
              {existing.map((e) => (
                <div key={e.id} className="past-message">
                  <Stars value={e.stars} size={14} />
                  <p>«{e.message}» <small>— {e.relation}</small></p>
                </div>
              ))}
            </div>
          )}

          <div className="privacy-note">
            <ShieldCheck size={18} />
            <p>هذه الرسالة خاصة بينك وبين طفلك. لا تظهر في الجريدة المدرسية ولا يستطيع المعلم الوصول إليها.</p>
          </div>
        </aside>

        <section className="encourage-form card">
          <div className="enc-form-block">
            <div className="enc-form-head">
              <span className="enc-form-num">١</span>
              <div>
                <h3>نجوم التشجيع</h3>
                <p>نجوم للتحفيز والاحتفاء بالمحاولة، وليست درجات أو تقييمًا.</p>
              </div>
              <span className="stars-hint">{displayStars} من 5</span>
            </div>
            <div className="star-picker" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="اختر عدد النجوم">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={stars === n}
                  aria-label={`${n} نجوم`}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => setStars(n)}
                  className={n <= displayStars ? 'on' : ''}
                >
                  <Star size={44} fill="currentColor" strokeWidth={1.8} />
                </button>
              ))}
            </div>
            <div className="enc-star-caption"><Star size={14} /> {displayStars === 5 ? 'نجوم ذهبية كاملة — احتفاء كبير!' : displayStars >= 3 ? 'تشجيع دافئ على المحاولة.' : 'كلمة لطيفة تصنع فرقًا.'}</div>
          </div>

          <div className="enc-form-block">
            <div className="enc-form-head">
              <span className="enc-form-num">٢</span>
              <div>
                <h3>رسالة من العائلة</h3>
                <p>اكتب كلمة صادقة تصف ما أعجبك في محاولته وتفكيره.</p>
              </div>
            </div>
            <div className="quick-message-row">
              {quickMessages.map((m) => (
                <button key={m} type="button" onClick={() => { setMessage(m); setError('') }}>{m}</button>
              ))}
            </div>
            <label className="field">
              <textarea
                rows={4}
                value={message}
                onChange={(e) => { setMessage(e.target.value); setError(''); setSaved(false) }}
                placeholder="مثال: فخورة فيك يا مبدعي! أحببت فكرتك وصبرك حتى أكملت المشروع."
                maxLength={240}
              />
              <small className="counter">{message.length} / 240</small>
            </label>
            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="enc-form-block">
            <div className="enc-form-head">
              <span className="enc-form-num">٣</span>
              <div>
                <h3>اختاري وسامًا أو أكثر</h3>
                <p>الوسام يقدّر صفة ظهرت في المشروع، وسيبقى في محفظة {child.name}.</p>
              </div>
              <span className="stars-hint">{badges.length} مختارة</span>
            </div>
            <div className="enc-badge-grid">
              {BADGES.filter((b) => familyBadgeIds.includes(b.id)).map((b) => {
                const on = badges.includes(b.id)
                return (
                  <button key={b.id} type="button" className={`enc-badge-option tone-${b.tone} ${on ? 'selected' : ''}`} onClick={() => toggleBadge(b.id)}>
                    <span className="enc-badge-emoji">{b.icon}</span>
                    <span className="enc-badge-name">{b.label}</span>
                    <span className="enc-badge-check">{on && <Check size={12} />}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="encourage-actions">
            <button className="btn btn-primary btn-lg" onClick={send}><Send size={18} /> إرسال التشجيع إلى {child.name}</button>
            <button className="btn btn-ghost btn-lg" onClick={saveDraft}><Heart size={18} /> {saved ? 'محفوظة في المحفظة ✓' : 'حفظ في المحفظة'}</button>
          </div>
        </section>
      </div>
    </div>
  )
}

export function ChildDashboard() {
  const { childId } = useParams()
  const { state, selectChild } = useStore()
  const navigate = useNavigate()
  const child = state.children.find((c) => c.id === childId)

  if (!child) {
    return <EmptyState title="لم نجد حساب الطفل" text="عد إلى مساحة العائلة لاختيار أحد أبنائك." action={<Link to="/family" className="btn btn-primary">مساحة العائلة</Link>} />
  }

  const projects = state.projects.filter((p) => p.childId === child.id)
  const completed = projects.filter((p) => p.status === 'completed')
  const inProgress = projects.filter((p) => p.status === 'in_progress')
  const totalMinutes = completed.reduce((sum, p) => sum + p.durationMinutes, 0)
  const encCount = completed.reduce((sum, p) => sum + p.encouragements.length, 0)
  const familyProjects = completed.filter((p) => p.mode === 'family').length
  const badgeIds = new Set<string>()
  completed.forEach((p) => {
    p.encouragements.forEach((e) => e.badges.forEach((b) => badgeIds.add(b)))
    if (p.schoolInspirationAward) badgeIds.add('school-inspiration')
  })
  const published = state.articles.filter((a) => a.status === 'published' && a.childId === child.id)
  const totalProjects = projects.length || 1
  const conversionPct = Math.round((completed.length / totalProjects) * 100)
  const doneSteps = projects.reduce((sum, p) => sum + p.steps.filter((s) => s.done).length, 0)
  const platformEstimate = completed.length > 0 ? Math.min(30, Math.max(12, Math.round(totalMinutes * 0.18))) : 0
  const balancePct = totalMinutes + platformEstimate > 0 ? Math.round((totalMinutes / (totalMinutes + platformEstimate)) * 100) : 0

  const openTree = () => {
    selectChild(child.id)
    navigate('/child/tree')
  }

  return (
    <div className="page-stack dashboard-page">
      <PageHero
        eyebrow="لوحة متابعة ولي الأمر"
        title={`رحلة ${child.name} الإبداعية`}
        sub="نظرة على المحاولات والمهارات والتجارب العملية، واكتشف أين تحتاج دعمك اليوم."
        tone="blush"
      >
        <Link to="/family" className="btn btn-ghost btn-lg"><ArrowRight size={17} /> مساحة العائلة</Link>
      </PageHero>

      <section className="stat-strip">
        <div className="stat-card tone-lime">
          <span className="stat-ic"><CheckCircle2 size={20} /></span>
          <strong>{completed.length}</strong>
          <span>مشاريع مكتملة</span>
        </div>
        <div className="stat-card tone-blush">
          <span className="stat-ic"><Clock3 size={20} /></span>
          <strong>{totalMinutes}</strong>
          <span>دقيقة تنفيذ خارج الشاشة</span>
        </div>
        <div className="stat-card tone-mauve">
          <span className="stat-ic"><Star size={20} /></span>
          <strong>{badgeIds.size}</strong>
          <span>وسام مكتسب</span>
        </div>
        <div className="stat-card tone-paper">
          <span className="stat-ic"><BookOpen size={20} /></span>
          <strong>{published.length}</strong>
          <span>قصة منشورة</span>
        </div>
      </section>

      <div className="home-grid">
        <div className="home-main">
          <section className="card impact-card">
            <div className="impact-head">
              <div>
                <span className="sticker sticker-lime"><Sparkles size={13} /> مؤشر الأثر الملموس</span>
                <h2>ماذا يحدث خارج الشاشة؟</h2>
                <p>ثلاث إشارات توضّح كيف يتحوّل فضول {child.name} إلى مهارات حقيقية.</p>
              </div>
              <div className="balance-donut" style={{ background: `conic-gradient(var(--lime) ${balancePct * 3.6}deg, var(--blush-soft) 0deg)` }}>
                <div>
                  <strong>{balancePct}٪</strong>
                  <small>خارج الشاشة</small>
                </div>
              </div>
            </div>
            <div className="impact-rows">
              <div className="impact-row">
                <span className="impact-check"><Check size={16} /></span>
                <div className="impact-copy">
                  <strong>تحويل الأفكار إلى مشاريع</strong>
                  <small>{completed.length} من {projects.length} {projects.length === 1 ? 'فكرة' : 'أفكار'} وصلت إلى التنفيذ الكامل</small>
                  <div className="progress-track thin"><span style={{ width: `${conversionPct}%` }} /></div>
                </div>
                <b>{projects.length ? `${conversionPct}٪` : '—'}</b>
              </div>
              <div className="impact-row">
                <span className="impact-check pop"><Sparkles size={16} /></span>
                <div className="impact-copy">
                  <strong>الاستقلالية والمثابرة</strong>
                  <small>أنجز {child.name} {doneSteps} خطوة بنفسه، وجرّب حلولًا عند التعثّر</small>
                </div>
                <b>{doneSteps} خطوة</b>
              </div>
              <div className="impact-row">
                <span className="impact-check blush"><Users size={16} /></span>
                <div className="impact-copy">
                  <strong>التعاون العائلي</strong>
                  <small>{encCount} رسالة تشجيع من العائلة · {familyProjects} مشروع عائلي مكتمل</small>
                </div>
                <b>{encCount + familyProjects} إشارة</b>
              </div>
            </div>
            <div className="impact-foot">
              <span><ShieldCheck size={15} /> مؤشر توضيحي للتحفيز وليس نتيجة بحثية أو تقييمًا مدرسيًا.</span>
              <span>التوازن الرقمي = وقت النشاط الواقعي ÷ (النشاط الواقعي + استخدام المنصة التقديري {platformEstimate} د)</span>
            </div>
          </section>

          <section>
            <SectionTitle title="مشاريع الطفل" sub="كل مشروع خطوة في رحلة الثقة والإبداع." />
            {projects.length === 0 ? (
              <div className="card soft-empty">
                <span className="big-emoji">🚀</span>
                <div>
                  <strong>لم يبدأ {child.name} مشروعه الأول بعد</strong>
                  <p>افتح مساحته وشجّعه على اختيار فكرة يحبها.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => { selectChild(child.id); navigate('/child') }}>افتح مساحة {child.name}</button>
                </div>
              </div>
            ) : (
              <div className="child-projects-list">
                {projects.map((p) => (
                  <article key={p.id} className="child-project-row card">
                    <img src={p.image} alt={p.title} />
                    <div className="child-project-copy">
                      <div className="child-project-top">
                        <div>
                          <span className="eyebrow">{p.category} · {p.mode === 'family' ? 'عائلي' : 'فردي'}</span>
                          <h3>{p.title}</h3>
                        </div>
                        <span className={`status-chip ${p.status}`}>{p.status === 'completed' ? 'مكتمل' : 'قيد التنفيذ'}</span>
                      </div>
                      <p>{p.learned || p.summary}</p>
                      <div className="child-project-foot">
                        <span><Clock3 size={14} /> {p.status === 'completed' ? `${p.durationMinutes} دقيقة` : `${p.steps.filter((s) => s.done).length} من ${p.steps.length} خطوات`}</span>
                        {p.status === 'completed' ? (
                          <>
                            <span><Heart size={14} /> {p.encouragements.length} تشجيع</span>
                            <Link to={`/family/encourage/${p.id}`} className="btn btn-blush btn-sm"><Heart size={14} /> أرسل تشجيعًا</Link>
                          </>
                        ) : (
                          <span className="muted">يعمل عليه الآن</span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="home-side">
          <section className="side-card tree-teaser">
            <div className="tree-teaser-top">
              <span className="tree-ic"><TreePine size={20} /></span>
              <div>
                <small>المعرض الخاص</small>
                <strong>شجرة إنجازات {child.name}</strong>
              </div>
            </div>
            <div className="tree-teaser-thumbs">
              {completed.slice(0, 3).map((p) => <img key={p.id} src={p.image} alt={p.title} />)}
              {completed.length === 0 && <p>ستمتلئ الشجرة بالإنجازات قريبًا.</p>}
            </div>
            <button className="btn btn-soft btn-block" onClick={openTree}>عرض شجرة إنجازات الطفل <ArrowLeft size={16} /></button>
          </section>

          <section className="side-card school-connect-card">
            <div className="next-badge-top">
              <span className="badge-orb dark"><School size={20} /></span>
              <div>
                <small>الارتباط المدرسي</small>
                <strong>{child.linkedToSchool ? child.className : 'غير مرتبط بفصل بعد'}</strong>
              </div>
            </div>
            <p>{child.linkedToSchool ? `${child.name} مرتبط بـ${state.school.name}. القصص المنشورة فقط تظهر للمدرسة.` : 'اربط الحساب برمز انضمام الفصل ليتمكن طفلك من المشاركة في الجريدة المدرسية.'}</p>
            {!child.linkedToSchool && <Link to="/family/link-school" className="btn btn-soft btn-block">ربط المدرسة <ArrowLeft size={16} /></Link>}
          </section>

          <section className="side-card tip-card">
            <div className="enc-spotlight-head">
              <span className="enc-heart lime"><MessageCircle size={18} /></span>
              <span>سؤال يفتح حوارًا</span>
            </div>
            <p className="conversation-q">«ما أصعب خطوة في مشروعك؟ وكيف عرفت أنك تستطيع تجاوزها؟»</p>
            <p className="muted">اسأل {child.name} اليوم واستمع دون تصحيح. ستكتشف مهارات لم تظهر في أي ورقة.</p>
          </section>

          <div className="privacy-note">
            <ShieldCheck size={18} />
            <p>ما تراه هنا خاص بك وبطفلك. المعلم يرى فقط القصص التي توافقان على إرسالها للنشر.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function LinkSchoolPage() {
  const { state, linkChildToSchool, selectChild } = useStore()
  const toast = useToast()
  const [childId, setChildId] = useState(state.activeChildId)
  const [code, setCode] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const selectedChild = state.children.find((c) => c.id === childId) ?? state.children[0]
  const normalized = code.trim().toUpperCase()
  const invite = state.inviteCodes.find((c) => c.code === normalized && c.status === 'active')
  const cls = invite ? state.classes.find((c) => c.id === invite.classId) : undefined
  const teacher = cls ? state.teachers.find((t) => t.id === cls.teacherId) : undefined

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!normalized) {
      setError('أدخل رمز الانضمام الذي حصلت عليه من المدرسة.')
      return
    }
    if (!invite) {
      setError('الرمز غير صحيح أو منتهي الصلاحية. جرّب MLM-4826 أو تواصل مع إدارة المدرسة.')
      return
    }
    if (!consent) {
      setError('يرجى تأكيد الموافقة على ربط حساب طفلك بالمدرسة.')
      return
    }
    const result = linkChildToSchool(selectedChild.id, normalized)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setSuccess(result.message)
    selectChild(selectedChild.id)
    toast(`تم ربط ${selectedChild.name} بالمدرسة بنجاح!`)
  }

  return (
    <div className="page-stack link-school-page">
      <div className="inline-top">
        <Link to="/family" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> مساحة العائلة</Link>
        <span className="step-pill"><ShieldCheck size={13} /> ربط آمن بموافقة ولي الأمر</span>
      </div>

      <div className="link-school-head">
        <div>
          <span className="eyebrow">المدرسة والجريدة</span>
          <h1>اربط طفلك بمدرسته</h1>
          <p>اربط حساب طفلك بمدرسته ليشارك قصص مشاريعه المعتمدة مع زملائه في الجريدة المدرسية.</p>
        </div>
        <span className="link-stamp"><School size={44} /></span>
      </div>

      <div className="link-grid">
        <form className="link-form-card card" onSubmit={submit} noValidate>
          <div className="link-step">
            <span className="enc-form-num">١</span>
            <div className="link-step-body">
              <h3>اختر الطفل</h3>
              <p>حدّد من تريد ربط حسابه بالمدرسة.</p>
              <div className="link-child-options">
                {state.children.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    className={`link-child-option ${childId === c.id ? 'selected' : ''}`}
                    onClick={() => { setChildId(c.id); setError(''); setSuccess('') }}
                  >
                    <Avatar name={c.name} color={c.avatarColor} size="md" />
                    <span>
                      <strong>{c.name}</strong>
                      <small>{c.linkedToSchool ? `${c.className} · مرتبط حاليًا` : `${c.grade} · غير مرتبط`}</small>
                    </span>
                    <span className="radio-dot" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="link-step">
            <span className="enc-form-num">٢</span>
            <div className="link-step-body">
              <h3>رمز الانضمام</h3>
              <p>أدخل الرمز المكوّن من ٨ خانات الذي حصلت عليه من المدرسة.</p>
              <label className="code-field">
                <QrCode size={26} />
                <input
                  dir="ltr"
                  value={code}
                  onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); setSuccess('') }}
                  placeholder="MLM-4826"
                  maxLength={8}
                  aria-label="رمز الانضمام"
                />
                {invite && <span className="code-ok"><CheckCircle2 size={18} /></span>}
              </label>

              {invite && cls ? (
                <div className="verified-school-card">
                  <div className="verified-school-ic"><School size={28} /></div>
                  <div className="verified-school-copy">
                    <span className="verified-chip"><Check size={13} /> تم التحقق من الرمز</span>
                    <strong>{state.school.name}</strong>
                    <span>{cls.name} · المعلمة: {teacher?.name ?? 'معلمة الفصل'} · {cls.studentsCount} طالبًا</span>
                  </div>
                </div>
              ) : normalized.length >= 3 ? (
                <div className="code-hint">
                  <Lightbulb size={16} />
                  <span>رمز تجريبي للاستخدام: <button type="button" onClick={() => setCode('MLM-4826')} dir="ltr">MLM-4826</button></span>
                </div>
              ) : null}

              <label className="consent-line">
                <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError('') }} />
                <span>أوافق على ربط حساب طفلي بالمدرسة والسماح بإرسال قصص مشاريعه للمراجعة فقط. لا تُشارك بيانات معرضه الخاص أو رسائل العائلة.</span>
              </label>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}
          {success && <div className="success-banner"><CheckCircle2 size={20} /> <span>{success}</span></div>}

          <button className="btn btn-primary btn-lg btn-block" type="submit">
            <Link2 size={19} /> الانضمام إلى المدرسة
          </button>

          {selectedChild.linkedToSchool && !success && (
            <div className="already-linked">
              <CheckCircle2 size={17} />
              <span><strong>{selectedChild.name}</strong> مرتبط حاليًا بـ{state.school.name} — {selectedChild.className}. يمكنك إدخال رمز فصل جديد لتحديث الارتباط.</span>
            </div>
          )}
        </form>

        <aside className="link-side">
          <div className="card info-card">
            <span className="big-emoji">🪪</span>
            <h3>كيف أحصل على رمز الانضمام؟</h3>
            <ol className="how-list">
              <li><span>١</span><p>تواصل مع إدارة المدرسة أو معلم الفصل.</p></li>
              <li><span>٢</span><p>ينشئ المعلم رمزًا خاصًا للفصل من لوحة المدرسة.</p></li>
              <li><span>٣</span><p>أدخل الرمز هنا وأكمل الموافقة لربط حساب طفلك.</p></li>
            </ol>
          </div>

          <div className="card privacy-split-card">
            <h3><ShieldCheck size={20} /> فصل واضح يحمي طفلك</h3>
            <div className="privacy-split-row school">
              <span><School size={18} /></span>
              <div><strong>محتوى المدرسة</strong><small>القصص المعتمدة للنشر · اسم الطفل وفصله · إعجاب وتعليقات الجريدة</small></div>
            </div>
            <div className="privacy-split-row private">
              <span><Lock size={18} /></span>
              <div><strong>مساحة الطفل الخاصة</strong><small>معرضه وأوسمته · شجرة إنجازاته · رسائل وتشجيع العائلة</small></div>
            </div>
            <div className="deep-note">
              <Sparkles size={16} />
              <p>تظل شجرة إنجازات طفلك ومحبته خاصة به ولعائلته، حتى لو انتقل إلى مدرسة أخرى.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function ParentApprovalPage() {
  const { articleId } = useParams()
  const { state, approveParent, rejectParent } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [rejectMode, setRejectMode] = useState(false)
  const [note, setNote] = useState('')
  const article = state.articles.find((a) => a.id === articleId)
  const project = state.projects.find((p) => p.id === article?.projectId)
  const child = state.children.find((c) => c.id === article?.childId)

  if (!article) {
    return <EmptyState title="لم نجد القصة" text="ربما تمت معالجتها بالفعل." action={<Link to="/family" className="btn btn-primary">مساحة العائلة</Link>} />
  }

  if (article.status !== 'pending_parent') {
    const label =
      article.status === 'published'
        ? 'هذه القصة منشورة بالفعل في الجريدة المدرسية.'
        : article.status === 'pending_review'
          ? 'وافقت على هذه القصة وهي الآن لدى المعلم للمراجعة.'
          : article.status === 'changes_requested'
            ? 'لم توافق على النشر حاليًا، وأبلغنا طفلك بالملاحظة.'
            : 'هذه القصة لم تعد بانتظار موافقتك.'
    return (
      <div className="status-page">
        <div className="inline-top">
          <Link to="/family" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> مساحة العائلة</Link>
        </div>
        <section className="status-card card">
          <div className="status-main">
            <span className="status-icon"><CheckCircle2 size={28} /></span>
            <span className="sticker sticker-lime">تمت المراجعة</span>
            <h1>{article.title}</h1>
            <p>{label}</p>
            <div className="status-actions">
              {article.status === 'published' && <Link to={`/school/newspaper/${article.id}`} className="btn btn-primary btn-lg"><BookOpen size={18} /> اقرأ المقال في الجريدة</Link>}
              <Link to="/family" className="btn btn-ghost btn-lg">العودة إلى مساحة العائلة</Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const approve = () => {
    approveParent(article.id)
    toast('تمت الموافقة! أرسلنا القصة إلى المعلمة للمراجعة قبل النشر.')
    navigate('/family')
  }

  const reject = () => {
    rejectParent(article.id, note.trim())
    toast('أبلغنا طفلك بالملاحظة. يمكنكما تعديل القصة والمحاولة مجددًا.', 'info')
    navigate('/family')
  }

  return (
    <div className="approval-page">
      <div className="inline-top">
        <Link to="/family" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> مساحة العائلة</Link>
        <span className="step-pill"><ShieldCheck size={13} /> موافقة ولي الأمر · الخطوة ٢ من ٤</span>
      </div>

      <div className="approval-heading">
        <span className="sticker sticker-blush"><BookOpen size={14} /> طلب نشر في الجريدة المدرسية</span>
        <h1>هل توافق على نشر مشروع {child?.name ?? article.childName}؟</h1>
        <p>يرغب {child?.name ?? article.childName} في مشاركة تجربته مع زملائه. راجع المحتوى بهدوء، فالقرار بيدك.</p>
      </div>

      <div className="approval-grid">
        <article className="approval-preview card">
          <div className="approval-img">
            <img src={article.image} alt={article.title} />
            <span className="sticker sticker-dark">معاينة القصة</span>
          </div>
          <div className="approval-copy">
            <span className="eyebrow">بقلم {article.childName} · {article.className}</span>
            <h2>{article.title}</h2>
            {project && <p className="approval-project-line">المشروع: {project.title} · {project.durationMinutes} دقيقة تنفيذ خارج الشاشة</p>}
            {article.body.split('\n').filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
            <div className="learned-quote">
              <Sparkles size={18} />
              <p><strong>ماذا تعلّم {article.childName}؟</strong> {article.learned}</p>
            </div>
            <div className="skill-row">
              {article.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
            </div>
          </div>
        </article>

        <aside className="approval-side">
          <div className="card approval-summary-card">
            <h3>ما الذي سيظهر في الجريدة؟</h3>
            <ul className="include-list">
              <li><span><Check size={15} /></span><div><strong>عنوان القصة والصورة المختارة</strong><small>{article.title}</small></div></li>
              <li><span><Check size={15} /></span><div><strong>قصة المشروع وما تعلّمه الطفل</strong><small>كتبها الطفل بنفسه</small></div></li>
              <li><span><Check size={15} /></span><div><strong>اسم الطفل وفصله</strong><small>{article.childName} · {article.className}</small></div></li>
              <li><span><Check size={15} /></span><div><strong>المهارات التي تدرّب عليها</strong><small>{article.skills.join('، ')}</small></div></li>
            </ul>

            <div className="exclude-box">
              <h4><Lock size={16} /> لن يظهر في الجريدة أبدًا</h4>
              <div className="exclude-chips">
                <span>💬 رسائل العائلة</span>
                <span>⭐ نجوم التشجيع</span>
                <span>🏅 الأوسمة</span>
                <span>🖼️ معرض الطفل الخاص</span>
              </div>
            </div>
          </div>

          {!rejectMode ? (
            <div className="approval-actions">
              <button className="btn btn-primary btn-lg btn-block" onClick={approve}><CheckCircle2 size={19} /> أوافق على إرسال المحتوى للمعلم</button>
              <button className="btn btn-ghost btn-lg btn-block" onClick={() => setRejectMode(true)}><X size={18} /> رفض النشر حاليًا</button>
              <small className="approval-hint">ستتمكن من تغيير رأيك لاحقًا؛ القصة لن تُنشر إلا بعد اعتماد المعلم أيضًا.</small>
            </div>
          ) : (
            <div className="reject-box card">
              <h3>رفض النشر حاليًا</h3>
              <p>اكتب ملاحظة لطيفة لطفلك (اختياري). سنساعده على تحسين القصة وإعادة المحاولة متى أراد.</p>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثال: لنضف جملة عن كيف ثبّتّ الأجنحة، ثم نعيد الإرسال." maxLength={200} />
              <div className="row-gap">
                <button className="btn btn-blush" onClick={reject}>تأكيد الرفض الآن</button>
                <button className="btn btn-ghost" onClick={() => setRejectMode(false)}>تراجع</button>
              </div>
            </div>
          )}

          <div className="privacy-note">
            <ShieldCheck size={18} />
            <p>معرض {child?.name ?? 'طفلك'} الخاص ورسائلك العائلية تبقى محفوظة بينكما، ولا يصل المعلم إليها.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
