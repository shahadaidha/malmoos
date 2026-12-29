import { useMemo, useState } from 'react'
import { asset } from '../lib/asset'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Heart,
  Lock,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
} from 'lucide-react'
import { useStore } from '../store'
import { EmptyState, PageHero, Sparkles as SparkleDots, StarBurst, useToast } from '../components/ui'
import { bulletinThemes } from '../data'

async function copyLink(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}

export function NewspaperPage() {
  const { state } = useStore()
  const [theme, setTheme] = useState('all')
  const [query, setQuery] = useState('')
  const toast = useToast()
  const published = useMemo(() => state.articles.filter((a) => a.status === 'published'), [state.articles])
  const featured = published.find((a) => a.featured) ?? published[0]
  const rest = published.filter((a) => a.id !== featured?.id)

  const filtered = rest.filter((a) => {
    const themeOk = theme === 'all' || a.skills.includes(theme)
    const q = query.trim()
    const queryOk = !q || `${a.title} ${a.excerpt} ${a.childName} ${a.className}`.includes(q)
    return themeOk && queryOk
  })

  const featuredMatches =
    featured &&
    (theme === 'all' || featured.skills.includes(theme)) &&
    (!query.trim() || `${featured.title} ${featured.excerpt} ${featured.childName}`.includes(query.trim()))

  const shareArticle = async (id: string, title: string) => {
    const url = `${window.location.origin}/school/newspaper/${id}`
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `اقرأ «${title}» في جريدة ملموس المدرسية`, url })
        return
      } catch {
        return
      }
    }
    const ok = await copyLink(url)
    toast(ok ? 'نسخنا رابط القصة، شاركه مع من تحب.' : 'انسخ الرابط من شريط العنوان لمشاركته.', ok ? 'success' : 'info')
  }

  return (
    <div className="page-stack newspaper-page">
      <PageHero
        eyebrow="جريدة المدرسة · أعداد ملموس"
        title="أفكار صغيرة… تصنع أثرًا كبيرًا"
        sub="هنا تُنشر قصص المشاريع التي اعتمدها المعلم بعد موافقة ولي الأمر. اقرأ، استلهم، واحتفِ بمخترعي مدرستنا."
        tone="blush"
        image={asset('/assets/robot.png')}
        imageAlt="روبوت من صنع طفل"
      >
        <span className="hero-pill"><ShieldCheck size={16} /> كل قصة معتمدة من المعلم وولي الأمر</span>
      </PageHero>

      <div className="paper-meta-bar">
        <div className="paper-meta-item">
          <BookOpen size={18} />
          <div><strong>{published.length}</strong><span>قصة منشورة</span></div>
        </div>
        <div className="paper-meta-item">
          <Users size={18} />
          <div><strong>{new Set(published.map((a) => a.childName)).size}</strong><span>مخترعًا ومخترعة</span></div>
        </div>
        <div className="paper-meta-item">
          <Heart size={18} />
          <div><strong>{published.reduce((sum, a) => sum + a.likes, 0)}</strong><span>إعجاب من القراء</span></div>
        </div>
        <div className="paper-meta-item">
          <CalendarDays size={18} />
          <div><strong>العدد الرابع</strong><span>الفصل الدراسي الثاني</span></div>
        </div>
      </div>

      <div className="news-toolbar">
        <div className="theme-chips">
          {bulletinThemes.map((t) => (
            <button key={t.id} className={`pick-chip ${theme === t.id ? 'selected' : ''}`} onClick={() => setTheme(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="search-box compact">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في الجريدة…" />
        </div>
      </div>

      {published.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={34} />}
          title="الجريدة تستعد لعددها الأول"
          text="عندما يعتمد المعلم أول قصة، ستظهر هنا بكل فخر."
        />
      ) : (
        <>
          {featured && featuredMatches && (
            <article className="featured-story">
              <div className="featured-story-art">
                <img src={featured.image} alt={featured.title} />
                <span className="sticker sticker-lime"><Star size={13} /> القصة الرئيسية</span>
                <SparkleDots className="featured-sparkles" />
              </div>
              <div className="featured-story-copy">
                <span className="eyebrow">{featured.className} · {featured.createdAt}</span>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <div className="byline">
                  <span className="byline-avatar">{featured.childName.charAt(0)}</span>
                  <div>
                    <strong>{featured.childName}</strong>
                    <small>كاتب ومخترع · {featured.className}</small>
                  </div>
                </div>
                <div className="skill-row">
                  {featured.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
                </div>
                <div className="featured-actions">
                  <Link to={`/school/newspaper/${featured.id}`} className="btn btn-primary btn-lg">
                    <BookOpen size={18} /> اقرأ القصة كاملة <ArrowLeft size={16} />
                  </Link>
                  <button className="btn btn-ghost btn-lg" onClick={() => shareArticle(featured.id, featured.title)}>
                    <Share2 size={17} /> شارك
                  </button>
                </div>
                <div className="featured-stats">
                  <span><Heart size={15} /> {featured.likes} إعجاب</span>
                  <span><MessageCircle size={15} /> {featured.comments} تعليق</span>
                </div>
              </div>
            </article>
          )}

          <div className="news-section-head">
            <div>
              <span className="eyebrow">من أعدادنا السابقة</span>
              <h2>قصص من مدرستنا</h2>
            </div>
            <StarBurst size={46} tone="plum" />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search size={32} />}
              title="لا توجد قصص بهذا الموضوع"
              text="جرّب موضوعًا آخر أو اعرض كل القصص."
              action={(
                <button className="btn btn-soft" onClick={() => { setTheme('all'); setQuery('') }}>
                  عرض كل القصص
                </button>
              )}
            />
          ) : (
            <div className="news-grid">
              {filtered.map((a, i) => (
                <article key={a.id} className="news-card card hover-lift">
                  <Link to={`/school/newspaper/${a.id}`} className="news-card-img">
                    <img src={a.image} alt={a.title} />
                    <span className={`sticker ${i % 2 === 0 ? 'sticker-blush' : 'sticker-lime'}`}>{a.skills[0] ?? 'ابتكار'}</span>
                  </Link>
                  <div className="news-card-copy">
                    <span className="eyebrow">{a.className} · {a.createdAt}</span>
                    <h3><Link to={`/school/newspaper/${a.id}`}>{a.title}</Link></h3>
                    <p>{a.excerpt}</p>
                    <div className="skill-row">
                      {a.skills.slice(0, 3).map((s) => <span key={s} className="skill-pill">{s}</span>)}
                    </div>
                    <div className="news-card-foot">
                      <div className="byline compact">
                        <span className="byline-avatar sm">{a.childName.charAt(0)}</span>
                        <strong>{a.childName}</strong>
                      </div>
                      <div className="news-card-stats">
                        <span><Heart size={14} /> {a.likes}</span>
                        <Link to={`/school/newspaper/${a.id}`} className="news-read-link">اقرأ <ArrowLeft size={14} /></Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      <section className="news-approval-strip">
        <div className="news-approval-step">
          <span className="step-num">١</span>
          <div><strong>يكتب الطفل قصته</strong><p>من مشروع مكتمل وفي مساحة المدرسة الآمنة.</p></div>
        </div>
        <span className="strip-arrow"><ArrowLeft size={22} /></span>
        <div className="news-approval-step">
          <span className="step-num blush">٢</span>
          <div><strong>يوافق ولي الأمر</strong><p>يرى النص والصورة قبل إرساله للمدرسة.</p></div>
        </div>
        <span className="strip-arrow"><ArrowLeft size={22} /></span>
        <div className="news-approval-step">
          <span className="step-num dark">٣</span>
          <div><strong>يعتمد المعلم النشر</strong><p>بعد التحقق من ملاءمة القصة والصورة.</p></div>
        </div>
        <span className="strip-arrow"><ArrowLeft size={22} /></span>
        <div className="news-approval-step">
          <span className="step-num lime">٤</span>
          <div><strong>تُنشر في الجريدة</strong><p>ويصل الطفل والعائلة إشعار بالاحتفال.</p></div>
        </div>
      </section>

      <div className="privacy-note">
        <Lock size={18} />
        <p>ما لا يظهر هنا أبدًا: صور مشاريع الطفل الخاصة، شجرة إنجازاته، أوسمته، أو رسائل تشجيع عائلته. الجريدة تعرض القصص المعتمدة للنشر فقط.</p>
      </div>
    </div>
  )
}

export function ArticlePage() {
  const { articleId } = useParams()
  const { state, toggleLike } = useStore()
  const toast = useToast()
  const article = state.articles.find((a) => a.id === articleId)

  if (!article || article.status !== 'published') {
    return (
      <EmptyState
        icon={<Lock size={34} />}
        title="هذه القصة غير متاحة"
        text="القصة لم تُنشر في الجريدة المدرسية. قد تكون قيد المراجعة أو تحتاج تعديلًا."
        action={<Link to="/school/newspaper" className="btn btn-primary"><ArrowRight size={16} /> العودة إلى الجريدة</Link>}
      />
    )
  }

  const paragraphs = article.body.split('\n').filter((p) => p.trim())
  const related = state.articles.filter((a) => a.status === 'published' && a.id !== article.id).slice(0, 3)
  const homeByRole: Record<string, string> = {
    child: '/child',
    parent: '/family',
    teacher: '/school/review',
    admin: '/school',
  }
  const backTo = state.session ? homeByRole[state.session] ?? '/school/newspaper' : '/school/newspaper'

  const like = () => {
    toggleLike(article.id)
    if (!article.likedByUser) toast('شكرًا لك! وصل إعجابك إلى الكاتب الصغير.')
  }

  const share = async () => {
    const url = `${window.location.origin}/school/newspaper/${article.id}`
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text: `اقرأ «${article.title}» في جريدة ملموس المدرسية`, url })
        return
      } catch {
        return
      }
    }
    const ok = await copyLink(url)
    toast(ok ? 'نسخنا رابط القصة إلى الحافظة.' : 'انسخ الرابط من شريط العنوان لمشاركته.', ok ? 'success' : 'info')
  }

  return (
    <div className="page-stack article-page">
      <div className="inline-top">
        <Link to="/school/newspaper" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> جريدة المدرسة</Link>
        <Link to={backTo} className="btn btn-ghost btn-sm">مساحتي</Link>
      </div>

      <article className="article-shell">
        <header className="article-head">
          <span className="sticker sticker-lime"><Star size={13} /> قصة معتمدة · {article.className}</span>
          <h1>{article.title}</h1>
          <p className="article-excerpt">{article.excerpt}</p>
          <div className="article-byline-row">
            <div className="byline">
              <span className="byline-avatar">{article.childName.charAt(0)}</span>
              <div>
                <strong>{article.childName}</strong>
                <small>كاتب ومخترع · {article.className}</small>
              </div>
            </div>
            <div className="article-meta">
              <span><CalendarDays size={15} /> {article.createdAt}</span>
              <span><Clock3 size={15} /> قراءة ٣ دقائق</span>
              <span><Eye size={15} /> {article.likes + 120} قراءة</span>
            </div>
          </div>
        </header>

        <div className="article-hero">
          <img src={article.image} alt={article.title} />
          <SparkleDots className="article-sparkles" />
          <StarBurst size={60} tone="lime" className="article-burst" />
        </div>

        <div className="article-layout">
          <div className="article-body">
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'lead-para' : ''}>{p}</p>
            ))}

            <div className="learned-quote article-learned">
              <Sparkles size={20} />
              <p><strong>ماذا تعلّم {article.childName}؟</strong> {article.learned}</p>
            </div>

            <div className="article-skills">
              <h4>مهارات استخدمها في مشروعه</h4>
              <div className="skill-row">
                {article.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
              </div>
            </div>

            <div className="article-actions">
              <button className={`like-btn ${article.likedByUser ? 'liked' : ''}`} onClick={like} aria-pressed={article.likedByUser}>
                <Heart size={19} fill={article.likedByUser ? 'currentColor' : 'none'} />
                <span>{article.likedByUser ? 'أعجبني' : 'أعجبني'}</span>
                <em>{article.likes}</em>
              </button>
              <button className="btn btn-ghost" onClick={share}><Share2 size={17} /> شارك القصة</button>
              <span className="article-comments"><MessageCircle size={16} /> {article.comments} تعليقًا</span>
            </div>

            <div className="article-approval-card">
              <ShieldCheck size={22} />
              <div>
                <strong>قصة موثوقة</strong>
                <p>اعتمد ولي أمر {article.childName} محتوى القصة، ثم راجعها المعلم وتأكد من ملاءمتها للنشر قبل ظهورها هنا.</p>
              </div>
            </div>
          </div>

          <aside className="article-side">
            <div className="card article-side-card">
              <span className="eyebrow">صاحب القصة</span>
              <div className="article-author">
                <span className="byline-avatar lg">{article.childName.charAt(0)}</span>
                <div>
                  <strong>{article.childName}</strong>
                  <small>{article.className}</small>
                </div>
              </div>
              <div className="author-honor">
                <Trophy size={18} />
                <p>حصل على وسام «ملهم المدرسة» بعد نشر قصته.</p>
              </div>
              <CheckCircle2 size={16} className="author-check" />
              <small className="author-verified">تمت الموافقة والاعتماد</small>
            </div>

            {related.length > 0 && (
              <div className="card article-side-card">
                <span className="eyebrow">اقرأ أيضًا</span>
                <div className="related-list">
                  {related.map((r) => (
                    <Link key={r.id} to={`/school/newspaper/${r.id}`} className="related-item">
                      <img src={r.image} alt={r.title} />
                      <div>
                        <strong>{r.title}</strong>
                        <small>{r.childName} · {r.likes} إعجاب</small>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="privacy-note">
              <Lock size={18} />
              <p>ما تراه هنا هو القصة المعتمدة فقط. معرض الطفل الخاص، شجرته، أوسمته، ورسائل عائلته تبقى خاصة به.</p>
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
