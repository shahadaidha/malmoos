import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock3,
  Heart,
  Lock,
  Plus,
  Rocket,
  School,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
  Users,
} from 'lucide-react'
import { useStore } from '../store'
import { BADGES, badgeLabel } from '../data'
import { EmptyState, PageHero, SectionTitle, Sparkles as SparkleDots, StarBurst, Stars } from '../components/ui'
import type { Project } from '../types'

const nodePositions = ['pos-1', 'pos-2', 'pos-3', 'pos-4', 'pos-5', 'pos-6']
const MAX_FRUITS = 6

export function AchievementTree() {
  const { state } = useStore()
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const projects = state.projects.filter((p) => p.childId === child.id)
  const completed = projects.filter((p) => p.status === 'completed')
  const active = projects.find((p) => p.status === 'in_progress')

  return (
    <div className="page-stack tree-page">
      <PageHero
        eyebrow="معرضي الخاص"
        title="شجرة إنجازاتي"
        sub="معرض مشاريعي وابتكاراتي التي أفتخر بها. كل ورقة هنا حكاية صنعتها بيديّ."
        tone="lime"
      >
        <Link to="/child/new" className="btn btn-primary"><Plus size={18} /> أضف ورقة جديدة</Link>
        <Link to="/child/badges" className="btn btn-ghost"><Award size={17} /> محفظة الأوسمة</Link>
      </PageHero>

      <section className="tree-scene" aria-label="شجرة المشاريع المكتملة">
        <div className="tree-sky">
          <span className="cloud cloud-1" />
          <span className="cloud cloud-2" />
          <span className="cloud cloud-3" />
          <span className="tree-sun"><StarBurst size={64} tone="gold" /></span>
        </div>

        <div className="tree-count-chip">
          <span className="tree-count-dot" />
          {completed.length === 0
            ? 'شجرتك تنتظر أول ورقة'
            : `${completed.length} ${completed.length === 1 ? 'ورقة' : 'أوراق'} على شجرتك`}
        </div>

        <div className="tree-body" aria-hidden="true">
          <div className="canopy c1" />
          <div className="canopy c2" />
          <div className="canopy c3" />
          <div className="canopy c4" />
          <div className="canopy c5" />
          <div className="canopy c6" />
          <div className="canopy c7" />
          <div className="canopy c8" />
          <div className="canopy c9" />
          <div className="trunk">
            <span className="trunk-root r1" />
            <span className="trunk-root r2" />
            <span className="trunk-line l1" />
            <span className="trunk-line l2" />
          </div>
          <div className="tree-ground" />
          <span className="tree-leaf tl1" />
          <span className="tree-leaf tl2" />
          <span className="tree-leaf tl3" />
          <span className="tree-leaf tl4" />
        </div>

        <div className="tree-nodes">
          {completed.length === 0 && (
            <div className="tree-empty-card">
              <StarBurst size={52} tone="lime" />
              <h3>شجرتك تنتظر أول ورقة!</h3>
              <p>أكمل مشروعك الأول وسيظهر هنا كذكرى جميلة تشجّع عليها عائلتك.</p>
              <Link to={active ? `/child/project/${active.id}` : '/child/new'} className="btn btn-primary">
                {active ? 'أكمل مشروعي الحالي' : 'ابدأ مشروعًا جديدًا'} <ArrowLeft size={16} />
              </Link>
            </div>
          )}
          {completed.slice(0, MAX_FRUITS).map((p, i) => {
            const last = p.encouragements[p.encouragements.length - 1]
            return (
              <Link
                key={p.id}
                to={`/child/tree/${p.id}`}
                className={`tree-fruit ${nodePositions[i]} ${!last ? 'no-enc' : ''}`}
                aria-label={last ? `${p.title} — ${last.relation}: ${last.message}` : `${p.title} — بانتظار تشجيع العائلة`}
              >
                <span className="fruit-medal">
                  <img src={p.image} alt="" />
                  <span className="fruit-spark"><Sparkles size={13} /></span>
                </span>
                <span className="fruit-tag">
                  <strong>{p.title}</strong>
                  {last ? (
                    <small><Heart size={11} /> {last.relation}: «{last.message}»</small>
                  ) : (
                    <small className="waiting"><Heart size={11} /> بانتظار تشجيع العائلة</small>
                  )}
                </span>
              </Link>
            )
          })}
          {completed.length > 0 &&
            Array.from({ length: Math.max(0, MAX_FRUITS - completed.length) }).map((_, i) => (
              <Link
                key={`ghost-${i}`}
                to="/child/new"
                className={`tree-fruit fruit-ghost ${nodePositions[completed.length + i]}`}
                aria-label="أضف مشروعًا جديدًا لتملأ الشجرة"
              >
                <span className="ghost-medal"><Plus size={20} /></span>
              </Link>
            ))}
        </div>

        {active && (
          <Link to={`/child/project/${active.id}`} className="sprout-chip">
            <span className="sprout-emoji">🌱</span>
            <span>
              <small>برعم جديد ينمو الآن</small>
              <strong>{active.title}</strong>
            </span>
            <ArrowLeft size={16} />
          </Link>
        )}

        {completed.length > MAX_FRUITS && (
          <Link to="/child/projects" className="tree-more-chip">
            +{completed.length - MAX_FRUITS} {completed.length - MAX_FRUITS === 1 ? 'مشروع آخر' : 'مشاريع أخرى'} في معرضي
            <ArrowLeft size={15} />
          </Link>
        )}

        <Link to="/child/new" className="tree-sign">
          <span className="sign-icon"><Rocket size={20} /></span>
          <span>اصنع ذكرى جديدة!</span>
        </Link>

        <div className="tree-ground-decor" aria-hidden="true">
          <span className="flower f1">✿</span>
          <span className="flower f2">✿</span>
          <span className="flower f3">✿</span>
          <span className="bush b1" />
          <span className="bush b2" />
        </div>
      </section>

      <div className="tree-cta-row">
        <div>
          <strong>{completed.length} {completed.length === 1 ? 'مشروع مكتمل' : 'مشاريع مكتملة'}</strong>
          <span> · {completed.reduce((n, p) => n + p.durationMinutes, 0)} دقيقة من الإبداع خارج الشاشة</span>
        </div>
        <div className="row-gap">
          <Link to="/child/projects" className="btn btn-primary"><span className="grid-ic">▦</span> عرض جميع مشاريعي</Link>
          <Link to="/child/new" className="btn btn-ghost">مشروع جديد <Plus size={16} /></Link>
        </div>
      </div>
    </div>
  )
}

