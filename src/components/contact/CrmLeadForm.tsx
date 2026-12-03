import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { CRM_CORE_FIELDS, CRM_FIELDS, CRM_PHONE_COUNTRIES, LEAD_MAGNET_GUIDE } from '../../data/crmForm'
import { studio } from '../../data/site'
import {
  detectPhoneCountry,
  emptyCrmAnswers,
  formatCrmPhone,
  submitCrmLead,
  validateCrmAnswers,
  type CrmAnswers,
} from '../../lib/crmLead'
import { EASE_LUXE } from '../../lib/motion'
import { useSmoothScroll } from '../../lib/scroll-context'
import { ArrowButton } from '../ui/ArrowButton'

type Props = {
  variant?: 'page' | 'modal'
  /** `core` = name / phone / email only (lead magnet). */
  fields?: 'all' | 'core'
  className?: string
  submitLabel?: string
}

type Status = 'idle' | 'submitting' | 'sent' | 'error'

function FieldShell({
  id,
  label,
  required,
  error,
  className = '',
  children,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="eyebrow text-balance text-cream/60">
        {label}
        {required ? (
          <span className="text-gold"> *</span>
        ) : (
          <span className="normal-case tracking-normal text-cream/35"> (optional)</span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Native Smart CRM lead form — styled to match the site (no iframe).
 */
export function CrmLeadForm({
  variant = 'page',
  fields = 'all',
  className = '',
  submitLabel = 'Submit',
}: Props) {
  const uid = useId()
  const fieldId = (key: string) => `${uid}-${key.replace(/[{}.]/g, '_')}`
  const { scrollTo, stop, start } = useSmoothScroll()
  const visibleFields = fields === 'core' ? CRM_CORE_FIELDS : CRM_FIELDS
  const isLeadMagnet = fields === 'core'

  const [answers, setAnswers] = useState<CrmAnswers>(() => emptyCrmAnswers())
  const [dialCode, setDialCode] = useState('+91')
  const [countryCode, setCountryCode] = useState('IN')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const lenisPaused = useRef(false)

  useEffect(() => {
    let cancelled = false
    detectPhoneCountry().then((detected) => {
      if (cancelled) return
      setCountryCode(detected.code)
      setDialCode(detected.dial)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const root = form.current
    if (!root) return

    const onFocusIn = () => {
      if (lenisPaused.current) return
      lenisPaused.current = true
      stop()
    }
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget
      if (next instanceof Node && root.contains(next)) return
      if (!lenisPaused.current) return
      lenisPaused.current = false
      start()
    }

    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
    return () => {
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
      if (lenisPaused.current) {
        lenisPaused.current = false
        start()
      }
    }
  }, [start, stop, status])

  useLayoutEffect(() => {
    if (status !== 'sent' || !successRef.current) return
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80
    scrollTo(successRef.current, { immediate: true, offset: -(header + 16) })
    successRef.current.focus({ preventScroll: true })
  }, [status, scrollTo])

  const composedAnswers = (next: CrmAnswers = answers): CrmAnswers => ({
    ...next,
    phone: formatCrmPhone(dialCode, next.phone || ''),
  })

  const update = (key: string, value: string) => {
    const next = { ...answers, [key]: value }
    setAnswers(next)
    if (submitted) setErrors(validateCrmAnswers(composedAnswers(next), consent, visibleFields))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    const composed = composedAnswers()
    if (isLeadMagnet) {
      composed['{{opportunity.how_did_you_hear_about_us}}'] = 'website'
    }
    const found = validateCrmAnswers(composed, consent, visibleFields)
    setErrors(found)

    const firstKey = Object.keys(found)[0]
    if (firstKey) {
      const target =
        firstKey === 'consent'
          ? form.current?.querySelector<HTMLElement>(`[name="consent"]`)
          : form.current?.querySelector<HTMLElement>(`[name="${CSS.escape(firstKey)}"]`)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      return
    }

    setStatus('submitting')
    setServerError('')
    const result = await submitCrmLead(composed)

    if (result.status === 'error') {
      setServerError(result.message)
      setStatus('error')
      return
    }

    if (result.redirect) {
      if (result.redirectTarget === 'self') window.location.href = result.redirect
      else window.top!.location.href = result.redirect
      return
    }

    setSuccessMessage(result.message)
    setStatus('sent')
  }

  const errorCount = Object.keys(errors).filter((k) => k !== 'consent').length + (errors.consent ? 1 : 0)
  const compact = variant === 'modal'

  if (status === 'sent') {
    const firstName = (answers.full_name || '').trim().split(/\s+/)[0] || 'there'
    return (
      <motion.div
        ref={successRef}
        tabIndex={-1}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE_LUXE }}
        role="status"
        className={`flex w-full min-w-0 flex-col items-start gap-5 border border-gold/40 outline-none ${
          compact ? 'p-4 sm:p-6' : 'p-4 sm:gap-6 sm:p-8 md:p-12'
        }`}
      >
        <span className="flex size-11 items-center justify-center rounded-full border border-gold text-gold sm:size-12">
          <Check className="size-5" strokeWidth={1.25} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="eyebrow text-gold">{isLeadMagnet ? 'Guide requested' : 'Enquiry received'}</p>
          <h3 className="display mt-3 break-words text-display-sm text-cream sm:text-display-md">
            Thank you, <em>{firstName}.</em>
          </h3>
        </div>
        <p className="max-w-md text-sm leading-relaxed break-words text-cream/75 sm:text-base">
          {isLeadMagnet ? (
            <>
              Your request is in. We’ll email <span className="text-cream">“{LEAD_MAGNET_GUIDE}”</span> to{' '}
              <span className="break-all text-cream">{answers.email}</span> shortly.
            </>
          ) : (
            <>
              {successMessage || 'Your enquiry has been received successfully.'} We will reply to{' '}
              <span className="break-all text-cream">{answers.email}</span> soon.
            </>
          )}
        </p>
      </motion.div>
    )
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      aria-describedby={`${uid}-required`}
      className={`relative flex w-full min-w-0 flex-col ${compact ? 'gap-5 sm:gap-7' : 'gap-7 sm:gap-10'} ${className}`.trim()}
    >
      <p id={`${uid}-required`} className="text-xs text-cream/50">
        Fields marked <span className="text-gold">*</span> are required.
      </p>

      <div aria-live="assertive" className="empty:hidden">
        {submitted && errorCount > 0 && (
          <p className="border-l-2 border-danger pl-4 text-sm text-cream">
            {errorCount === 1 ? 'One field needs attention.' : `${errorCount} fields need attention.`}
          </p>
        )}
      </div>

      <div
        className={`grid min-w-0 gap-x-6 sm:gap-x-8 ${
          compact || isLeadMagnet
            ? 'grid-cols-1 gap-y-5'
            : 'grid-cols-1 gap-y-6 md:grid-cols-2 md:gap-y-9'
        }`}
      >
        {visibleFields.map((field) => {
          const id = fieldId(field.key)
          const error = errors[field.key]
          const value = answers[field.key] ?? ''
          /* Long dropdowns span full width so labels don’t crush on tablet. */
          const wide =
            field.kind === 'select' ||
            field.key === 'full_name' ||
            field.key === 'email' ||
            field.key === 'phone'

          if (field.kind === 'phone') {
            return (
              <FieldShell
                key={field.key}
                id={id}
                label={field.label}
                required={field.required}
                error={error}
                className={wide && !isLeadMagnet ? 'md:col-span-2' : undefined}
              >
                <div className="grid min-w-0 grid-cols-[minmax(5.75rem,7rem)_minmax(0,1fr)] items-end gap-2 sm:grid-cols-[minmax(6.5rem,7.5rem)_minmax(0,1fr)] sm:gap-3">
                  <label className="sr-only" htmlFor={`${id}-cc`}>
                    Country code
                  </label>
                  <select
                    id={`${id}-cc`}
                    value={countryCode}
                    onChange={(e) => {
                      const next = CRM_PHONE_COUNTRIES.find((c) => c.code === e.target.value)
                      if (!next) return
                      setCountryCode(next.code)
                      setDialCode(next.dial)
                      if (submitted) {
                        setErrors(
                          validateCrmAnswers(
                            { ...answers, phone: formatCrmPhone(next.dial, answers.phone || '') },
                            consent,
                            visibleFields,
                          ),
                        )
                      }
                    }}
                    className="field-input max-w-full text-[0.95rem] sm:text-[1.05rem]"
                    aria-label="Country dial code"
                  >
                    {CRM_PHONE_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} {c.dial}
                      </option>
                    ))}
                  </select>
                  <input
                    id={id}
                    name={field.key}
                    type="tel"
                    inputMode="tel"
                    autoComplete={field.autoComplete}
                    placeholder={field.placeholder}
                    value={value}
                    onChange={(e) => update(field.key, e.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    aria-required={field.required}
                    className="field-input"
                  />
                </div>
              </FieldShell>
            )
          }

          if (field.kind === 'select') {
            return (
              <FieldShell
                key={field.key}
                id={id}
                label={field.label}
                required={field.required}
                error={error}
                className="md:col-span-2"
              >
                <select
                  id={id}
                  name={field.key}
                  value={value}
                  onChange={(e) => update(field.key, e.target.value)}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${id}-error` : undefined}
                  aria-required={field.required}
                  className="field-input max-w-full"
                >
                  <option value="">{field.placeholder}</option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </FieldShell>
            )
          }

          return (
            <FieldShell
              key={field.key}
              id={id}
              label={field.label}
              required={field.required}
              error={error}
              className={wide && !isLeadMagnet ? 'md:col-span-1' : undefined}
            >
              <input
                id={id}
                name={field.key}
                type={field.kind === 'email' ? 'email' : 'text'}
                autoComplete={field.autoComplete}
                inputMode={field.kind === 'email' ? 'email' : undefined}
                placeholder={field.placeholder}
                value={value}
                onChange={(e) => update(field.key, e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                aria-required={field.required}
                className="field-input max-w-full"
              />
            </FieldShell>
          )
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-cream/75">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked)
              if (submitted) setErrors(validateCrmAnswers(composedAnswers(), e.target.checked, visibleFields))
            }}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${uid}-consent-error` : undefined}
            className="mt-1 size-4 shrink-0 accent-[var(--color-gold)]"
          />
          <span className="min-w-0 text-pretty">
            I agree that {studio.legalName} may use these details to respond
            {isLeadMagnet ? ' and send the guide' : ' to my enquiry'}, as described in the{' '}
            <Link to="/privacy" className="link-line text-cream">
              privacy notice
            </Link>
            .
          </span>
        </label>
        {errors.consent ? (
          <p id={`${uid}-consent-error`} className="pl-7 text-xs text-danger">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-5 sm:gap-6">
        <ArrowButton
          type="submit"
          variant="solid"
          disabled={status === 'submitting'}
          className="w-full justify-center sm:w-auto"
        >
          {status === 'submitting' ? 'Sending…' : submitLabel}
        </ArrowButton>

        {status === 'error' && serverError ? (
          <p className="border-l-2 border-danger pl-4 text-sm break-words text-cream" role="alert">
            {serverError} Your details are still in the form — please try again.
          </p>
        ) : null}
      </div>
    </form>
  )
}
