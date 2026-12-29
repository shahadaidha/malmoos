import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  FilePenLine,
  Lock,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { useStore } from '../store'
import { EmptyState, PageHero, Sparkles as SparkleDots, StarBurst, useToast } from '../components/ui'
import type { Article } from '../types'

const tabMeta: { key: 'pending' | 'changes' | 'published'; label: string; statuses: Article['status'][] }[] = [
  { key: 'pending', label: 'بانتظار المراجعة', statuses: ['pending_review'] },
  { key: 'changes', label: 'تحتاج تعديل', statuses: ['changes_requested'] },
  { key: 'published', label: 'المنشورة', statuses: ['published'] },
]

export function ReviewListPage() {
  const { state } = useStore()
  const [tab, setTab] = useState<'pending' | 'changes' | 'published'>('pending')
  const [query, setQuery] = useState('')
  const pendingCount = state.articles.filter((a) => a.status === 'pending_review').length
  const meta = tabMeta.find((t) => t.key === tab)!
  const list = state.articles
    .filter((a) => meta.statuses.includes(a.status))
    .filter((a) => `${a.title} ${a.childName} ${a.className}`.includes(query.trim()))

  return (
    <div className="page-stack review-list-page">
      <PageHero
        eyebrow="مساحة المعلم · مراجعة المشاريع"
        title="قصص تنتظر لمستك التربوية"
        sub="راجع المحتوى الذي وافق عليه ولي الأمر، ثم اعتمده للنشر أو اطلب تعديلًا بسيطًا يجعله أقوى."
        tone="plum"
      >
        <span className="hero-pill"><ShieldCheck size={16} /> وصول للمحتوى المعتمد فقط</span>
      </PageHero>

      <div className="review-toolbar">
        <div className="filter-tabs">
          {tabMeta.map((t) => {
            const count = state.articles.filter((a) => t.statuses.includes(a.status)).length
            return (
              <button key={t.key} className={`filter-tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
                {t.label} <em>{count}</em>
              </button>
            )
          })}
        </div>
        <div className="search-box compact">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم الطالب أو عنوان القصة…" />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={tab === 'pending' ? <CheckCircle2 size={34} /> : <BookOpen size={34} />}
          title={query ? 'لا توجد نتائج مطابقة' : tab === 'pending' ? 'لا توجد قصص بانتظار المراجعة' : tab === 'changes' ? 'لا توجد قصص تنتظر التعديل' : 'لم تُنشر قصص بعد'}
          text={query ? 'جرّب كلمة بحث أخرى.' : tab === 'pending' ? 'أنجزت مراجعاتك! سننبهك عند وصول قصص جديدة.' : tab === 'changes' ? 'القصص التي تطلب تعديلها ستظهر هنا حتى يعيد الطفل إرسالها.' : 'القصص المعتمدة من المعلمين ستظهر هنا وفي الجريدة.'}
          action={query ? <button className="btn btn-soft" onClick={() => setQuery('')}>مسح البحث</button> : undefined}
        />
      ) : (
        <div className="review-list">
          {list.map((a) => (
            <article key={a.id} className="review-row card">
              <div className="review-row-img">
                <img src={a.image} alt={a.title} />
                {a.status === 'pending_review' && <span className="sticker sticker-lime"><Eye size={13} /> جديد</span>}
              </div>
              <div className="review-row-copy">
                <div className="review-row-top">
                  <div>
                    <span className="eyebrow">{a.childName} · {a.className} · {a.createdAt}</span>
                    <h3>{a.title}</h3>
                  </div>
                  <span className={`status-chip ${a.status === 'published' ? 'completed' : a.status === 'changes_requested' ? 'rejected' : 'review'}`}>
                    {a.status === 'published' ? 'منشورة' : a.status === 'changes_requested' ? 'بانتظار تعديل الطفل' : 'بانتظار المراجعة'}
                  </span>
                </div>
                <p>{a.excerpt}</p>
                <div className="review-row-foot">
                  <div className="skill-row">
                    {a.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
                  </div>
                  <div className="row-gap">
                    {a.status === 'published' && (
                      <Link to={`/school/newspaper/${a.id}`} className="btn btn-ghost btn-sm"><BookOpen size={15} /> اقرأ في الجريدة</Link>
                    )}
                    <Link to={`/school/review/${a.id}`} className="btn btn-primary btn-sm">
                      {a.status === 'published' ? 'تفاصيل القصة' : a.status === 'pending_review' ? 'مراجعة القصة' : 'عرض الملاحظة'} <ArrowLeft size={15} />
                    </Link>
                  </div>
                </div>
                {a.status === 'changes_requested' && a.teacherNote && (
                  <div className="teacher-note-line"><FilePenLine size={15} /> <span>ملاحظتك: {a.teacherNote}</span></div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="privacy-note">
        <Lock size={18} />
        <p>لا يستطيع المعلم الوصول إلى معرض الطفل الخاص، شجرة إنجازاته، أوسمته، أو رسائل وتشجيع عائلته. ما يظهر هنا هو القصة التي وافق ولي الأمر على إرسالها للمراجعة فقط.</p>
      </div>
    </div>
  )
}

export function ReviewDetailPage() {
  const { articleId } = useParams()
  const { state, approveArticle, requestChanges } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const article = state.articles.find((a) => a.id === articleId)
  const [photoOk, setPhotoOk] = useState(false)
  const [storyOk, setStoryOk] = useState(false)
  const [requestMode, setRequestMode] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  if (!article) {
    return (
      <EmptyState
        title="لم نجد القصة"
        text="ربما تمت معالجتها. عد إلى قائمة المراجعة."
        action={<Link to="/school/review" className="btn btn-primary">قائمة المراجعة</Link>}
      />
    )
  }

  if (article.status !== 'pending_review') {
    const label =
      article.status === 'published'
        ? 'تم اعتماد هذه القصة ونشرها في الجريدة المدرسية.'
        : article.status === 'changes_requested'
          ? 'طلبت تعديل هذه القصة، وهي الآن لدى الطفل وولي أمره.'
          : article.status === 'pending_parent'
            ? 'هذه القصة لم تصل بعد إلى مرحلة الاعتماد؛ بانتظار موافقة ولي الأمر.'
            : 'هذه القصة ليست بانتظار المراجعة حاليًا.'
    return (
      <div className="page-stack review-page">
        <div className="inline-top">
          <Link to="/school/review" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> قائمة المراجعة</Link>
          <span className="step-pill">حالة القصة</span>
        </div>
        <section className="review-done-card card">
          <span className={`done-ic ${article.status === 'published' ? 'lime' : 'blush'}`}>
            {article.status === 'published' ? <CheckCircle2 size={34} /> : <FilePenLine size={32} />}
          </span>
          <span className={`status-chip ${article.status === 'published' ? 'completed' : 'review'}`}>
            {article.status === 'published' ? 'منشورة في الجريدة' : article.status === 'changes_requested' ? 'طلبت تعديلًا' : 'قيد الإجراء'}
          </span>
          <h1>{article.title}</h1>
          <p>{label}</p>
          {article.teacherNote && article.status === 'changes_requested' && (
            <div className="review-feedback-banner inline"><FilePenLine size={19} /><div><strong>ملاحظتك للطفل</strong><p>{article.teacherNote}</p></div></div>
          )}
          <div className="review-done-preview">
            <img src={article.image} alt={article.title} />
            <div>
              <span className="eyebrow">{article.childName} · {article.className}</span>
              <p>{article.excerpt}</p>
            </div>
          </div>
          <div className="status-actions">
            {article.status === 'published' && <Link to={`/school/newspaper/${article.id}`} className="btn btn-primary btn-lg"><BookOpen size={18} /> اقرأ القصة في الجريدة</Link>}
            <Link to="/school/review" className="btn btn-ghost btn-lg">العودة إلى قائمة المراجعة</Link>
          </div>
        </section>
      </div>
    )
  }

  const allChecked = photoOk && storyOk

  const approve = () => {
    if (!allChecked) return
    const title = article.title
    approveArticle(article.id)
    toast(`تم نشر «${title}» في الجريدة المدرسية وإشعار الطفل وعائلته.`)
    navigate(`/school/newspaper/${article.id}`)
  }

  const sendBack = () => {
    if (note.trim().length < 5) {
      setError('اكتب ملاحظة واضحة ولطيفة تساعد الطفل على تحسين القصة (٥ أحرف على الأقل).')
      return
    }
    setError('')
    requestChanges(article.id, note.trim())
    toast('أرسلنا ملاحظتك إلى الطفل وولي أمره. يمكنهما تعديل القصة وإعادة إرسالها.', 'info')
    navigate('/school/review')
  }

  return (
    <div className="page-stack review-page">
      <div className="inline-top">
        <Link to="/school/review" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> قائمة المراجعة</Link>
        <span className="step-pill"><Eye size={13} /> الخطوة ٣ من ٤: مراجعة المعلم</span>
      </div>

      <div className="review-heading">
        <div>
          <span className="sticker sticker-lime">بانتظار المراجعة</span>
          <h1>مراجعة مشروع الطالب</h1>
          <p>راجع المحتوى الذي وافق عليه ولي الأمر، ثم اعتمده للنشر أو اطلب تعديلًا لطيفًا.</p>
        </div>
        <StarBurst size={66} tone="lime" />
      </div>

      <div className="review-detail-grid">
        <div className="review-detail-main">
          <article className="review-article card">
            <div className="review-article-img">
              <img src={article.image} alt={article.title} />
              <span className="sticker sticker-dark"><BookOpen size={13} /> قصة مقدمة للنشر</span>
            </div>
            <div className="review-article-copy">
              <span className="eyebrow">{article.childName} · {article.className} · {article.createdAt}</span>
              <h2>{article.title}</h2>
              {article.body.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
              <div className="learned-quote">
                <Sparkles size={18} />
                <p><strong>ماذا تعلّم {article.childName}؟</strong> {article.learned}</p>
              </div>
              <div className="skill-row">
                {article.skills.map((s) => <span key={s} className="skill-pill">{s}</span>)}
              </div>
            </div>
          </article>
        </div>

        <aside className="review-detail-side">
          <div className="card review-meta-card">
            <div className="review-student-row">
              <span className="review-avatar">{article.childName.charAt(0)}</span>
              <div>
                <small>الكاتب</small>
                <strong>{article.childName}</strong>
                <span>{article.className}</span>
              </div>
              <Eye size={20} />
            </div>
            <div className="review-meta-list">
              <span><Users size={15} /> {article.className}</span>
              <span><Clock3 size={15} /> أُرسلت {article.createdAt === 'اليوم' ? 'اليوم' : 'أمس'}</span>
              <span><CheckCircle2 size={15} /> موافقة ولي الأمر مرفقة</span>
            </div>
          </div>

          <div className="card review-checklist-card">
            <h3>قائمة التحقق قبل النشر</h3>
            <div className="review-check-list">
              <div className="review-check-item locked-check">
                <span className="check-box done"><Check size={16} /></span>
                <div>
                  <strong>موافقة ولي الأمر</strong>
                  <small>تم استلامها من عائلة {article.childName}</small>
                </div>
              </div>
              <button className={`review-check-item ${photoOk ? 'checked' : ''}`} onClick={() => setPhotoOk((v) => !v)} aria-pressed={photoOk}>
                <span className="check-box">{photoOk && <Check size={16} />}</span>
                <div>
                  <strong>الصورة مناسبة وآمنة</strong>
                  <small>لا تتضمن معلومات شخصية أو محتوى غير مناسب</small>
                </div>
              </button>
              <button className={`review-check-item ${storyOk ? 'checked' : ''}`} onClick={() => setStoryOk((v) => !v)} aria-pressed={storyOk}>
                <span className="check-box">{storyOk && <Check size={16} />}</span>
                <div>
                  <strong>القصة مناسبة للنشر</strong>
                  <small>واضحة، محترمة، وتناسب أعمار الطلاب</small>
                </div>
              </button>
            </div>

            <div className="check-progress">
              <div className="progress-track thin"><span style={{ width: `${allChecked ? 100 : 50 + (Number(photoOk) + Number(storyOk)) * 25}%` }} /></div>
              <small>{2 + Number(photoOk) + Number(storyOk)} من ٤ تحققات جاهزة</small>
            </div>

            {!requestMode ? (
              <div className="review-actions">
                <button className="btn btn-primary btn-lg btn-block" onClick={approve} disabled={!allChecked}>
                  <CheckCircle2 size={19} /> اعتماد ونشر في الجريدة
                </button>
                {!allChecked && <small className="exec-helper">أكمل بندي التحقق أعلاه لتفعيل الاعتماد.</small>}
                <button className="btn btn-ghost btn-block" onClick={() => { setRequestMode(true); setError('') }}>
                  <FilePenLine size={17} /> طلب تعديل من الطفل
                </button>
              </div>
            ) : (
              <div className="reject-box">
                <h4>طلب تعديل لطيف</h4>
                <p>اكتب ملاحظة محددة ومشجعة. سيراها الطفل وولي أمره، ثم يعيدان الإرسال.</p>
                <textarea rows={3} value={note} onChange={(e) => { setNote(e.target.value); setError('') }} placeholder="مثال: أضف جملة عن الخطوة الأصعب وكيف تجاوزتها، فقصتك تستحق أن تُقرأ كاملة." maxLength={240} />
                {error && <p className="form-error">{error}</p>}
                <div className="row-gap">
                  <button className="btn btn-blush" onClick={sendBack}><Send size={16} /> إرسال الملاحظة للطفل</button>
                  <button className="btn btn-ghost" onClick={() => { setRequestMode(false); setError('') }}>إلغاء</button>
                </div>
              </div>
            )}
          </div>

          <div className="privacy-note">
            <Lock size={18} />
            <p>لا يستطيع المعلم الوصول إلى المعرض الخاص للطفل، نجوم التشجيع، أو رسائل الأم. أنت تراجع القصة المقدمة للنشر فقط.</p>
          </div>
          <SparkleDots className="review-sparkles" />
        </aside>
      </div>
    </div>
  )
}
