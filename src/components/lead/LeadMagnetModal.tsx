import { useEffect, useId } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { LEAD_MAGNET_GUIDE } from '../../data/crmForm'
import { EASE_LUXE } from '../../lib/motion'
import { CrmLeadForm } from '../contact/CrmLeadForm'

type Props = {
  onClose: () => void
}

/**
 * Delayed / exit-intent capture — short CRM core fields (name / phone / email).
 */
export function LeadMagnetModal({ onClose }: Props) {
  const uid = useId()

  useEffect(() => {
    /*
      Always clear on close — restoring a previous "hidden" (boot / nested lock)
      left html/body overflow:hidden, broke position:sticky, and felt like stuck scroll.
    */
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[160] overflow-x-hidden overflow-y-auto overscroll-contain bg-black/55 p-3 backdrop-blur-sm sm:p-4">
      <div className="flex min-h-[100dvh] items-end justify-center py-3 sm:items-center sm:py-8">
        <motion.div
          data-modal-open="true"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${uid}-title`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_LUXE }}
          className="relative mb-[max(0.5rem,env(safe-area-inset-bottom))] max-h-[min(92dvh,840px)] w-full max-w-lg overflow-y-auto overscroll-contain border border-line bg-obsidian p-4 text-cream shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:mb-0 sm:p-8 md:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            data-cursor="hover"
            className="absolute right-1.5 top-1.5 z-10 inline-flex size-11 cursor-pointer items-center justify-center text-cream/55 transition-colors hover:text-cream sm:right-3 sm:top-3"
          >
            <X className="size-4" strokeWidth={1.25} aria-hidden />
          </button>

          <p className="eyebrow text-gold">A short guide</p>
          <h2
            id={`${uid}-title`}
            className="display mt-3 max-w-[16ch] pr-10 text-display-sm text-cream sm:mt-4 md:text-display-md"
          >
            Before you begin.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-pretty text-cream/60 sm:text-base">
            {LEAD_MAGNET_GUIDE}
          </p>

          <div className="mt-6 min-w-0 sm:mt-8">
            <CrmLeadForm variant="modal" fields="core" submitLabel="Get the guide" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
