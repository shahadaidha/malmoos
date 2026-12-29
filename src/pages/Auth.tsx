import { useState, type FormEvent, type ReactNode } from 'react'
import { asset } from '../lib/asset'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  Home,
  Lightbulb,
  LockKeyhole,
  Mail,
  Moon,
  Phone,
  Rocket,
  School,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  Users,
} from 'lucide-react'
import { useStore } from '../store'
import { roleMeta } from '../components/Shell'
import { InstallAppButton, Logo, StarBurst, useToast } from '../components/ui'
import type { Role } from '../types'

function AuthThemeButton() {
  const { state, toggleTheme } = useStore()
  return (
    <button className="icon-btn auth-theme" onClick={toggleTheme} aria-label="تبديل المظهر">
      {state.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}

function AuthVisual() {
  return (
    <aside className="auth-visual">
      <div className="auth-visual-top">
        <Logo />
      </div>
      <div className="auth-visual-copy">
        <span className="sticker sticker-dark">
          <Sparkles size={14} /> مساحة إبداع للأطفال ٥–١٢ سنة
        </span>
        <h1>
          من الفكرة…
          <br />
          إلى شيء <mark>ملموس!</mark>
        </h1>
        <p>من فكرة في خيال طفلك إلى مشروع حقيقي يفخر به — بعيدًا عن الشاشة.</p>
      </div>
      <div className="auth-hero-wrap">
        <div className="auth-blob" aria-hidden="true" />
        <img src={asset('/assets/hero.png')} alt="طفل وصديقه الروبوت يحتفلان بفكرة صارت مشروعًا" className="auth-hero-img" />
        <div className="float-note note-one">
          <span className="note-ic lime">
            <Lightbulb size={18} />
          </span>
          <div>
            <strong>فكرة الطفل أولًا</strong>
            <small>نبدأ من خياله ونصدّقه</small>
          </div>
        </div>
        <div className="float-note note-two">
          <span className="note-ic blush">
            <HeartHandshake size={18} />
          </span>
          <div>
            <strong>العائلة والمدرسة معًا</strong>
            <small>تشجيع خاص وتقدير مدرسي</small>
          </div>
        </div>
      </div>
      <div className="auth-visual-foot">
        <span>
          <ShieldCheck size={16} /> خصوصية الطفل خط أحمر
        </span>
      </div>
    </aside>
  )
}

const demoRoles: { role: Role; icon: typeof Rocket; title: string; desc: string; color: string }[] = [
  { role: 'child', icon: Rocket, title: 'مساحة الطفل', desc: 'محمد — مشروع قيد التنفيذ', color: 'lime' },
  { role: 'parent', icon: Home, title: 'ولي الأمر', desc: 'تشجيع، متابعة، وربط المدرسة', color: 'blush' },
  { role: 'teacher', icon: GraduationCap, title: 'المعلم', desc: 'مراجعة قصص الطلاب', color: 'clay' },
  { role: 'admin', icon: School, title: 'إدارة المدرسة', desc: 'الفصول، الأكواد، والجريدة', color: 'plum' },
]

export function AuthPage() {
  const { state, login } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  if (state.session) return <Navigate to={roleMeta[state.session].home} replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || password.length < 4) {
      setError('أدخل بريدًا إلكترونيًا وكلمة مرور من ٤ أحرف على الأقل.')
      return
    }
    setError('')
    login('parent')
    toast('أهلًا بك مجددًا في ملموس!')
    navigate('/family')
  }

  const enterDemo = (role: Role) => {
    login(role)
    navigate(roleMeta[role].home)
  }

  return (
    <div className="auth-page">
      <AuthThemeButton />
      <AuthVisual />
      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-head">
            <span className="eyebrow">أهلًا بعودتك</span>
            <h2>سجّل الدخول إلى ملموس</h2>
            <p>أكمل رحلة الإبداع من حيث توقفت أنت أو طفلك.</p>
          </div>

          <form onSubmit={submit} className="form-stack" noValidate>
            <label className="field">
              <span>البريد الإلكتروني</span>
              <div className="input-wrap">
                <Mail size={18} />
                <input type="email" dir="ltr" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </div>
            </label>
            <label className="field">
              <span>كلمة المرور</span>
              <div className="input-wrap">
                <LockKeyhole size={18} />
                <input type={showPass ? 'text' : 'password'} dir="ltr" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                <button type="button" className="input-action" onClick={() => setShowPass((v) => !v)} aria-label="إظهار كلمة المرور">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {error && <p className="form-error">{error}</p>}
            <div className="form-row-between">
              <label className="check-inline">
                <input type="checkbox" defaultChecked /> <span>تذكّرني</span>
              </label>
              <button type="button" className="text-btn" onClick={() => toast('في النسخة التجريبية استخدم أحد الحسابات الجاهزة بالأسفل.', 'info')}>
                نسيت كلمة المرور؟
              </button>
            </div>
            <button className="btn btn-primary btn-lg btn-block" type="submit">
              دخول إلى مساحتي <ArrowLeft size={18} />
            </button>
          </form>

          <div className="auth-divider">
            <span>أو جرّب ملموس فورًا بأحد الأدوار</span>
          </div>

          <div className="demo-grid">
            {demoRoles.map((d) => (
              <button key={d.role} className={`demo-role tone-${d.color}`} onClick={() => enterDemo(d.role)}>
                <span className="demo-role-ic">
                  <d.icon size={19} />
                </span>
                <span className="demo-role-copy">
                  <strong>{d.title}</strong>
                  <small>{d.desc}</small>
                </span>
                <ArrowLeft size={16} className="demo-arrow" />
              </button>
            ))}
          </div>

          <p className="auth-foot-note">
            جديد على ملموس؟ <Link to="/signup">أنشئ حسابًا جديدًا</Link>
            <span className="dot-sep">·</span>
            <Link to="/school/register">سجّل مدرستك</Link>
          </p>
        </div>
        <InstallAppButton alwaysShow />
        <p className="auth-demo-hint">
          <ShieldCheck size={14} /> نسخة تجريبية محلية: كل ما تضيفه يُحفظ في متصفحك فقط.
        </p>
      </main>
    </div>
  )
}

