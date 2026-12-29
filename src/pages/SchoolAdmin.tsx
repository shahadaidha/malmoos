import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  Lock,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useStore } from '../store'
import { Avatar, EmptyState, Modal, PageHero, SectionTitle, StarBurst, useToast } from '../components/ui'
import type { ClassRoom, InviteCode } from '../types'

export function AdminDashboard() {
  const { state } = useStore()
  const pending = state.articles.filter((a) => a.status === 'pending_review')
  const published = state.articles.filter((a) => a.status === 'published')
  const activeCodes = state.inviteCodes.filter((c) => c.status === 'active')
  const [today] = useState(() => new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))

  const modules = [
    {
      to: '/school/newspaper',
      icon: Newspaper,
      title: 'الجريدة المدرسية',
      desc: 'إدارة محتوى الجريدة ونشر قصص الطلاب الملهمة.',
      tone: 'lime',
      stat: `${published.length} قصص منشورة`,
    },
    {
      to: '/school/review',
      icon: BookOpen,
      title: 'مراجعة المشاريع',
      desc: 'عرض المشاريع المرسلة من الطلاب واعتمادها للنشر.',
      tone: 'blush',
      stat: pending.length ? `${pending.length} بانتظار المراجعة` : 'لا يوجد بانتظارك',
      badge: pending.length,
    },
    {
      to: '/school/faculty',
      icon: Users,
      title: 'إدارة المعلمين والفصول',
      desc: 'إضافة المعلمين وتنظيم الفصول وربط الطلاب.',
      tone: 'cream',
      stat: `${state.teachers.length} معلمين · ${state.classes.length} فصول`,
    },
    {
      to: '/school/codes',
      icon: KeyRound,
      title: 'إنشاء رموز الانضمام',
      desc: 'أنشئ رمزًا خاصًا لكل فصل وشاركه مع أولياء الأمور.',
      tone: 'paper',
      stat: `${activeCodes.length} رموز نشطة`,
    },
  ]

  return (
    <div className="page-stack admin-page">
      <section className="admin-hero">
        <div className="admin-hero-copy">
          <span className="sticker sticker-lime"><Sparkles size={14} /> {today}</span>
          <h1>مرحبًا بك، {state.school.adminName.replace('أ. ', 'أستاذ ')}</h1>
          <div className="admin-hero-school">
            <span className="school-logo-badge"><GraduationCap size={28} /></span>
            <div>
              <strong>{state.school.name}</strong>
              <small>{state.school.stage} · حساب المدرسة</small>
            </div>
          </div>
          <p>من هنا تدير الفصول والمعلمين، تراجع قصص الطلاب، وتصنع جريدة مدرسية تُلهم الجميع.</p>
          <div className="row-gap">
            <Link to="/school/faculty" className="btn btn-primary btn-lg"><Users size={18} /> المعلمون والفصول</Link>
            <Link to="/school/review" className="btn btn-outline-light btn-lg"><BookOpen size={18} /> مراجعة المشاريع {pending.length > 0 && <em className="btn-count">{pending.length}</em>}</Link>
          </div>
        </div>
        <div className="admin-hero-art" aria-hidden="true">
          <div className="admin-art-card back"><Newspaper size={76} /></div>
          <div className="admin-art-card front">
            <StarBurst size={62} tone="lime" />
            <strong>جريدة</strong>
            <span>تُصنع بقصص طلابنا</span>
          </div>
          <span className="admin-art-star s1"><StarBurst size={34} tone="blush" /></span>
          <span className="admin-art-star s2"><StarBurst size={24} tone="lime" /></span>
        </div>
      </section>

      <section className="stat-strip">
        <div className="stat-card tone-lime">
          <span className="stat-ic"><Users size={20} /></span>
          <strong>{state.classes.length}</strong>
          <span>فصول دراسية</span>
        </div>
        <div className="stat-card tone-blush">
          <span className="stat-ic"><GraduationCap size={20} /></span>
          <strong>{state.teachers.length}</strong>
          <span>معلمون في المدرسة</span>
        </div>
        <div className="stat-card tone-mauve">
          <span className="stat-ic"><BookOpen size={20} /></span>
          <strong>{pending.length}</strong>
          <span>قصص بانتظار المراجعة</span>
        </div>
        <div className="stat-card tone-paper">
          <span className="stat-ic"><Newspaper size={20} /></span>
          <strong>{published.length}</strong>
          <span>مقالات منشورة</span>
        </div>
      </section>

      <section>
        <SectionTitle title="أدوات إدارة المدرسة" sub="كل ما تحتاجه لإدارة الإبداع المدرسي في مكان واحد." />
        <div className="admin-modules">
          {modules.map((m, i) => (
            <Link key={m.to} to={m.to} className={`admin-module tone-${m.tone}`}>
              <div className="module-top">
                <span className="module-num">0{i + 1}</span>
                {m.badge ? <span className="module-badge">{m.badge}</span> : null}
              </div>
              <span className="module-ic"><m.icon size={28} /></span>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              <div className="module-foot">
                <small>{m.stat}</small>
                <span><ArrowLeft size={18} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="admin-two-col">
        <section className="card admin-pending-card">
          <div className="panel-head">
            <div>
              <span className="eyebrow">مهام اليوم</span>
              <h3>قصص بانتظار الاعتماد</h3>
            </div>
            <Link to="/school/review" className="text-btn">عرض الكل <ArrowLeft size={15} /></Link>
          </div>
          {pending.length === 0 ? (
            <div className="soft-empty compact">
              <span className="big-emoji">🎉</span>
              <div><strong>لا توجد قصص معلّقة</strong><p>كل المشاريع رُوجعت. أحسنت!</p></div>
            </div>
          ) : (
            <div className="pending-review-list">
              {pending.map((a) => (
                <Link to={`/school/review/${a.id}`} key={a.id} className="pending-review-row">
                  <img src={a.image} alt={a.title} />
                  <div>
                    <strong>{a.title}</strong>
                    <small>{a.childName} · {a.className}</small>
                  </div>
                  <span className="status-chip review">بانتظار المراجعة</span>
                  <ArrowLeft size={17} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="card admin-codes-card">
          <div className="panel-head">
            <div>
              <span className="eyebrow">الانضمام للفصول</span>
              <h3>رموز نشطة</h3>
            </div>
            <Link to="/school/codes" className="text-btn">إدارة الرموز <ArrowLeft size={15} /></Link>
          </div>
          <div className="mini-code-list">
            {activeCodes.map((c) => (
              <div key={c.id} className="mini-code-row">
                <span className="mini-code-ic"><KeyRound size={17} /></span>
                <div>
                  <strong dir="ltr">{c.code}</strong>
                  <small>{c.grade} · {c.teacherName}</small>
                </div>
                <span className="use-count">{c.uses} استخدام</span>
              </div>
            ))}
            {activeCodes.length === 0 && <p className="muted">لا توجد رموز نشطة حاليًا.</p>}
          </div>
        </section>
      </div>

      <section className="privacy-section">
        <div className="privacy-section-head">
          <span className="privacy-banner-pill"><ShieldCheck size={18} /> فصل واضح بين محتوى المدرسة والمساحة الشخصية للطفل</span>
          <h2>خصوصية الطفل ليست خيارًا… إنها أساس التصميم</h2>
        </div>
        <div className="privacy-two-cards">
          <div className="privacy-big-card school-side">
            <div className="privacy-big-head">
              <span className="privacy-big-ic"><GraduationCap size={26} /></span>
              <div>
                <small>محتوى المدرسة</small>
                <h3>ما يراه المعلم والإدارة</h3>
              </div>
              <span className="visibility-chip">مرئي للمدرسة</span>
            </div>
            <ul>
              <li><Check size={16} /> المشاريع المعتمدة للنشر فقط</li>
              <li><Check size={16} /> قصص الطلاب المنشورة في الجريدة</li>
              <li><Check size={16} /> مراجعة القصص المرسلة من ولي الأمر</li>
              <li><Check size={16} /> أسماء الطلاب وفصولهم المرتبطة</li>
            </ul>
            <div className="privacy-card-art">📰</div>
          </div>
          <div className="privacy-big-card child-side">
            <div className="privacy-big-head">
              <span className="privacy-big-ic"><Lock size={26} /></span>
              <div>
                <small>مساحة الطفل الخاصة</small>
                <h3>ما يبقى للطفل وعائلته فقط</h3>
              </div>
              <span className="visibility-chip locked"><Lock size={12} /> خاص تمامًا</span>
            </div>
            <ul>
              <li><Check size={16} /> معرض الطفل وشجرة إنجازاته</li>
              <li><Check size={16} /> أوسمة التشجيع ورسائل العائلة</li>
              <li><Check size={16} /> تعليقات وتشجيع الأسرة الخاصة</li>
              <li><Check size={16} /> مسودات القصص غير المرسلة</li>
            </ul>
            <div className="privacy-card-art">🌳</div>
          </div>
        </div>
        <p className="privacy-section-foot"><ShieldCheck size={15} /> حتى لو انتقل الطفل إلى مدرسة أخرى، تبقى شجرة إنجازاته ورسائل عائلته معه.</p>
      </section>
    </div>
  )
}

export function FacultyPage() {
  const { state, setState, addTeacher, addClass, generateInviteCode } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [teacherQuery, setTeacherQuery] = useState('')
  const [classQuery, setClassQuery] = useState('')
  const [teacherModal, setTeacherModal] = useState(false)
  const [classModal, setClassModal] = useState(false)
  const [editClass, setEditClass] = useState<ClassRoom | null>(null)
  const [tForm, setTForm] = useState({ name: '', email: '', subject: 'اللغة العربية' })
  const [cForm, setCForm] = useState({ name: '', grade: 'الرابع', teacherId: state.teachers[0]?.id ?? '', studentsCount: '20' })
  const [eForm, setEForm] = useState({ teacherId: '', studentsCount: '' })
  const [error, setError] = useState('')

  const teachers = state.teachers.filter((t) => t.name.includes(teacherQuery.trim()) || t.email.includes(teacherQuery.trim()) || t.subject.includes(teacherQuery.trim()))
  const classes = state.classes.filter((c) => c.name.includes(classQuery.trim()))
  const teacherOf = (id: string) => state.teachers.find((t) => t.id === id)
  const colorFor = (i: number) => (['lime', 'blush', 'clay', 'plum'] as const)[i % 4]

  const submitTeacher = () => {
    if (!tForm.name.trim() || !tForm.email.includes('@')) {
      setError('أكمل اسم المعلم وبريده الإلكتروني.')
      return
    }
    addTeacher({ name: tForm.name.trim(), email: tForm.email.trim(), subject: tForm.subject })
    setTeacherModal(false)
    setTForm({ name: '', email: '', subject: 'اللغة العربية' })
    setError('')
    toast('تمت إضافة المعلم إلى المدرسة. يمكنه الآن الدخول لمساحة المعلم.')
  }

  const submitClass = () => {
    if (!cForm.name.trim() || !cForm.teacherId) {
      setError('أكمل اسم الفصل واختر المعلم المسؤول.')
      return
    }
    addClass({ name: cForm.name.trim(), grade: cForm.grade, teacherId: cForm.teacherId, studentsCount: Number(cForm.studentsCount) || 20 })
    setClassModal(false)
    setCForm({ name: '', grade: 'الرابع', teacherId: state.teachers[0]?.id ?? '', studentsCount: '20' })
    setError('')
    toast('تمت إضافة الفصل الدراسي بنجاح.')
  }

  const openEdit = (c: ClassRoom) => {
    setEditClass(c)
    setEForm({ teacherId: c.teacherId, studentsCount: String(c.studentsCount) })
  }

  const saveEdit = () => {
    if (!editClass) return
    setState((s) => ({
      ...s,
      classes: s.classes.map((c) => (c.id === editClass.id ? { ...c, teacherId: eForm.teacherId, studentsCount: Number(eForm.studentsCount) || c.studentsCount } : c)),
    }))
    setEditClass(null)
    toast('تم تحديث بيانات الفصل.')
  }

  const makeCode = (classId: string) => {
    const code = generateInviteCode(classId)
    toast(`تم إنشاء الرمز ${code} للفصل.`)
    navigate(`/school/codes?code=${code}`)
  }

  const toggleTeacher = (id: string) => {
    setState((s) => ({ ...s, teachers: s.teachers.map((t) => (t.id === id ? { ...t, status: t.status === 'active' ? 'pending' : 'active' } : t)) }))
  }

  return (
    <div className="page-stack faculty-page">
      <PageHero
        eyebrow="إدارة المدرسة"
        title="إدارة المعلمين والفصول"
        sub="أضف حسابات المعلمين، نظّم الفصول، وأنشئ رموز انضمام لربط الطلاب بمدارسهم."
        tone="lime"
      >
        <button className="btn btn-primary btn-lg" onClick={() => { setError(''); setTeacherModal(true) }}><Plus size={18} /> إضافة معلم</button>
        <button className="btn btn-ghost btn-lg" onClick={() => { setError(''); setClassModal(true) }}><Plus size={18} /> إضافة فصل</button>
      </PageHero>

      <div className="faculty-grid">
        <section className="card faculty-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">هيئة التدريس</span>
              <h3>المعلمون <em>{state.teachers.length}</em></h3>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => { setError(''); setTeacherModal(true) }}><Plus size={16} /> إضافة معلم</button>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input value={teacherQuery} onChange={(e) => setTeacherQuery(e.target.value)} placeholder="ابحث باسم معلم أو بريده أو تخصصه…" />
          </div>
          <div className="teacher-list">
            {teachers.map((t, i) => (
              <div key={t.id} className="teacher-row">
                <Avatar name={t.name} color={colorFor(i)} size="md" />
                <div className="teacher-copy">
                  <strong>{t.name}</strong>
                  <span dir="ltr">{t.email}</span>
                </div>
                <span className="subject-chip">{t.subject}</span>
                <button className={`status-toggle ${t.status}`} onClick={() => toggleTeacher(t.id)} title="تبديل حالة الحساب">
                  <i /> {t.status === 'active' ? 'نشط' : 'معلّق'}
                </button>
              </div>
            ))}
            {teachers.length === 0 && <p className="muted center pad">لا توجد نتائج مطابقة للبحث.</p>}
          </div>
        </section>

        <section className="card faculty-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">الفصول الدراسية</span>
              <h3>الفصول <em>{state.classes.length}</em></h3>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => { setError(''); setClassModal(true) }}><Plus size={16} /> إضافة فصل</button>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input value={classQuery} onChange={(e) => setClassQuery(e.target.value)} placeholder="ابحث عن فصل…" />
          </div>
          <div className="class-list">
            {classes.map((c) => {
              const t = teacherOf(c.teacherId)
              return (
                <div key={c.id} className="class-row">
                  <span className="class-ic"><GraduationCap size={21} /></span>
                  <div className="class-copy">
                    <strong>{c.name}</strong>
                    <span>{t?.name ?? 'بدون معلم'} · {c.studentsCount} طالبًا</span>
                  </div>
                  <div className="class-actions">
                    <button className="btn btn-soft btn-xs" onClick={() => openEdit(c)}><Pencil size={13} /> تعديل</button>
                    <button className="btn btn-blush btn-xs" onClick={() => makeCode(c.id)}><KeyRound size={13} /> إنشاء رمز</button>
                  </div>
                </div>
              )
            })}
            {classes.length === 0 && <p className="muted center pad">لا توجد فصول مطابقة.</p>}
          </div>
        </section>
      </div>

      <div className="privacy-strip-card">
        <div className="privacy-strip-tree">
          <div className="mini-tree"><span>🌳</span><i>🖼️</i><i>🏅</i><i>💌</i></div>
        </div>
        <div>
          <span className="eyebrow"><ShieldCheck size={15} /> خصوصية وأمان</span>
          <h3>بيانات الفصول لا تفتح المساحة الخاصة للطفل</h3>
          <p>إدارة المعلمين والفصول تنظم الوصول المدرسي فقط. شجرة إنجازات الطفل، معرضه الخاص، ورسائل أسرته تبقى بعيدة عن أي حساب مدرسي.</p>
        </div>
        <div className="privacy-strip-badges">
          <span>معرض الطفل <b>خاص</b></span>
          <span>قصص الجريدة <b>معتمدة</b></span>
        </div>
      </div>

      <Modal open={teacherModal} onClose={() => setTeacherModal(false)} title="إضافة معلم جديد">
        <div className="form-stack">
          <label className="field">
            <span>الاسم الكامل</span>
            <div className="input-wrap"><Users size={18} /><input value={tForm.name} onChange={(e) => setTForm({ ...tForm, name: e.target.value })} placeholder="مثال: منى القحطاني" /></div>
          </label>
          <label className="field">
            <span>البريد الإلكتروني الرسمي</span>
            <div className="input-wrap"><GraduationCap size={18} /><input dir="ltr" value={tForm.email} onChange={(e) => setTForm({ ...tForm, email: e.target.value })} placeholder="mona@school.edu.sa" /></div>
          </label>
          <label className="field">
            <span>التخصص</span>
            <div className="input-wrap">
              <BookOpen size={18} />
              <select value={tForm.subject} onChange={(e) => setTForm({ ...tForm, subject: e.target.value })}>
                {['اللغة العربية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'الحاسب والرقمنة', 'الفنون', 'التربية البدنية'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={submitTeacher}>إضافة المعلم</button>
            <button className="btn btn-ghost" onClick={() => setTeacherModal(false)}>إلغاء</button>
          </div>
        </div>
      </Modal>

      <Modal open={classModal} onClose={() => setClassModal(false)} title="إضافة فصل دراسي">
        <div className="form-stack">
          <label className="field">
            <span>اسم الفصل</span>
            <div className="input-wrap"><LayoutGrid size={18} /><input value={cForm.name} onChange={(e) => setCForm({ ...cForm, name: e.target.value })} placeholder="مثال: الصف الخامس — ج" /></div>
          </label>
          <div className="two-col">
            <label className="field">
              <span>الصف</span>
              <div className="input-wrap">
                <select value={cForm.grade} onChange={(e) => setCForm({ ...cForm, grade: e.target.value })}>
                  {['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'].map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
            </label>
            <label className="field">
              <span>عدد الطلاب</span>
              <div className="input-wrap"><input type="number" min={1} value={cForm.studentsCount} onChange={(e) => setCForm({ ...cForm, studentsCount: e.target.value })} /></div>
            </label>
          </div>
          <label className="field">
            <span>المعلم المسؤول</span>
            <div className="input-wrap">
              <GraduationCap size={18} />
              <select value={cForm.teacherId} onChange={(e) => setCForm({ ...cForm, teacherId: e.target.value })}>
                {state.teachers.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.subject}</option>)}
              </select>
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={submitClass}>إضافة الفصل</button>
            <button className="btn btn-ghost" onClick={() => setClassModal(false)}>إلغاء</button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(editClass)} onClose={() => setEditClass(null)} title={`تعديل ${editClass?.name ?? ''}`}>
        <div className="form-stack">
          <label className="field">
            <span>المعلم المسؤول</span>
            <div className="input-wrap">
              <GraduationCap size={18} />
              <select value={eForm.teacherId} onChange={(e) => setEForm({ ...eForm, teacherId: e.target.value })}>
                {state.teachers.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.subject}</option>)}
              </select>
            </div>
          </label>
          <label className="field">
            <span>عدد الطلاب</span>
            <div className="input-wrap"><Users size={18} /><input type="number" min={1} value={eForm.studentsCount} onChange={(e) => setEForm({ ...eForm, studentsCount: e.target.value })} /></div>
          </label>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={saveEdit}>حفظ التعديلات</button>
            <button className="btn btn-ghost" onClick={() => setEditClass(null)}>إلغاء</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

async function copyText(text: string) {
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

export function InviteCodesPage() {
  const { state, generateInviteCode, revokeInviteCode } = useStore()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const initialClass = state.classes[0]?.id ?? ''
  const [classId, setClassId] = useState(initialClass)
  const [activeCodeId, setActiveCodeId] = useState<string>(() => {
    const fromQuery = searchParams.get('code')
    const found = state.inviteCodes.find((c) => c.code === fromQuery)
    return found?.id ?? state.inviteCodes.find((c) => c.classId === initialClass && c.status === 'active')?.id ?? state.inviteCodes[0]?.id ?? ''
  })
  const [lastGenerated, setLastGenerated] = useState('')
  const selectedCode = state.inviteCodes.find((c) => c.id === activeCodeId) ?? null
  const selectedClass = state.classes.find((c) => c.id === classId)
  const selectedTeacher = state.teachers.find((t) => t.id === selectedClass?.teacherId)

  useEffect(() => {
    if (!lastGenerated) return
    const found = state.inviteCodes.find((c) => c.code === lastGenerated)
    if (found) {
      setActiveCodeId(found.id)
      setLastGenerated('')
    }
  }, [state.inviteCodes, lastGenerated])

  useEffect(() => {
    const fromQuery = searchParams.get('code')
    if (!fromQuery) return
    const found = state.inviteCodes.find((c) => c.code === fromQuery)
    if (found) {
      setClassId(found.classId)
      setActiveCodeId(found.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const expiry = useMemo(() => {
    const base = selectedCode?.createdAt === 'الآن' || selectedCode?.createdAt === 'اليوم' ? new Date() : new Date(Date.now() - 86400000)
    const d = new Date(base.getTime() + 7 * 86400000)
    return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  }, [selectedCode])

  const handleClassChange = (id: string) => {
    setClassId(id)
    const active = state.inviteCodes.find((c) => c.classId === id && c.status === 'active')
    setActiveCodeId(active?.id ?? '')
  }

  const create = () => {
    if (!classId) return
    const code = generateInviteCode(classId)
    setLastGenerated(code)
    toast(`تم إنشاء رمز جديد للفصل: ${code}`)
  }

  const copy = async (code: string) => {
    const ok = await copyText(code)
    toast(ok ? `تم نسخ الرمز ${code}` : 'انسخ الرمز يدويًا: ' + code, ok ? 'success' : 'info')
  }

  const share = async () => {
    if (!selectedCode) return
    const text = `انضم إلى فصل ${selectedCode.grade} في ملموس باستخدام رمز الانضمام: ${selectedCode.code}\nأدخل الرمز من: مساحة ولي الأمر ← ربط المدرسة.`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'رمز الانضمام إلى ملموس', text })
        return
      } catch {
        // user cancelled share
        return
      }
    }
    const ok = await copyText(text)
    toast(ok ? 'نسخنا نص الدعوة لمشاركته مع أولياء الأمور.' : 'تعذّر النسخ التلقائي.', ok ? 'success' : 'info')
  }

  const selectCode = (c: InviteCode) => {
    setActiveCodeId(c.id)
    setClassId(c.classId)
  }

  return (
    <div className="page-stack codes-page">
      <div className="inline-top">
        <Link to="/school" className="btn btn-ghost btn-sm"><ArrowRight size={16} /> لوحة التحكم</Link>
        <span className="step-pill"><KeyRound size={13} /> رموز الانضمام</span>
      </div>

      <div className="codes-heading">
        <div>
          <span className="eyebrow">ربط الطلاب بالمدرسة</span>
          <h1>إنشاء رمز الانضمام</h1>
          <p>أنشئ رمزًا خاصًا لكل فصل، ثم شاركه مع أولياء الأمور لربط حسابات أطفالهم بمدرستهم.</p>
        </div>
        <StarBurst size={66} tone="lime" />
      </div>

      <div className="codes-grid">
        <section className="codes-main">
          <div className="card code-controls-card">
            <div className="panel-head">
              <div>
                <span className="eyebrow">بيانات الانضمام</span>
                <h3>اختر الفصل والمعلم</h3>
              </div>
            </div>
            <div className="code-controls-grid">
              <label className="field">
                <span>الفصل الدراسي</span>
                <div className="input-wrap">
                  <Users size={18} />
                  <select value={classId} onChange={(e) => handleClassChange(e.target.value)}>
                    {state.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </label>
              <div className="field">
                <span>المعلم المسؤول</span>
                <div className="readonly-field"><GraduationCap size={18} /> {selectedTeacher?.name ?? '—'} <small>{selectedTeacher?.subject}</small></div>
              </div>
              <div className="field">
                <span>المدرسة</span>
                <div className="readonly-field"><Users size={18} /> {state.school.name}</div>
              </div>
            </div>
          </div>

          {selectedCode ? (
            <div className={`code-display-card card ${selectedCode.status !== 'active' ? 'inactive' : ''}`}>
              <div className="code-ribbon"><Users size={16} /> رمز الانضمام للفصل</div>
              <div className="code-big-wrap">
                <Sparkles className="code-sp left" size={24} />
                <span className="code-big" dir="ltr">{selectedCode.code}</span>
                <Sparkles className="code-sp right" size={24} />
              </div>
              <div className="code-subline">
                <span>{selectedCode.grade}</span>
                <i>·</i>
                <span>المعلمة: {selectedCode.teacherName}</span>
                {selectedCode.status === 'revoked' && <span className="status-chip rejected">ملغي</span>}
                {selectedCode.status === 'used' && <span className="status-chip completed">مستخدم</span>}
              </div>

              <div className="code-actions">
                <button className="btn btn-primary btn-lg" onClick={() => copy(selectedCode.code)} disabled={selectedCode.status !== 'active'}>
                  <Copy size={18} /> نسخ الرمز
                </button>
                <button className="btn btn-ghost btn-lg" onClick={share} disabled={selectedCode.status !== 'active'}>
                  <Share2 size={18} /> مشاركة مع أولياء الأمور
                </button>
              </div>

              <div className="code-meta-row">
                <div className="code-meta">
                  <span className="code-meta-ic"><CalendarDays size={19} /></span>
                  <div>
                    <small>ينتهي في</small>
                    <strong>{expiry}</strong>
                  </div>
                </div>
                <div className="code-meta">
                  <span className="code-meta-ic blush"><RefreshCw size={19} /></span>
                  <div>
                    <small>مدة صلاحية الرمز</small>
                    <strong>٧ أيام</strong>
                  </div>
                </div>
                <div className="code-meta">
                  <span className="code-meta-ic cream"><Users size={19} /></span>
                  <div>
                    <small>مرات الاستخدام</small>
                    <strong>{selectedCode.uses} طالبًا</strong>
                  </div>
                </div>
              </div>

              <button className="btn btn-soft btn-block" onClick={create}><Plus size={17} /> إنشاء رمز جديد لهذا الفصل</button>
            </div>
          ) : (
            <div className="card code-empty-card">
              <span className="code-empty-ic"><KeyRound size={34} /></span>
              <h3>لا يوجد رمز نشط لهذا الفصل</h3>
              <p>أنشئ رمز انضمام جديدًا وشاركه مع أولياء أمور طلاب {selectedClass?.name ?? 'الفصل'}.</p>
              <button className="btn btn-primary btn-lg" onClick={create}><Plus size={18} /> إنشاء رمز الانضمام</button>
            </div>
          )}

          <div className="important-note">
            <span className="note-ic dark"><Lock size={18} /></span>
            <div>
              <strong>ملاحظة مهمة</strong>
              <p>هذا الرمز يربط حساب الطفل بمدرسته وفصله فقط. لا يمنح المدرسة وصولًا إلى معرض الطفل الخاص، أوسمته، أو محادثات العائلة وتعليقاتها. يتم الربط بموافقة ولي الأمر.</p>
            </div>
          </div>
        </section>

        <aside className="codes-side">
          <div className="card codes-history-card">
            <div className="panel-head">
              <div>
                <span className="eyebrow">سجل الرموز</span>
                <h3>رموز الفصول</h3>
              </div>
              <span className="count-bubble">{state.inviteCodes.length}</span>
            </div>
            <div className="codes-history-list">
              {state.inviteCodes.map((c) => (
                <div key={c.id} className={`code-history-row ${activeCodeId === c.id ? 'selected' : ''}`}>
                  <button className="code-history-main" onClick={() => selectCode(c)}>
                    <strong dir="ltr">{c.code}</strong>
                    <small>{c.grade} · {c.uses} استخدام</small>
                  </button>
                  <span className={`status-chip ${c.status === 'active' ? 'completed' : c.status === 'used' ? 'review' : 'rejected'}`}>
                    {c.status === 'active' ? 'نشط' : c.status === 'used' ? 'مستخدم' : 'ملغي'}
                  </span>
                  <div className="code-row-actions">
                    <button className="icon-btn sm" onClick={() => copy(c.code)} aria-label="نسخ الرمز"><Copy size={15} /></button>
                    {c.status === 'active' && (
                      <button className="icon-btn sm danger" onClick={() => { revokeInviteCode(c.id); toast('تم إلغاء الرمز. لن يعمل مع أولياء الأمور.', 'info') }} aria-label="إلغاء الرمز"><X size={15} /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card steps-mini-card">
            <h3>كيف يعمل الربط؟</h3>
            <ol className="how-list">
              <li><span>١</span><p>أنشئ الرمز وانسخه للفصل المطلوب.</p></li>
              <li><span>٢</span><p>شاركه مع أولياء الأمور عبر قناتكم المعتادة.</p></li>
              <li><span>٣</span><p>يدخل ولي الأمر الرمز من «ربط المدرسة» ويوافق.</p></li>
              <li><span>٤</span><p>يستطيع الطفل إرسال قصص مشاريعه للمراجعة.</p></li>
            </ol>
          </div>

          <div className="privacy-note">
            <ShieldCheck size={18} />
            <p>بعد الربط، تصبح أسماء الطلاب وفصولهم مرئية للمعلم المسؤول فقط، وتبقى المساحة الشخصية للطفل خاصة به ولعائلته.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
