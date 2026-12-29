import { useMemo, useState } from 'react'
import { asset } from '../../lib/asset'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  Heart,
  Lightbulb,
  Palette,
  Plus,
  Rocket,
  Sparkles,
  Star,
  TreePine,
  Trophy,
} from 'lucide-react'
import { useStore } from '../../store'
import { BADGES, badgeLabel } from '../../data'
import { PageHero, SectionTitle, StarBurst, Stars, EmptyState } from '../../components/ui'
import type { Project } from '../../types'

const ideaChips = [
  { title: 'روبوت يرتب مكتبي', desc: 'روبوتات', icon: '🤖', q: 'أريد أن أصنع روبوتًا يساعدني في ترتيب مكتبي وحمل الأقلام.' },
  { title: 'حديقة من العلب القديمة', desc: 'بيئة', icon: '🌱', q: 'أريد أن أصنع حديقة صغيرة من العلب القديمة على الشرفة.' },
  { title: 'بيت يعمل بالشمس', desc: 'طاقة', icon: '☀️', q: 'أريد أن أصنع بيتًا صغيرًا يعمل بالطاقة الشمسية.' },
]

export function ChildHome() {
  const { state } = useStore()
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const projects = state.projects.filter((p) => p.childId === child.id)
  const active = projects.find((p) => p.status === 'in_progress')
  const completed = projects.filter((p) => p.status === 'completed')
  const completedMinutes = completed.reduce((sum, p) => sum + p.durationMinutes, 0)
  const allEnc = projects.flatMap((p) => p.encouragements)
  const latestEnc = allEnc[allEnc.length - 1]
  const encProject = projects.find((p) => p.encouragements.some((e) => e.id === latestEnc?.id))
  const earnedIds = new Set<string>()
  projects.forEach((p) => {
    p.encouragements.forEach((e) => e.badges.forEach((b) => earnedIds.add(b)))
    if (p.schoolInspirationAward) earnedIds.add('school-inspiration')
  })
  const totalStars = projects.reduce((sum, p) => {
    const last = p.encouragements[p.encouragements.length - 1]
    return sum + (last?.stars ?? 0)
  }, 0)

  const doneSteps = active ? active.steps.filter((s) => s.done).length : 0
  const stepPct = active ? Math.round((doneSteps / active.steps.length) * 100) : 0
  const currentStep = active ? active.steps[Math.min(active.currentStep, active.steps.length - 1)] : null
  const nextBadge = BADGES.find((b) => b.kind === 'فردية' && !earnedIds.has(b.id))

  return (
    <div className="page-stack home-page">
      <PageHero
        eyebrow={`مساحة ${child.name} · مستوى ٣`}
        title={`مرحبًا ${child.name}! جاهز تخترع شيئًا اليوم؟`}
        sub="عندك أفكار أكبر من الشاشة. اختر فكرة، جرّبها بيديك، وخلّها تصير ملموسة!"
        tone="lime"
        image={asset('/assets/hero.png')}
        imageAlt="محمد وصديقه الروبوت"
      >
        <Link to="/child/new" className="btn btn-primary btn-lg">
          <Plus size={20} /> ابدأ فكرة جديدة
        </Link>
        {active ? (
          <Link to={`/child/project/${active.id}`} className="btn btn-ghost btn-lg">
            أكمل مشروعي <ArrowLeft size={17} />
          </Link>
        ) : (
          <Link to="/child/projects" className="btn btn-ghost btn-lg">
            شاهد مشاريعي <ArrowLeft size={17} />
          </Link>
        )}
      </PageHero>

      <section className="stat-strip" aria-label="ملخص إنجازاتي">
        <div className="stat-card tone-lime">
          <span className="stat-ic"><Rocket size={20} /></span>
          <strong>{completed.length}</strong>
          <span>مشاريع مكتملة</span>
        </div>
        <div className="stat-card tone-blush">
          <span className="stat-ic"><Clock3 size={20} /></span>
          <strong>{completedMinutes}</strong>
          <span>دقيقة خارج الشاشة</span>
        </div>
        <div className="stat-card tone-mauve">
          <span className="stat-ic"><Star size={20} /></span>
          <strong>{totalStars}</strong>
          <span>نجمة تشجيع</span>
        </div>
        <div className="stat-card tone-paper">
          <span className="stat-ic"><Trophy size={20} /></span>
          <strong>{earnedIds.size}</strong>
          <span>وسام في المحفظة</span>
        </div>
      </section>

      <div className="home-grid">
        <div className="home-main">
          {active ? (
            <section className="current-project-card card">
              <div className="current-project-copy">
                <span className="sticker sticker-lime">
                  <Flame size={13} /> مشروعك الحالي
                </span>
                <h2>{active.title}</h2>
                <p>{active.summary}</p>
                <div className="progress-row">
                  <div className="progress-track">
                    <span style={{ width: `${stepPct}%` }} />
                  </div>
                  <strong>{stepPct}٪</strong>
                </div>
                <div className="next-step-row">
                  <span className="step-num">{active.currentStep + 1}</span>
                  <div>
                    <small>خطوتك التالية</small>
                    <strong>{currentStep?.title}</strong>
                  </div>
                  <span className="time-pill"><Clock3 size={14} /> {currentStep?.minutes} د</span>
                </div>
                <Link to={`/child/project/${active.id}`} className="btn btn-primary btn-lg">
                  أكمل الخطوة {active.currentStep + 1} <ArrowLeft size={18} />
                </Link>
              </div>
              <div className="current-project-art">
                <span className="art-blob" aria-hidden="true" />
                <img src={active.image} alt={active.title} />
                <span className="art-badge">{doneSteps} من {active.steps.length} خطوات</span>
              </div>
            </section>
          ) : (
            <section className="card start-fresh-card">
              <StarBurst size={58} tone="lime" />
              <div>
                <h2>شجرة إنجازاتك جاهزة لفرع جديد!</h2>
                <p>حوّل أي فكرة تدور في بالك إلى مشروع تتحدث عنه العائلة كلها.</p>
                <Link to="/child/new" className="btn btn-primary">
                  <Plus size={18} /> ابدأ فكرة جديدة
                </Link>
              </div>
            </section>
          )}

          <section>
            <SectionTitle
              title="من وحي فضولك"
              sub="اضغط على أي فكرة وسنبدأ معًا من هناك."
              action={<Link to="/child/new" className="text-btn">اكتب فكرتي بنفسي <ArrowLeft size={15} /></Link>}
            />
            <div className="idea-row">
              {ideaChips.map((idea) => (
                <Link key={idea.title} to={`/child/new?idea=${encodeURIComponent(idea.q)}`} className="idea-card">
                  <span className="idea-emoji">{idea.icon}</span>
                  <span className="idea-tag">{idea.desc}</span>
                  <strong>{idea.title}</strong>
                  <span className="idea-go">جرّب هذه الفكرة <ArrowLeft size={15} /></span>
                </Link>
              ))}
            </div>
          </section>

          <section className="how-strip">
            <div className="how-step">
              <span><Lightbulb size={20} /></span>
              <div><strong>١. احكِ فكرتك</strong><small>بالكتابة أو الصوت أو الرسم</small></div>
            </div>
            <div className="how-step">
              <span><Sparkles size={20} /></span>
              <div><strong>٢. تلميحات وخطة</strong><small>تساعدك… ولا تحلّ مكانك</small></div>
            </div>
            <div className="how-step">
              <span><Rocket size={20} /></span>
              <div><strong>٣. نفّذ بيديك</strong><small>وابتعد عن الشاشة قليلًا</small></div>
            </div>
            <div className="how-step">
              <span><Heart size={20} /></span>
              <div><strong>٤. احتفِ بإنجازك</strong><small>مع عائلتك ومدرستك</small></div>
            </div>
          </section>
        </div>

        <aside className="home-side">
          {latestEnc ? (
            <section className="side-card enc-spotlight">
              <div className="enc-spotlight-head">
                <span className="enc-heart"><Heart size={18} fill="currentColor" /></span>
                <span>آخر تشجيع وصلك</span>
              </div>
              <p>«{latestEnc.message}»</p>
              <Stars value={latestEnc.stars} size={20} />
              <div className="enc-meta">
                <span>— {latestEnc.relation}</span>
                {encProject && (
                  <Link to={`/child/tree/${encProject.id}`} className="text-btn">
                    شاهد الإنجاز <ArrowLeft size={14} />
                  </Link>
                )}
              </div>
              <div className="enc-badges">
                {latestEnc.badges.slice(0, 3).map((b) => (
                  <span key={b} className="mini-badge">{badgeLabel(b)}</span>
                ))}
              </div>
            </section>
          ) : (
            <section className="side-card enc-spotlight">
              <div className="enc-spotlight-head"><span className="enc-heart"><Heart size={18} /></span><span>التشجيع ينتظرك</span></div>
              <p>أكمل مشروعك الأول وسيرسل لك ولي أمرك كلمة دافئة ونجومًا!</p>
            </section>
          )}

          {nextBadge && (
            <section className="side-card next-badge-card">
              <div className="next-badge-top">
                <span className="badge-orb">{nextBadge.icon}</span>
                <div>
                  <small>الوسام القادم</small>
                  <strong>{nextBadge.label}</strong>
                </div>
              </div>
              <p>{nextBadge.desc}</p>
              <div className="progress-track thin"><span style={{ width: '42%' }} /></div>
              <div className="next-badge-foot">
                <small>{earnedIds.size} من {BADGES.length} أوسمة</small>
                <Link to="/child/badges" className="text-btn">المحفظة <ArrowLeft size={14} /></Link>
              </div>
            </section>
          )}

          <section className="side-card tree-teaser">
            <div className="tree-teaser-top">
              <span className="tree-ic"><TreePine size={20} /></span>
              <div>
                <small>معرضك الخاص</small>
                <strong>شجرة إنجازاتي</strong>
              </div>
            </div>
            <div className="tree-teaser-thumbs">
              {completed.slice(0, 3).map((p) => (
                <Link key={p.id} to={`/child/tree/${p.id}`}>
                  <img src={p.image} alt={p.title} />
                </Link>
              ))}
              {completed.length === 0 && <p>أول مشروع مكتمل سيظهر هنا كورقة جديدة.</p>}
            </div>
            <Link to="/child/tree" className="btn btn-soft btn-block">
              افتح الشجرة <ArrowLeft size={16} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}

export function ChildProjects() {
  const { state } = useStore()
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed'>('all')
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const projects = state.projects.filter((p) => p.childId === child.id)
  const filtered = projects.filter((p) => (filter === 'all' ? true : p.status === filter))

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="مشاريعي"
        title="كل فكرة تستحق أن تصير واقعًا"
        sub="من هنا تكمل ما بدأته، تفتح إنجازاتك، أو تحوّل مشروعًا مكتملًا إلى قصة للجريدة."
        tone="mauve"
      >
        <Link to="/child/new" className="btn btn-primary btn-lg"><Plus size={19} /> مشروع جديد</Link>
      </PageHero>

      <div className="filter-tabs" role="tablist" aria-label="تصفية المشاريع">
        {([
          ['all', `الكل (${projects.length})`],
          ['in_progress', `قيد التنفيذ (${projects.filter((p) => p.status === 'in_progress').length})`],
          ['completed', `مكتملة (${projects.filter((p) => p.status === 'completed').length})`],
        ] as const).map(([key, label]) => (
          <button key={key} role="tab" aria-selected={filter === key} className={`filter-tab ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Rocket size={34} />}
          title="لا توجد مشاريع هنا بعد"
          text="كل اختراع عظيم يبدأ بفكرة صغيرة. خلّينا نبدأ واحدة!"
          action={<Link to="/child/new" className="btn btn-primary"><Plus size={18} /> ابدأ مشروعًا</Link>}
        />
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
          <Link to="/child/new" className="project-new-card">
            <span><Plus size={28} /></span>
            <strong>عندك فكرة جديدة؟</strong>
            <small>احكِها لنا وسنحوّلها إلى خطة ممتعة.</small>
          </Link>
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const { state } = useStore()
  const article = state.articles.find((a) => a.projectId === project.id && a.childId === project.childId)
  const doneSteps = project.steps.filter((s) => s.done).length
  const pct = Math.round((doneSteps / project.steps.length) * 100)
  const lastEnc = project.encouragements[project.encouragements.length - 1]

  return (
    <article className={`project-card card ${project.status === 'completed' ? 'completed' : 'in-progress'}`}>
      <div className="project-card-art">
        <img src={project.image} alt={project.title} />
        <span className={`status-chip ${project.status}`}>
          {project.status === 'completed' ? <><CheckCircle2 size={14} /> مكتمل</> : <><Flame size={14} /> قيد التنفيذ</>}
        </span>
        <span className="category-chip">{project.category}</span>
      </div>
      <div className="project-card-body">
        <div className="project-card-title">
          <h3>{project.title}</h3>
          {project.status === 'completed' && <span className="duration-chip"><Clock3 size={13} /> {project.durationMinutes} دقيقة</span>}
        </div>
        <p>{project.summary}</p>

        {project.status === 'in_progress' ? (
          <>
            <div className="progress-row">
              <div className="progress-track"><span style={{ width: `${pct}%` }} /></div>
              <strong>{pct}٪</strong>
            </div>
            <div className="project-card-foot">
              <small>الخطوة {project.currentStep + 1} من {project.steps.length}</small>
              <Link to={`/child/project/${project.id}`} className="btn btn-primary btn-sm">
                أكمل المشروع <ArrowLeft size={15} />
              </Link>
            </div>
          </>
        ) : (
          <>
            {lastEnc ? (
              <div className="project-enc-line">
                <Stars value={lastEnc.stars} size={16} />
                <span>«{lastEnc.message}»</span>
              </div>
            ) : (
              <div className="project-enc-line muted"><Heart size={15} /> بانتظار تشجيع العائلة</div>
            )}
            <div className="project-card-foot wrap">
              <Link to={`/child/tree/${project.id}`} className="btn btn-soft btn-sm">
                <TreePine size={15} /> صفحة الإنجاز
              </Link>
              {article?.status === 'published' ? (
                <Link to={`/school/newspaper/${article.id}`} className="btn btn-dark btn-sm">
                  <BookOpen size={15} /> قصتي في الجريدة
                </Link>
              ) : article && ['pending_parent', 'pending_review'].includes(article.status) ? (
                <Link to={`/child/published/${article.id}`} className="btn btn-blush btn-sm">
                  <Clock3 size={15} /> قيد الموافقة
                </Link>
              ) : article?.status === 'changes_requested' ? (
                <Link to={`/child/project/${project.id}/story`} className="btn btn-blush btn-sm">
                  <Palette size={15} /> عدّل قصتك
                </Link>
              ) : (
                <Link to={`/child/project/${project.id}/story`} className="btn btn-blush btn-sm">
                  <BookOpen size={15} /> اكتب قصة للجريدة
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  )
}
