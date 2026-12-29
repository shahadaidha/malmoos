import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  GraduationCap,
  Home,
  KeyRound,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Moon,
  Newspaper,
  Rocket,
  School,
  Sparkles,
  Sun,
  TreePine,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useStore } from '../store'
import type { Role } from '../types'
import { Avatar, InstallAppButton, Logo } from './ui'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  activePrefix?: string
}

export const roleMeta: Record<Role, { label: string; short: string; home: string; icon: LucideIcon }> = {
  child: { label: 'مساحة الطفل', short: 'الطفل', home: '/child', icon: Rocket },
  parent: { label: 'مساحة ولي الأمر', short: 'ولي الأمر', home: '/family', icon: Home },
  teacher: { label: 'مساحة المعلم', short: 'المعلم', home: '/school/review', icon: GraduationCap },
  admin: { label: 'إدارة المدرسة', short: 'المدرسة', home: '/school', icon: School },
}

const navByRole: Record<Role, NavItem[]> = {
  child: [
    { to: '/child', label: 'الرئيسية', icon: Home, end: true },
    { to: '/child/projects', label: 'مشاريعي', icon: Rocket, activePrefix: '/child/project' },
    { to: '/child/tree', label: 'شجرتي', icon: TreePine, activePrefix: '/child/tree' },
    { to: '/school/newspaper', label: 'الجريدة', icon: Newspaper, activePrefix: '/school/newspaper' },
    { to: '/child/badges', label: 'أوسمتي', icon: Award, activePrefix: '/child/badges' },
  ],
  parent: [
    { to: '/family', label: 'الرحلة', icon: Home, end: true },
    { to: '/family/child/c1', label: 'لوحة الطفل', icon: LayoutDashboard, activePrefix: '/family/child' },
    { to: '/family/link-school', label: 'ربط المدرسة', icon: School, activePrefix: '/family/link-school' },
    { to: '/school/newspaper', label: 'الجريدة', icon: Newspaper, activePrefix: '/school/newspaper' },
  ],
  teacher: [
    { to: '/school/review', label: 'مراجعة القصص', icon: BookOpen, activePrefix: '/school/review' },
    { to: '/school/newspaper', label: 'الجريدة', icon: Newspaper, activePrefix: '/school/newspaper' },
  ],
  admin: [
    { to: '/school', label: 'لوحة التحكم', icon: LayoutDashboard, end: true },
    { to: '/school/faculty', label: 'المعلمون والفصول', icon: Users, activePrefix: '/school/faculty' },
    { to: '/school/review', label: 'مراجعة القصص', icon: BookOpen, activePrefix: '/school/review' },
    { to: '/school/codes', label: 'رموز الانضمام', icon: KeyRound, activePrefix: '/school/codes' },
    { to: '/school/newspaper', label: 'الجريدة', icon: Newspaper, activePrefix: '/school/newspaper' },
  ],
}

const greetings: Record<Role, string> = {
  child: 'جاهز تخترع شيئًا جديدًا؟',
  parent: 'مرحبًا بك في رحلة طفلك',
  teacher: 'صباح الإبداع يا معلمة',
  admin: 'نظرة سريعة على يومك المدرسي',
}

function pageContext(pathname: string) {
  if (pathname === '/child') return 'مساحة الطفل'
  if (pathname.startsWith('/child/new')) return 'فكرة جديدة'
  if (pathname.startsWith('/child/badges')) return 'محفظة الأوسمة'
  if (pathname.startsWith('/child/tree')) return 'شجرة الإنجازات'
  if (pathname.includes('/story')) return 'قصة للنشر'
  if (pathname.startsWith('/child/projects') || pathname.startsWith('/child/project')) return 'المشاريع'
  if (pathname === '/family') return 'مساحة العائلة'
  if (pathname.startsWith('/family/encourage')) return 'تشجيع الطفل'
  if (pathname.startsWith('/family/child')) return 'متابعة الطفل'
  if (pathname.startsWith('/family/link-school')) return 'ربط المدرسة'
  if (pathname.startsWith('/family/approval')) return 'موافقة النشر'
  if (pathname === '/school') return 'إدارة المدرسة'
  if (pathname.startsWith('/school/faculty')) return 'المعلمون والفصول'
  if (pathname.startsWith('/school/codes')) return 'رموز الانضمام'
  if (pathname.startsWith('/school/review')) return 'مراجعة المشاريع'
  if (pathname.startsWith('/school/newspaper')) return 'الجريدة المدرسية'
  return 'ملموس'
}

