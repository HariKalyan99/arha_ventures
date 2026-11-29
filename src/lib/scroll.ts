import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { bindAppHeightSync } from './layout'

/**
 * Magical Works scroll driver — ported for ARHA.
 *
 * Touch / coarse / tablet / reduced-motion → native OS scroll (no Lenis).
 * Desktop fine pointer → Lenis wheel smoothing only (`syncTouch: false`).
 *
 * Native must use `scroller: window` with an empty proxy clear. A viewport-sized
 * scrollerProxy on documentElement inflates pin/sticky math and feels stuck on
 * every device that uses native scroll (phones, tablets, narrow desktop).
 */

let lenisInstance: Lenis | null = null
let activeDriver: 'lenis' | 'native' | null = null
let teardownDriver: (() => void) | null = null

export function isAndroidDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android/i.test(navigator.userAgent)
}

export function isAppleTouchDevice() {
  if (typeof navigator === 'undefined') return false
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) return true
  return navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.userAgent)
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True when the platform's own scrolling should be left completely alone. */
export function prefersNativeScroll() {
  if (typeof window === 'undefined') return true
  if (prefersReducedMotion()) return true
  if (isAndroidDevice() || isAppleTouchDevice()) return true
  if (window.matchMedia('(pointer: coarse)').matches) return true
  if (window.matchMedia('(max-width: 1023px)').matches) return true
  return false
}

export function getLenis() {
  return lenisInstance
}

export function getScrollDriver() {
  return activeDriver
}

function scrollRoot() {
  return document.documentElement
}

function registerScrollerProxy(read: () => number, write: (value: number) => void) {
  const root = scrollRoot()

  ScrollTrigger.scrollerProxy(root, {
    scrollTop(value) {
      if (arguments.length) write(value as number)
      return read()
    },
    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      }
    },
  })

  /* `fixed` pinning matches real document scroll — transform pins jitter on iOS. */
  ScrollTrigger.defaults({ scroller: root, pinType: 'fixed' })

  return () => {
    ScrollTrigger.scrollerProxy(root, {})
    ScrollTrigger.defaults({ scroller: window, pinType: 'fixed' })
  }
}

function setupNativeDriver() {
  const root = scrollRoot()
  root.classList.add('native-scroll')
  root.classList.remove('lenis', 'lenis-smooth')

  /*
    Real OS scroll — never register a viewport-height proxy here.
    That pattern (used for Lenis) inflates sticky/pin math and reads as stuck scroll.
  */
  ScrollTrigger.scrollerProxy(root, {})
  ScrollTrigger.defaults({ scroller: window, pinType: 'fixed' })

  const onNativeScroll = () => ScrollTrigger.update()
  window.addEventListener('scroll', onNativeScroll, { passive: true })

  return () => {
    window.removeEventListener('scroll', onNativeScroll)
    root.classList.remove('native-scroll')
    ScrollTrigger.defaults({ scroller: window, pinType: 'fixed' })
  }
}

function setupLenisDriver() {
  const root = scrollRoot()
  root.classList.add('lenis', 'lenis-smooth')
  root.classList.remove('native-scroll')

  const lenis = new Lenis({
    lerp: 0.085,
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1,
    wheelMultiplier: 1,
    autoRaf: false,
  })
  lenisInstance = lenis

  const unproxy = registerScrollerProxy(
    () => lenis.scroll,
    (value) => {
      lenis.scrollTo(value, { immediate: true })
    },
  )

  lenis.on('scroll', ScrollTrigger.update)

  const onTick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(onTick, false, true)
  gsap.ticker.lagSmoothing(0)

  const onRefresh = () => lenis.resize()
  ScrollTrigger.addEventListener('refresh', onRefresh)

  return () => {
    ScrollTrigger.removeEventListener('refresh', onRefresh)
    gsap.ticker.remove(onTick)
    lenis.destroy()
    lenisInstance = null
    root.classList.remove('lenis', 'lenis-smooth')
    unproxy()
  }
}

/** Idempotent. Safe before React — ScrollTrigger defaults exist before any trigger. */
export function initScrollDriver() {
  if (typeof window === 'undefined' || activeDriver) return activeDriver

  ScrollTrigger.config({ ignoreMobileResize: true })

  const unbindHeight = bindAppHeightSync()
  const useNative = prefersNativeScroll()
  const teardown = useNative ? setupNativeDriver() : setupLenisDriver()
  activeDriver = useNative ? 'native' : 'lenis'

  const onLoad = () => refreshScroll()
  window.addEventListener('load', onLoad)
  const onAppHeight = () => refreshScroll()
  window.addEventListener('arha:app-height', onAppHeight)

  const timers = [window.setTimeout(refreshScroll, 100), window.setTimeout(refreshScroll, 800)]

  teardownDriver = () => {
    timers.forEach(clearTimeout)
    window.removeEventListener('load', onLoad)
    window.removeEventListener('arha:app-height', onAppHeight)
    teardown()
    unbindHeight()
    ScrollTrigger.clearScrollMemory()
    activeDriver = null
    teardownDriver = null
  }

  return activeDriver
}

export function destroyScrollDriver() {
  teardownDriver?.()
}

export function refreshScroll() {
  requestAnimationFrame(() => {
    lenisInstance?.resize()
    ScrollTrigger.refresh(true)
  })
}

export function scrollToTop({ immediate = true } = {}) {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate })
    return
  }
  window.scrollTo({ top: 0, left: 0, behavior: immediate ? 'instant' : 'smooth' })
}

export function scrollToTarget(
  target: string | number | HTMLElement,
  { offset = 0, immediate = false }: { offset?: number; immediate?: boolean } = {},
) {
  let top = 0
  if (typeof target === 'number') {
    top = target
  } else {
    const el =
      typeof target === 'string'
        ? document.getElementById(target.replace(/^#/, ''))
        : target
    if (!el) return
    const current = lenisInstance?.scroll ?? window.scrollY ?? 0
    top = Math.max(0, el.getBoundingClientRect().top + current + offset)
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(top, {
      immediate,
      duration: immediate ? 0 : 1.15,
      force: true,
    })
    return
  }

  window.scrollTo({
    top,
    left: 0,
    behavior: immediate ? 'instant' : 'smooth',
  })
}

export function stopScroll() {
  lenisInstance?.stop()
}

export function startScroll() {
  lenisInstance?.start()
}

export function onScroll(handler: (e?: unknown) => void) {
  if (lenisInstance) {
    lenisInstance.on('scroll', handler)
    return () => lenisInstance?.off('scroll', handler)
  }
  window.addEventListener('scroll', handler, { passive: true })
  return () => window.removeEventListener('scroll', handler)
}