export function SignupPage() {
  const { state, login } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [role, setRole] = useState<'parent' | 'teacher' | 'school' | 'child'>('parent')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [schoolCode, setSchoolCode] = useState('')
  const [error, setError] = useState('')

  if (state.session) return <Navigate to={roleMeta[state.session].home} replace />

  const roles: { id: typeof role; title: string; desc: string; icon: typeof Home; tone: string }[] = [
    { id: 'parent', title: 'ولي أمر', desc: 'أنشئ حساب طفلك وتابع رحلته', icon: Home, tone: 'blush' },
    { id: 'teacher', title: 'معلم / معلمة', desc: 'راجع قصص الطلاب واعتمدها', icon: GraduationCap, tone: 'lime' },
    { id: 'school', title: 'مدرسة', desc: 'أدر الفصول والجريدة المدرسية', icon: School, tone: 'plum' },
    { id: 'child', title: 'طفل', desc: 'حساب الطفل يُنشأ عبر ولي الأمر', icon: Baby, tone: 'clay' },
  ]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (role === 'child') {
      toast('حساب الطفل يُنشأ من مساحة ولي الأمر حفاظًا على خصوصيته.', 'info')
      return
    }
    if (role === 'school') {
      navigate('/school/register')
      return
    }
    if (!name.trim() || !email.includes('@') || password.length < 4) {
      setError('أكمل الاسم والبريد الإلكتروني وكلمة مرور من ٤ أحرف على الأقل.')
      return
    }
    if (role === 'parent') {
      login('parent')
      toast('خطوة أخيرة: عرّفنا بطفلك!')
      navigate('/onboarding/child')
    } else {
      login('teacher')
      toast('أهلًا بك في مساحة المعلم!')
      navigate('/school/review')
    }
  }

  return (
    <div className="signup-page">
      <AuthThemeButton />
      <header className="signup-top">
        <Link to="/" className="logo-btn" aria-label="العودة لتسجيل الدخول">
          <Logo />
        </Link>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowRight size={16} /> لدي حساب بالفعل
        </Link>
      </header>

      <main className="signup-grid">
        <section className="signup-intro">
          <span className="sticker">
            <Sparkles size={14} /> انضم إلى ملموس
          </span>
          <h1>
            أي نوع من <mark>المساحات</mark> تريد؟
          </h1>
          <p>كل دور له تجربة مختلفة، لكن الهدف واحد: أن يتحول خيال الطفل إلى إنجاز حقيقي يشعر به العالم.</p>
          <div className="signup-visual">
            <StarBurst size={74} tone="lime" />
            <div className="signup-quote">
              <strong>«ماذا لو صنعتُ صاروخًا من الورق؟»</strong>
              <span>كل اختراع عظيم بدأ بجملة كهذه.</span>
            </div>
            <img src={asset('/assets/rocket.png')} alt="صاروخ ورقي مصنوع يدويًا" />
          </div>
        </section>

        <section className="signup-form-card">
          <div className="role-pick-grid">
            {roles.map((r) => (
              <button key={r.id} type="button" className={`role-pick tone-${r.tone} ${role === r.id ? 'selected' : ''}`} onClick={() => setRole(r.id)}>
                <span className="role-pick-ic">
                  <r.icon size={20} />
                </span>
                <strong>{r.title}</strong>
                <small>{r.desc}</small>
                {role === r.id && (
                  <span className="role-check">
                    <Check size={13} />
                  </span>
                )}
              </button>
            ))}
          </div>

          {role === 'child' ? (
            <div className="child-note-card">
              <span className="big-emoji">🧒</span>
              <h3>خصوصية الطفل تبدأ من هنا</h3>
              <p>لا نسمح للأطفال بإنشاء حسابات بأنفسهم. ينشئ ولي الأمر حساب الطفل، ثم يمكنه تسجيل الدخول بمساحته الخاصة.</p>
              <div className="row-gap">
                <Link to="/onboarding/child" className="btn btn-primary" onClick={() => login('parent')}>
                  أنا ولي الأمر — لنبدأ <ArrowLeft size={17} />
                </Link>
                <Link to="/" className="btn btn-ghost">
                  تجربة حساب طفل جاهز
                </Link>
              </div>
            </div>
          ) : (
            <form className="form-stack signup-form" onSubmit={submit} noValidate>
              {role === 'school' ? (
                <div className="info-banner">
                  <School size={20} />
                  <div>
                    <strong>تسجيل المدرسة يستغرق دقيقتين</strong>
                    <span>سننقلك إلى نموذج بيانات المدرسة ومسؤول التواصل لإنشاء لوحة التحكم.</span>
                  </div>
                </div>
              ) : (
                <>
                  <label className="field">
                    <span>{role === 'teacher' ? 'الاسم الكامل' : 'اسمك'}</span>
                    <div className="input-wrap">
                      <UserRound size={18} />
                      <input placeholder={role === 'teacher' ? 'مثال: سارة العتيبي' : 'مثال: أم محمد'} value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                  </label>
                  <label className="field">
                    <span>البريد الإلكتروني</span>
                    <div className="input-wrap">
                      <Mail size={18} />
                      <input type="email" dir="ltr" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                  </label>
                  <label className="field">
                    <span>كلمة المرور</span>
                    <div className="input-wrap">
                      <LockKeyhole size={18} />
                      <input type="password" dir="ltr" placeholder="٤ أحرف على الأقل" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                  </label>
                  {role === 'teacher' && (
                    <label className="field">
                      <span>
                        رمز المدرسة <small>(اختياري في النسخة التجريبية)</small>
                      </span>
                      <div className="input-wrap">
                        <School size={18} />
                        <input dir="ltr" placeholder="MLM-SCH-01" value={schoolCode} onChange={(e) => setSchoolCode(e.target.value)} />
                      </div>
                    </label>
                  )}
                </>
              )}
              {error && <p className="form-error">{error}</p>}
              <button className="btn btn-primary btn-lg btn-block" type="submit">
                {role === 'school' ? 'متابعة تسجيل المدرسة' : role === 'teacher' ? 'الدخول إلى مساحة المعلم' : 'إنشاء الحساب والمتابعة'}
                <ArrowLeft size={18} />
              </button>
              <p className="form-legal">
                <ShieldCheck size={14} /> بالمتابعة أنت توافق على سياسة الخصوصية وحماية بيانات الأطفال.
              </p>
            </form>
          )}
        </section>
      </main>
    </div>
  )
}