export function TreeProjectDetail() {
  const { projectId } = useParams()
  const { state } = useStore()
  const navigate = useNavigate()
  const project = state.projects.find((p) => p.id === projectId)

  if (!project) {
    return (
      <EmptyState
        title="لم نجد صفحة الإنجاز"
        text="ربما الرابط قديم. عد إلى شجرة إنجازاتك واكتشف مشاريعك."
        action={<Link to="/child/tree" className="btn btn-primary"><TreePine size={17} /> شجرة إنجازاتي</Link>}
      />
    )
  }

  const child = state.children.find((c) => c.id === project.childId)
  const article = state.articles.find((a) => a.projectId === project.id && a.childId === project.childId)
  const doneSteps = project.steps.filter((s) => s.done).length
  const badgeIds = new Set<string>()
  project.encouragements.forEach((e) => e.badges.forEach((b) => badgeIds.add(b)))
  if (project.schoolInspirationAward) badgeIds.add('school-inspiration')
  const completed = project.status === 'completed'

  return (
    <div className="page-stack tree-detail-page">
      <div className="inline-top">
        <Link to="/child/tree" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> شجرة إنجازاتي</Link>
        <span className="step-pill"><Lock size={13} /> معرض خاص بالعائلة</span>
      </div>

      <section className="achievement-hero card">
        <div className="achievement-art">
          <span className="art-blob" aria-hidden="true" />
          <img src={project.image} alt={project.title} />
          <span className={`status-chip floating ${completed ? 'completed' : 'in_progress'}`}>
            {completed ? <><Check size={14} /> إنجاز مكتمل</> : 'قيد التنفيذ'}
          </span>
          <SparkleDots />
        </div>
        <div className="achievement-copy">
          <span className="eyebrow">{project.category} · {project.mode === 'family' ? 'مشروع عائلي' : 'عمل فردي'} · {project.completedAt ?? project.createdAt}</span>
          <h1>{project.title}</h1>
          <p className="achievement-summary">{project.summary}</p>
          {completed && project.learned && (
            <blockquote className="learned-quote">
              <Sparkles size={18} />
              <p><strong>ماذا تعلّمت؟</strong> {project.learned}</p>
            </blockquote>
          )}
          <div className="achievement-stats">
            <div><Clock3 size={18} /><strong>{project.durationMinutes}</strong><span>دقيقة تنفيذ</span></div>
            <div><Check size={18} /><strong>{doneSteps} / {project.steps.length}</strong><span>خطوات مكتملة</span></div>
            <div><Heart size={18} /><strong>{project.encouragements.length}</strong><span>رسالة تشجيع</span></div>
          </div>
          <div className="achievement-badges">
            {Array.from(badgeIds).map((id) => (
              <span key={id} className="badge-pill"><Award size={14} /> {badgeLabel(id)}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="detail-grid">
        <div className="detail-main">
          <SectionTitle title="رسائل التشجيع" sub="كلمات عائلتك التي ترافق هذه الذكرى." />
          {project.encouragements.length === 0 ? (
            <div className="card soft-empty">
              <span className="big-emoji">💌</span>
              <div>
                <strong>لا توجد رسائل تشجيع بعد</strong>
                <p>{completed ? 'أخبر عائلتك عن إنجازك، وستصل رسائلهم ونجومهم إلى هنا.' : 'أكمل المشروع وسيصل إشعار لعائلتك لتشجيعك.'}</p>
              </div>
            </div>
          ) : (
            <div className="enc-message-list">
              {project.encouragements.map((e) => (
                <article key={e.id} className="enc-message card">
                  <div className="enc-message-head">
                    <span className="enc-avatar">{e.relation === 'ماما' || e.from.includes('أم') ? '👩🏻' : e.relation === 'بابا' || e.from.includes('أب') ? '👨🏽' : '🧑🏻'}</span>
                    <div>
                      <strong>رسالة {e.relation}</strong>
                      <small>{e.from} · {e.date}</small>
                    </div>
                    <Stars value={e.stars} size={18} />
                  </div>
                  <p>«{e.message}»</p>
                  <div className="enc-badges">
                    {e.badges.map((b) => <span key={b} className="mini-badge">{badgeLabel(b)}</span>)}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="detail-side">
          <div className="card detail-actions-card">
            <h3>ماذا بعد؟</h3>
            {completed ? (
              <>
                {article?.status === 'published' ? (
                  <>
                    <div className="story-status published"><Check size={15} /> قصتك منشورة في الجريدة</div>
                    <Link to={`/school/newspaper/${article.id}`} className="btn btn-primary btn-block"><BookOpen size={17} /> اقرأ مقالي في الجريدة</Link>
                  </>
                ) : article && ['pending_parent', 'pending_review', 'draft'].includes(article.status) ? (
                  <>
                    <div className="story-status pending">
                      {article.status === 'pending_review' ? 'قصتك لدى المعلم للمراجعة' : article.status === 'draft' ? 'مسودتك محفوظة' : 'قصتك بانتظار موافقة ولي الأمر'}
                    </div>
                    <Link to={`/child/published/${article.id}`} className="btn btn-blush btn-block">تابع حالة قصتي <ArrowLeft size={16} /></Link>
                  </>
                ) : article?.status === 'changes_requested' ? (
                  <>
                    <div className="story-status revise">هناك ملاحظة بسيطة على القصة</div>
                    <Link to={`/child/published/${article.id}`} className="btn btn-blush btn-block">اقرأ الملاحظة وعدّل <ArrowLeft size={16} /></Link>
                  </>
                ) : child?.linkedToSchool ? (
                  <>
                    <p className="side-help">حوّل هذا الإنجاز إلى قصة ملهمة يقرأها زملاؤك في الجريدة المدرسية.</p>
                    <Link to={`/child/project/${project.id}/story`} className="btn btn-blush btn-block"><BookOpen size={17} /> اكتب قصة مشروعي للجريدة</Link>
                  </>
                ) : (
                  <div className="link-school-hint">
                    <School size={20} />
                    <p>لنشر القصة في الجريدة المدرسية، اطلب من ولي أمرك ربط حسابك بالمدرسة من مساحته باستخدام رمز الانضمام.</p>
                  </div>
                )}
                <button className="btn btn-ghost btn-block" onClick={() => navigate('/child/tree')}><TreePine size={17} /> العودة إلى الشجرة</button>
              </>
            ) : (
              <>
                <p className="side-help">مشروعك ما زال ينمو! أكمل الخطوات المتبقية ليصبح إنجازًا مكتملًا في شجرتك.</p>
                <Link to={`/child/project/${project.id}`} className="btn btn-primary btn-block"><Rocket size={17} /> أكمل المشروع <ArrowLeft size={16} /></Link>
              </>
            )}
          </div>

          <div className="privacy-note">
            <ShieldCheck size={18} />
            <p>هذه الذكرى ورسائل العائلة خاصة بك وبعائلتك فقط. لا يستطيع المعلم أو المدرسة الوصول إلى معرضك الخاص أو تعليقات أسرتك.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function BadgesCabinet() {
  const { state } = useStore()
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const projects = state.projects.filter((p) => p.childId === child.id)
  const counts = new Map<string, number>()
  projects.forEach((p) => {
    p.encouragements.forEach((e) => e.badges.forEach((b) => counts.set(b, (counts.get(b) ?? 0) + 1)))
    if (p.schoolInspirationAward) counts.set('school-inspiration', (counts.get('school-inspiration') ?? 0) + 1)
  })
  const earnedCount = Array.from(counts.keys()).filter((id) => BADGES.some((b) => b.id === id)).length
  const groups = [
    { kind: 'فردية', title: 'أوسمتي الفردية', sub: 'تقدّر محاولتك ولمستك الخاصة في كل مشروع.', tone: 'lime' },
    { kind: 'عائلية', title: 'أوسمة العائلة', sub: 'تُمنح للمشاريع المشتركة وتبقى في محفظتك للأبد.', tone: 'blush' },
    { kind: 'مدرسية', title: 'أوسمة المدرسة', sub: 'تقدير من المدرسة عندما تُنشر قصتك في الجريدة.', tone: 'plum' },
  ] as const

  return (
    <div className="page-stack badges-page">
      <PageHero
        eyebrow="محفظة الأوسمة"
        title="أوسمتي وذكرياتي"
        sub="أوسمة تقدّر المحاولة والإبداع والتعاون، وليست درجات. كل وسام يحكي خطوة خطوتها بيديك."
        tone="mauve"
      >
        <Link to="/child/tree" className="btn btn-primary"><TreePine size={18} /> شجرة إنجازاتي</Link>
        <Link to="/child/new" className="btn btn-ghost"><Plus size={17} /> مشروع جديد</Link>
      </PageHero>

      <section className="badge-progress-card card">
        <div className="badge-progress-copy">
          <span className="sticker sticker-dark"><Award size={14} /> محفظتك</span>
          <h2>جمعت {earnedCount} من {BADGES.length} أوسمة</h2>
          <p>شارك في مشروع جديد، أو أكمل مشروعك الحالي، أو اكتب قصة للجريدة لتفتح المزيد.</p>
        </div>
        <div className="badge-progress-visual">
          <span className="big-count">{earnedCount}<small>/{BADGES.length}</small></span>
          <div className="progress-track"><span style={{ width: `${Math.round((earnedCount / BADGES.length) * 100)}%` }} /></div>
        </div>
      </section>

      {groups.map((group) => {
        const list = BADGES.filter((b) => b.kind === group.kind)
        const groupEarned = list.filter((b) => counts.has(b.id)).length
        return (
          <section key={group.kind} className="badge-group">
            <SectionTitle
              eyebrow={`${groupEarned} من ${list.length}`}
              title={group.title}
              sub={group.sub}
              tone={group.tone === 'plum' ? 'plain' : group.tone}
            />
            <div className="badges-grid">
              {list.map((badge) => {
                const earned = counts.has(badge.id)
                const count = counts.get(badge.id) ?? 0
                return (
                  <article key={badge.id} className={`badge-card tone-${badge.tone} ${earned ? 'earned' : 'locked'}`}>
                    <div className="badge-card-top">
                      <span className="badge-icon">{earned ? badge.icon : <Lock size={22} />}</span>
                      <span className={`badge-state ${earned ? 'on' : ''}`}>
                        {earned ? <><Check size={13} /> مكتسب{count > 1 ? ` ×${count}` : ''}</> : 'مقفل'}
                      </span>
                    </div>
                    <h3>{badge.label}</h3>
                    <p>{badge.desc}</p>
                    <small>{earned ? 'أضافه ولي أمرك في رسالة تشجيع' : group.kind === 'مدرسية' ? 'يُمنح عند نشر قصتك في الجريدة' : group.kind === 'عائلية' ? 'يُمنح ضمن مشروع عائلي' : 'يُمنح مع تشجيع العائلة'}</small>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}

      <div className="privacy-note">
        <ShieldCheck size={18} />
        <p>الأوسمة تقديرية للتحفيز والاحتفاء بالتجربة، وليست مقياسًا علميًا معتمدًا أو تقييمًا دراسيًا. لا تظهر إلا لك ولعائلتك.</p>
      </div>
    </div>
  )
}

export function InProgressSummary({ project }: { project: Project }) {
  return (
    <div className="card">
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
    </div>
  )
}
