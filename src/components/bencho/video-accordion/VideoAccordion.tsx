import { useCallback, useEffect, useId, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize2, X } from 'lucide-react'
import type { FilmClip } from '../../../data/films'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { EASE_LUXE } from '../../../lib/motion'
import { useSmoothScroll } from '../../../lib/scroll-context'

/** Bencho Image Accordion defaults — calm editorial row. */
const OPEN = 0.42
/** Wider open share on narrow phones so the preview + expand stay usable. */
const OPEN_MOBILE = 0.58
const REACH = 0.35
const GAP_PX = 8
const BOUNCE = 0.1

/** Visible panels: 5 below md, 6 at md, 7 above md (lg+). */
const COUNT_MOBILE = 5
const COUNT_MD = 6
const COUNT_LG = 7

type Props = {
  clips: FilmClip[]
  className?: string
}

/** Full-frame viewer — object-contain so portrait clips aren’t cropped. */
function FilmLightbox({ clip, onClose }: { clip: FilmClip; onClose: () => void }) {
  const uid = useId()
  const videoRef = useRef<HTMLVideoElement>(null)
  const { stop, start } = useSmoothScroll()
  const landscape = useMediaQuery('(orientation: landscape) and (max-height: 500px)')

  useEffect(() => {
    stop()
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const play = videoRef.current?.play()
    play?.catch(() => {})
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      start()
    }
  }, [onClose, start, stop])

  return (
    <motion.div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE_LUXE }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        data-modal-open="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.45, ease: EASE_LUXE }}
        /* Portrait clips stay in one column on every orientation — side-by-side
           on short landscape phones cropped the frame. object-contain + max box. */
        className={`relative flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-[#111111] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${
          landscape ? 'max-w-[min(96vw,36rem)]' : 'max-w-[min(92vw,28rem)]'
        }`}
        style={{ maxHeight: 'min(92dvh, 56rem)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line/60 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0">
            <p className="eyebrow text-gold/90">{clip.space}</p>
            <h3
              id={`${uid}-title`}
              className={`display mt-0.5 truncate text-parchment ${landscape ? 'text-base' : 'text-[1.15rem] sm:text-xl'}`}
            >
              {clip.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            data-cursor="hover"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cream/35 bg-cream/10 text-cream transition-colors hover:border-gold/60 hover:bg-gold/15 hover:text-gold"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
        </div>

        <div className="relative flex items-center justify-center overflow-hidden bg-black">
          <video
            ref={videoRef}
            src={clip.src}
            poster={clip.poster}
            controls
            playsInline
            loop
            /* Intrinsic aspect; max height leaves room for the title bar inside 92dvh. */
            className="mx-auto block h-auto w-auto max-w-full"
            style={{ maxHeight: landscape ? 'min(72dvh, 18rem)' : 'min(78dvh, 48rem)' }}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Portrait video row: hover (or tap) opens a panel wide while neighbours yield.
 * Only the open clip plays — muted, looped, playsInline.
 * Expand opens a full-frame lightbox (object-contain, no crop).
 */
export function VideoAccordion({ clips, className = '' }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  const [expanded, setExpanded] = useState<FilmClip | null>(null)
  const [coarse, setCoarse] = useState(false)
  /** Bytes stay off the wire until the row is near — posters paint the panels first. */
  const [near, setNear] = useState(false)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const row = useRef<HTMLDivElement>(null)

  const isMd = useMediaQuery('(min-width: 768px)')
  const isLg = useMediaQuery('(min-width: 1024px)')
  const shortPhone = useMediaQuery('(max-height: 740px) and (max-width: 767px) and (orientation: portrait)')
  const landscapePhone = useMediaQuery('(orientation: landscape) and (max-width: 1023px)')
  const visible = useMemo(() => {
    const n = isLg ? COUNT_LG : isMd ? COUNT_MD : COUNT_MOBILE
    return clips.slice(0, Math.min(n, clips.length))
  }, [clips, isLg, isMd])

  const openShare = !isMd ? OPEN_MOBILE : OPEN

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)')
    const sync = () => setCoarse(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    setOpen((prev) => (prev !== null && prev >= visible.length ? null : prev))
  }, [visible.length])

  /* Coarse: open the first panel so Expand is discoverable without hunting strips. */
  useEffect(() => {
    if (!coarse) return
    setOpen((prev) => (prev === null ? 0 : prev))
  }, [coarse, visible.length])

  useEffect(() => {
    const el = row.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: '720px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    videos.current.forEach((el, i) => {
      if (!el) return
      if (expanded) {
        el.pause()
        return
      }
      if (i === open) {
        const play = el.play()
        if (play && typeof play.catch === 'function') play.catch(() => {})
      } else {
        el.pause()
        try {
          el.currentTime = 0
        } catch {
          /* ignore seek on unloaded */
        }
      }
    })
  }, [open, visible, near, expanded])

  const flexFor = useCallback(
    (index: number) => {
      const n = visible.length
      if (n === 0) return 1
      if (open === null) return 1

      const closedShare = (1 - openShare) / (n - 1)
      if (index === open) return openShare * 100

      const dist = Math.abs(index - open)
      const pull = 1 - REACH * (1 - Math.min(1, dist / Math.max(1, n - 1)))
      return Math.max(0.35, closedShare * pull * 100)
    },
    [visible.length, open, openShare],
  )

  const spring = {
    type: 'spring' as const,
    stiffness: 120 + BOUNCE * 40,
    damping: 22 - BOUNCE * 8,
    mass: 0.85,
  }

  const openExpand = (clip: FilmClip, e?: SyntheticEvent) => {
    e?.stopPropagation()
    setExpanded(clip)
  }

  return (
    <>
      <div
        ref={row}
        className={`mx-auto flex w-[92vw] max-w-[90rem] md:w-[85vw] lg:w-[80vw] ${
          landscapePhone
            ? 'h-[min(72dvh,16.5rem)]'
            : shortPhone
              ? 'h-[min(48dvh,20rem)]'
              : 'h-[min(58dvh,28rem)] md:h-[min(70vh,36rem)]'
        } ${className}`}
        style={{ gap: GAP_PX }}
        onMouseLeave={() => {
          if (!coarse && !expanded) setOpen(null)
        }}
      >
        {visible.map((clip, i) => {
          const isOpen = open === i
          return (
            <motion.div
              key={clip.id}
              role="button"
              tabIndex={0}
              aria-label={`${clip.space} — ${clip.label}`}
              aria-pressed={isOpen}
              className="relative min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-line/60 bg-espresso text-left outline-none focus-visible:ring-1 focus-visible:ring-gold"
              initial={false}
              animate={{ flexGrow: flexFor(i) }}
              transition={spring}
              style={{ flexBasis: 0, flexShrink: 1 }}
              onMouseEnter={() => {
                if (!coarse) setOpen(i)
              }}
              onFocus={() => setOpen(i)}
              onClick={() => {
                if (coarse) setOpen((prev) => (prev === i ? null : i))
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setOpen((prev) => (prev === i ? null : i))
                }
              }}
            >
              <img
                src={clip.poster}
                alt=""
                width={640}
                height={1138}
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />
              <video
                ref={(el) => {
                  videos.current[i] = el
                }}
                src={near ? clip.src : undefined}
                poster={clip.poster}
                muted
                loop
                playsInline
                preload={near ? 'auto' : 'none'}
                onLoadedData={(e) => {
                  e.currentTarget.dataset.ready = 'true'
                }}
                className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100"
              />
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/70 via-transparent to-[#111111]/20 transition-opacity duration-700 ease-[var(--ease-luxe)] ${
                  isOpen ? 'opacity-50' : 'opacity-70'
                }`}
              />

              {/* Always-visible expand on open panels — stays above the fold on short phones. */}
              <button
                type="button"
                data-cursor="hover"
                tabIndex={isOpen ? 0 : -1}
                aria-hidden={!isOpen}
                aria-label={`Expand ${clip.space} — ${clip.label}`}
                className={`absolute right-2 top-2 z-10 inline-flex size-11 items-center justify-center rounded-full border border-parchment/30 bg-[#111111]/65 text-parchment backdrop-blur-sm transition-[opacity,transform,border-color,color] duration-500 hover:border-gold/55 hover:text-gold sm:right-3 sm:top-3 ${
                  isOpen ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-90 opacity-0'
                }`}
                onClick={(e) => openExpand(clip, e)}
              >
                <Maximize2 className="size-4" strokeWidth={1.5} aria-hidden />
              </button>

              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 p-2.5 transition-[opacity,transform] duration-700 ease-[var(--ease-luxe)] sm:p-4 ${
                  isOpen ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                }`}
              >
                <span className="eyebrow block text-gold/90">{clip.space}</span>
                <span className="display mt-1 block text-[clamp(0.95rem,0.8rem+0.55vw,1.35rem)] leading-tight text-parchment">
                  {clip.label}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {expanded ? (
                <FilmLightbox key={expanded.id} clip={expanded} onClose={() => setExpanded(null)} />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  )
}