export function OnboardingChildPage() {
  const { state, addChild, login } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [name, setName] = useState('')
  const [age, setAge] = useState('9')
  const [grade, setGrade] = useState('الرابع')
  const [members, setMembers] = useState<string[]>(['أمي', 'أبي'])
  const [error, setError] = useState('')

  if (state.session && state.session !== 'parent') return <Navigate to={roleMeta[state.session].home} replace />

  const toggleMember = (m: string) => setMembers((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))
  const memberOptions = ['أمي', 'أبي', 'أخت', 'أخ', 'جدي', 'جدتي']

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('اكتب اسم الطفل لنعرف كيف نخاطبه.')
      return
    }
    addChild({ name: name.trim(), age: Number(age), grade, members })
    login('parent')
    toast(`تم إنشاء حساب ${name.trim()} بنجاح! يمكنك الآن ربطه بمدرسته.`)
    navigate('/family')
  }

  return (
    <div className="onboard-page">
      <AuthThemeButton />
      <header className="signup-top">
        <Link to="/signup" className="logo-btn">
          <Logo />
        </Link>
        <span className="step-pill">الخطوة ٢ من ٢</span>
      </header>

      <main className="onboard-grid">
        <section className="onboard-side">
          <span className="sticker sticker-dark">
            <Sparkles size={14} /> حساب الطفل جاهز خلال دقيقة
          </span>
          <h1>
            من هو <mark>البطل الصغير</mark> الذي سنرافقه؟
          </h1>
          <p>هذه المعلومات تساعدنا على تخصيص الخطوات والتحديات المناسبة لعمره واهتماماته.</p>
          <div className="onboard-art">
            <div className="onboard-art-card">
              <img src={asset('/assets/hero.png')} alt="طفل وروبوت" />
            </div>
            <div className="onboard-badge b1">
              <ShieldCheck size={17} /> معرض خاص لا يراه إلا الطفل وعائلته
            </div>
            <div className="onboard-badge b2">
              <HeartHandshake size={17} /> العائلة ترى الرسائل، والمدرسة ترى القصة المعتمدة فقط
            </div>
          </div>
        </section>

        <section className="signup-form-card">
          <div className="card-heading">
            <span className="eyebrow">حساب الطفل</span>
            <h2>عرّفنا به</h2>
          </div>
          <form className="form-stack" onSubmit={submit} noValidate>
            <label className="field">
              <span>اسم الطفل</span>
              <div className="input-wrap">
                <Baby size={18} />
                <input placeholder="مثال: محمد" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </label>
            <div className="two-col">
              <label className="field">
                <span>العمر</span>
                <div className="input-wrap">
                  <select value={age} onChange={(e) => setAge(e.target.value)}>
                    {Array.from({ length: 8 }, (_, i) => i + 5).map((a) => (
                      <option key={a} value={a}>
                        {a} سنوات
                      </option>
                    ))}
                  </select>
                </div>
              </label>
              <label className="field">
                <span>الصف الدراسي</span>
                <div className="input-wrap">
                  <GraduationCap size={18} />
                  <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                    {['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'].map((g) => (
                      <option key={g} value={g}>
                        الصف {g}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            </div>
            <div className="field">
              <span>من يشجّع الطفل في البيت؟</span>
              <div className="chip-select">
                {memberOptions.map((m) => (
                  <button type="button" key={m} className={`pick-chip ${members.includes(m) ? 'selected' : ''}`} onClick={() => toggleMember(m)}>
                    {members.includes(m) && <Check size={14} />} {m}
                  </button>
                ))}
              </div>
              <small className="field-hint">يمكنك تعديل أفراد العائلة ودعوتهم لاحقًا من كل مشروع.</small>
            </div>
            {error && <p className="form-error">{error}</p>}
            <button className="btn btn-primary btn-lg btn-block" type="submit">
              إنشاء حساب الطفل والبدء <ArrowLeft size={18} />
            </button>
            <p className="form-legal">
              <ShieldCheck size={14} /> يمكنك ربط الحساب بمدرسة الطفل لاحقًا من مساحة ولي الأمر باستخدام رمز الانضمام.
            </p>
          </form>
        </section>
      </main>
    </div>
  )
}

export function SchoolRegisterPage() {
  const { state, setState } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({
    schoolName: '',
    stage: 'ابتدائي — بنين وبنات',
    adminName: '',
    email: '',
    password: '',
    phone: '',
  })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const setField = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.schoolName.trim() || !form.adminName.trim() || !form.email.includes('@') || form.password.length < 4) {
      setError('أكمل اسم المدرسة واسم المسؤول والبريد وكلمة مرور من ٤ أحرف على الأقل.')
      return
    }
    setError('')
    setState((s) => ({
      ...s,
      session: 'admin',
      school: {
        id: s.school.id,
        name: form.schoolName.trim(),
        stage: form.stage,
        adminName: form.adminName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || '0500000000',
      },
    }))
    toast('تم إنشاء حساب المدرسة! لوحة التحكم جاهزة.')
    navigate('/school', { replace: true })
  }

  if (state.session === 'parent' || state.session === 'child' || state.session === 'teacher') {
    return <Navigate to={roleMeta[state.session].home} replace />
  }

  return (
    <div className="school-register-page">
      <AuthThemeButton />
      <header className="signup-top">
        <Link to="/" className="logo-btn">
          <Logo />
        </Link>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowRight size={16} /> العودة لتسجيل الدخول
        </Link>
      </header>

      <main className="school-register-grid">
        <section className="school-register-visual">
          <span className="sticker">
            <School size={14} /> للمدارس
          </span>
          <h1>
            اجعل إبداع طلابك
            <br />
            <mark>قصة يقرأها الجميع.</mark>
          </h1>
          <p>مساحة آمنة للمعلمين لإدارة الفصول، مراجعة قصص المشاريع، ونشرها في جريدة مدرسية ملهمة.</p>

          <div className="school-art-board">
            <div className="school-art-top">
              <div className="school-tile lime">
                <Users size={22} />
                <strong>فصول ومعلمون</strong>
                <small>تنظيم بسيط للعام الدراسي</small>
              </div>
              <div className="school-tile blush">
                <ShieldCheck size={22} />
                <strong>فصل واضح للخصوصية</strong>
                <small>معرض الطفل الخاص لا يظهر للمدرسة</small>
              </div>
              <div className="school-tile paper">
                <Lightbulb size={22} />
                <strong>جريدة تُلهم</strong>
                <small>قصص معتمدة من المعلمين</small>
              </div>
            </div>
            <div className="school-art-bottom">
              <span className="school-art-star">
                <StarBurst size={72} tone="plum" />
              </span>
              <div>
                <strong>محتوى المدرسة</strong>
                <small>المشاريع المعتمدة للنشر · قصص الطلاب · أعداد الجريدة · رموز الانضمام</small>
              </div>
              <div className="lock-pill">
                <LockKeyhole size={17} />
                <div>
                  <strong>مساحة الطفل الخاصة</strong>
                  <small>معرضه وأوسمته وتعليقات عائلته تبقى له ولعائلته فقط</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="signup-form-card school-register-form">
          <div className="card-heading">
            <span className="eyebrow">تسجيل المدرسة</span>
            <h2>بيانات حساب المدرسة</h2>
            <p>ابدأ بإنشاء حساب مسؤول المدرسة، ثم أضف المعلمين والفصول.</p>
          </div>
          <form className="form-stack" onSubmit={submit} noValidate>
            <label className="field">
              <span>اسم المدرسة</span>
              <div className="input-wrap">
                <Building2 size={18} />
                <input placeholder="مثال: مدرسة الإبداع الابتدائية" value={form.schoolName} onChange={(e) => setField('schoolName', e.target.value)} />
              </div>
            </label>
            <label className="field">
              <span>المرحلة الدراسية</span>
              <div className="input-wrap">
                <School size={18} />
                <select value={form.stage} onChange={(e) => setField('stage', e.target.value)}>
                  <option>ابتدائي — بنين وبنات</option>
                  <option>ابتدائي — بنين</option>
                  <option>ابتدائي — بنات</option>
                  <option>رياض أطفال</option>
                </select>
              </div>
            </label>
            <label className="field">
              <span>اسم المسؤول</span>
              <div className="input-wrap">
                <UserRound size={18} />
                <input placeholder="مثال: أ. عبدالعزيز الدوسري" value={form.adminName} onChange={(e) => setField('adminName', e.target.value)} />
              </div>
            </label>
            <div className="two-col">
              <label className="field">
                <span>البريد الإلكتروني الرسمي</span>
                <div className="input-wrap">
                  <Mail size={18} />
                  <input type="email" dir="ltr" placeholder="admin@school.edu.sa" value={form.email} onChange={(e) => setField('email', e.target.value)} />
                </div>
              </label>
              <label className="field">
                <span>رقم التواصل</span>
                <div className="input-wrap">
                  <Phone size={18} />
                  <input dir="ltr" placeholder="05xxxxxxxx" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
                </div>
              </label>
            </div>
            <label className="field">
              <span>كلمة المرور</span>
              <div className="input-wrap">
                <LockKeyhole size={18} />
                <input type={showPass ? 'text' : 'password'} dir="ltr" placeholder="٤ أحرف على الأقل" value={form.password} onChange={(e) => setField('password', e.target.value)} />
                <button type="button" className="input-action" onClick={() => setShowPass((v) => !v)} aria-label="إظهار كلمة المرور">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="btn btn-primary btn-lg btn-block" type="submit">
              إنشاء حساب المدرسة <ArrowLeft size={18} />
            </button>
            <p className="form-legal">
              <ShieldCheck size={14} /> بيانات الأطفال لا تُشارك مع المدرسة إلا بموافقة ولي الأمر وبرمز انضمام صالح.
            </p>
          </form>
        </section>
      </main>
    </div>
  )
}