export function AppShell() {
  const { state, logout, login, toggleTheme, markNotificationsRead } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const role = state.session ?? 'child'

  useEffect(() => {
    setNotifOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const items = navByRole[role]
  const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0]
  const notifications = state.notifications.filter((n) => n.role === role)
  const unread = notifications.filter((n) => !n.read).length
  const who =
    role === 'child'
      ? child?.name ?? 'صديقي'
      : role === 'parent'
        ? 'أم محمد'
        : role === 'teacher'
          ? 'أ. سارة'
          : state.school.adminName

  const switchRole = (next: Role) => {
    login(next)
    setNotifOpen(false)
    navigate(roleMeta[next].home)
  }

  const openNotification = (link?: string) => {
    markNotificationsRead(role)
    setNotifOpen(false)
    if (link) navigate(link)
  }

  return (
    <div className={`app-shell role-${role}`}>
      <aside className="side-rail">
        <div className="rail-top">
          <button className="logo-btn" onClick={() => navigate(roleMeta[role].home)} aria-label="ملموس — الرئيسية">
            <Logo />
          </button>
          <span className="rail-role">{roleMeta[role].label}</span>
        </div>

        <nav className="rail-nav" aria-label="التنقل الرئيسي">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const extra = item.activePrefix ? location.pathname.startsWith(item.activePrefix) : false
                return `rail-link ${isActive || extra ? 'active' : ''}`
              }}
            >
              <item.icon size={19} strokeWidth={2.2} />
              <span>{item.label}</span>
              {item.to === '/school/review' && state.articles.filter((a) => a.status === 'pending_review').length > 0 && (
                <em className="nav-count">{state.articles.filter((a) => a.status === 'pending_review').length}</em>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="rail-card">
          <span className="rail-card-icon">
            <Lightbulb size={21} />
          </span>
          <strong>فكرة اليوم</strong>
          <p>أفضل المشاريع تبدأ بسؤال بسيط: ماذا لو جرّبتُ؟</p>
          {role === 'child' && (
            <button className="btn btn-dark btn-sm btn-block" onClick={() => navigate('/child/new')}>
              <Sparkles size={15} /> ابدأ فكرة
            </button>
          )}
          {role === 'parent' && (
            <button className="btn btn-dark btn-sm btn-block" onClick={() => navigate('/family/link-school')}>
              <School size={15} /> اربط مدرسة طفلك
            </button>
          )}
          {(role === 'admin' || role === 'teacher') && (
            <button className="btn btn-dark btn-sm btn-block" onClick={() => navigate('/school/faculty')}>
              <Users size={15} /> إدارة الفصول
            </button>
          )}
        </div>

        <div className="rail-foot">
          <span className="rail-foot-avatar">M</span>
          <span>من الفكرة إلى مشروع ملموس</span>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-right">
            <button className="logo-btn mobile-logo" onClick={() => navigate(roleMeta[role].home)} aria-label="ملموس">
              <Logo compact />
            </button>
            <div className="top-context">
              <span>{pageContext(location.pathname)}</span>
              <strong>
                {role === 'child' ? `أهلًا ${who}!` : who} <i>— {greetings[role]}</i>
              </strong>
            </div>
          </div>

          <div className="topbar-left">
            <label className="role-switch" title="تبديل مساحة العرض للتجربة">
              <span>تجربة الدور</span>
              <select value={role} onChange={(e) => switchRole(e.target.value as Role)} aria-label="تبديل الدور">
                {(Object.keys(roleMeta) as Role[]).map((r) => (
                  <option key={r} value={r}>
                    {roleMeta[r].short}
                  </option>
                ))}
              </select>
            </label>

            <InstallAppButton variant="icon" />

            <button className="icon-btn" onClick={toggleTheme} aria-label={state.theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'} title={state.theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}>
              {state.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <div className="notif-wrap" ref={notifRef}>
              <button className="icon-btn bell-btn" onClick={() => setNotifOpen((v) => !v)} aria-label="الإشعارات">
                <Bell size={18} />
                {unread > 0 && <span className="bell-dot">{unread}</span>}
              </button>
              {notifOpen && (
                <div className="notif-panel">
                  <div className="notif-head">
                    <div>
                      <strong>الإشعارات</strong>
                      <span>{unread > 0 ? `${unread} غير مقروء` : 'كل شيء مقروء'}</span>
                    </div>
                    <button className="text-btn" onClick={() => markNotificationsRead(role)}>
                      <CheckCheck size={15} /> تحديد الكل
                    </button>
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 && <p className="notif-empty">لا توجد إشعارات بعد.</p>}
                    {notifications.map((n) => (
                      <button key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => openNotification(n.link)}>
                        <span className="notif-bullet" />
                        <span className="notif-copy">
                          <strong>{n.title}</strong>
                          <small>{n.body}</small>
                          <em>{n.time}</em>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="user-chip">
              <Avatar name={who} color={role === 'child' ? child?.avatarColor ?? 'lime' : role === 'parent' ? 'blush' : role === 'teacher' ? 'clay' : 'plum'} size="sm" />
              <span>{who}</span>
            </div>

            <button
              className="icon-btn"
              onClick={() => {
                logout()
                navigate('/')
              }}
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="page-wrap">
          <Outlet />
        </main>

        <nav className="bottom-nav" aria-label="التنقل السفلي">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const extra = item.activePrefix ? location.pathname.startsWith(item.activePrefix) : false
                return `bottom-link ${isActive || extra ? 'active' : ''}`
              }}
            >
              <item.icon size={20} strokeWidth={2.2} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
