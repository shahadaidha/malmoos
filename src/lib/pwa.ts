import { useCallback, useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((fn) => fn())
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })
}

export function isStandalone() {
  if (typeof window === 'undefined') return false
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return window.matchMedia('(display-mode: standalone)').matches || iosStandalone
}

export function isIos() {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function usePwaInstall() {
  const [canPrompt, setCanPrompt] = useState(Boolean(deferredPrompt))
  const [standalone, setStandalone] = useState(isStandalone())
  const [iosHint] = useState(() => isIos() && !isStandalone())

  useEffect(() => {
    const update = () => {
      setCanPrompt(Boolean(deferredPrompt))
      setStandalone(isStandalone())
    }
    listeners.add(update)
    const mq = window.matchMedia('(display-mode: standalone)')
    mq.addEventListener?.('change', update)
    return () => {
      listeners.delete(update)
      mq.removeEventListener?.('change', update)
    }
  }, [])

  const install = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable'
    const promptEvent = deferredPrompt
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    deferredPrompt = null
    notify()
    return choice.outcome
  }, [])

  return { canPrompt, iosHint, standalone, install }
}
