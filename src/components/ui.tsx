import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, Download, Info, X } from 'lucide-react'
import { usePwaInstall } from '../lib/pwa'

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className={`logo ${compact ? 'logo-compact' : ''} ${light ? 'logo-light' : ''}`} aria-label="ملموس">
      <span className="logo-mark">
        <span className="logo-pen" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="100%" height="100%" fill="none">
            <g transform="rotate(42 24 24)">
              <rect x="19" y="14.5" width="10" height="19.5" fill="#f78fb3" stroke="#2a1e22" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="20.8" y="19.5" width="1.8" height="10.5" rx="0.9" fill="#fcfaf6" />
              <path d="M19.8 34h8.4L24 43.5Z" fill="#b7dc3a" stroke="#2a1e22" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M19 17v-5.5A2.5 2.5 0 0 1 21.5 9h5A2.5 2.5 0 0 1 29 11.5V17Z" fill="#b7dc3a" stroke="#2a1e22" strokeWidth="2.4" strokeLinejoin="round" />
            </g>
            <path d="M10.5 4.8c.7 3.7 1.8 4.8 5.5 5.5-3.7.7-4.8 1.8-5.5 5.5-.7-3.7-1.8-4.8-5.5-5.5 3.7-.7 4.8-1.8 5.5-5.5Z" fill="#b7dc3a" stroke="#2a1e22" strokeWidth="2" strokeLinejoin="round" />
            <path d="M39.8 29.4c.45 2.35 1.1 3 3.45 3.45-2.35.45-3 1.1-3.45 3.45-.45-2.35-1.1-3-3.45-3.45 2.35-.45 3-1.1 3.45-3.45Z" fill="#f78fb3" stroke="#2a1e22" strokeWidth="1.9" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="logo-copy">
          <span className="logo-name">ملموس</span>
          {!compact && <span className="logo-sub">MALMOOS</span>}
        </span>
      </span>
    </div>
  )
}

export function Sparkles({ className = '' }: { className?: string }) {
  return (
    <span className={`sparkles ${className}`} aria-hidden="true">
      <i className="sp sp-1" />
      <i className="sp sp-2" />
      <i className="sp sp-3" />
    </span>
  )
}

export function StarBurst({ size = 64, tone = 'lime', className = '' }: { size?: number; tone?: 'lime' | 'blush' | 'plum' | 'gold'; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={`starburst tone-${tone} ${className}`} aria-hidden="true">
      <path d="M32 3c2.6 14.7 5.3 18.7 12.6 23.1 4.6 2.7 10.2 4.3 16.4 5.9-6.2 1.6-11.8 3.2-16.4 5.9C37.3 42.3 34.6 46.3 32 61c-2.6-14.7-5.3-18.7-12.6-23.1C14.8 35.2 9.2 33.6 3 32c6.2-1.6 11.8-3.2 16.4-5.9C26.7 21.7 29.4 17.7 32 3Z" fill="currentColor" stroke="#2A1E22" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export function Stars({ value, size = 22, showEmpty = true, pop = false }: { value: number; size?: number; showEmpty?: boolean; pop?: boolean }) {
  return (
    <span className={`stars-row ${pop ? 'stars-pop' : ''}`} aria-label={`${value} من 5 نجوم`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value
        if (!filled && !showEmpty) return null
        return (
          <svg key={n} width={size} height={size} viewBox="0 0 24 24" className={filled ? 'star filled' : 'star empty'} aria-hidden="true">
            <path d="M12 1.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.6l-6.2 3.3L7 14 2 9.1l6.9-1L12 1.8z" stroke="#2A1E22" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        )
      })}
    </span>
  )
}

export function Avatar({
  name,
  color = 'lime',
  size = 'md',
  avatar,
}: {
  name: string
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  avatar?: string
}) {
  const initial = name.trim().replace(/^(أمي|أبي|أم|أبو)\s*/, '').charAt(0) || 'م'
  return (
    <span className={`avatar avatar-${color} avatar-${size}`} aria-label={name}>
      {avatar || initial}
    </span>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  sub,
  action,
  tone = 'lime',
}: {
  eyebrow?: string
  title: string
  sub?: string
  action?: ReactNode
  tone?: 'lime' | 'blush' | 'plain'
}) {
  return (
    <div className={`section-title tone-${tone}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  )
}

export function PageHero({
  eyebrow,
  title,
  sub,
  tone = 'lime',
  children,
  image,
  imageAlt = '',
}: {
  eyebrow?: string
  title: string
  sub?: string
  tone?: 'lime' | 'blush' | 'plum' | 'cream' | 'mauve'
  children?: ReactNode
  image?: string
  imageAlt?: string
}) {
  return (
    <section className={`page-hero hero-${tone}`}>
      <div className="hero-copy">
        {eyebrow && <span className="sticker">{eyebrow}</span>}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
        {children && <div className="hero-actions">{children}</div>}
      </div>
      {image && (
        <div className="hero-art">
          <Sparkles className="hero-sparkles" />
          <img src={image} alt={imageAlt} />
        </div>
      )}
      <span className="hero-ring" aria-hidden="true" />
    </section>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon ?? <StarBurst size={44} tone="lime" />}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 520,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  width?: number
}) {
  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="presentation">
      <div className="modal-card" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={19} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

type ToastTone = 'success' | 'info'
interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}
const ToastContext = createContext<{ toast: (message: string, tone?: ToastTone) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev.slice(-2), { id, message, tone }])
    window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3400)
  }, [])
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.tone === 'success' ? <CheckCircle2 size={19} /> : <Info size={19} />}
            <span>{t.message}</span>
            <button aria-label="إغلاق الإشعار" onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}>
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx.toast
}

export function InstallAppButton({ variant = 'pill', alwaysShow = false }: { variant?: 'pill' | 'icon'; alwaysShow?: boolean }) {
  const toast = useToast()
  const { canPrompt, iosHint, standalone, install } = usePwaInstall()

  if (standalone) return null
  if (!alwaysShow && !canPrompt && !iosHint) return null

  const handleClick = async () => {
    if (canPrompt) {
      const outcome = await install()
      if (outcome === 'accepted') toast('تم تثبيت «ملموس» على جهازك — افتحه من أيقونته.', 'success')
      return
    }
    if (iosHint) {
      toast('من قائمة المشاركة في Safari اختر «إضافة إلى الشاشة الرئيسية».', 'info')
      return
    }
    toast('من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'info')
  }

  if (variant === 'icon') {
    return (
      <button className="icon-btn install-icon" onClick={handleClick} aria-label="تثبيت التطبيق" title="تثبيت التطبيق على جهازك">
        <Download size={18} />
      </button>
    )
  }

  return (
    <button type="button" className="install-pill" onClick={handleClick}>
      <Download size={16} /> ثبّت «ملموس» كتطبيق على جهازك
    </button>
  )
}
