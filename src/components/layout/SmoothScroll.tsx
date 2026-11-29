import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type Lenis from 'lenis'
import {
  getLenis,
  initScrollDriver,
  scrollToTarget,
  startScroll,
  stopScroll,
} from '../../lib/scroll'
import { ScrollContext, type ScrollApi } from '../../lib/scroll-context'

/**
 * React context for scroll helpers. The driver itself starts in `main.tsx`
 * before mount (Magical Works) so ScrollTrigger defaults exist first.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(() => getLenis())

  useEffect(() => {
    initScrollDriver()
    setLenis(getLenis())
  }, [])

  const api = useMemo<ScrollApi>(
    () => ({
      lenis,
      scrollTo(target, options = {}) {
        scrollToTarget(target, {
          immediate: options.immediate,
          offset: options.offset ?? 0,
        })
      },
      stop: () => stopScroll(),
      start: () => startScroll(),
    }),
    [lenis],
  )

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}
