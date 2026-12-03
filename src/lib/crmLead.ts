import {
  CRM_FIELDS,
  CRM_FORM_API,
  CRM_FORM_API_KEY,
  CRM_FORM_ID,
  CRM_PHONE_COUNTRIES,
  CRM_SUB_ACCOUNT_ID,
  CRM_SUCCESS_MESSAGE,
  type CrmFieldDef,
} from '../data/crmForm'

export type CrmAnswers = Record<string, string>

export type CrmSubmitResult =
  | { status: 'sent'; message: string; redirect?: string; redirectTarget?: 'top' | 'self' }
  | { status: 'error'; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function emptyCrmAnswers(): CrmAnswers {
  const answers: CrmAnswers = {}
  for (const field of CRM_FIELDS) answers[field.key] = ''
  return answers
}

export function formatCrmPhone(dial: string, national: string) {
  return `${dial}${national.replace(/\D/g, '')}`
}

export function validateCrmAnswers(
  answers: CrmAnswers,
  consent: boolean,
  fields: CrmFieldDef[] = CRM_FIELDS,
): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const field of fields) {
    const value = (answers[field.key] ?? '').trim()
    if (!field.required && !value) continue

    if (field.kind === 'text') {
      if (value.length < 2) errors[field.key] = 'Please tell us your name.'
    } else if (field.kind === 'email') {
      if (!EMAIL.test(value)) errors[field.key] = 'Please enter a valid email address.'
    } else if (field.kind === 'phone') {
      const digits = value.replace(/\D/g, '')
      if (digits.length < 7) errors[field.key] = 'Please share a phone number so we can reach you.'
    } else if (field.kind === 'select') {
      if (!value) errors[field.key] = 'Please choose an option.'
    }
  }

  if (!consent) errors.consent = 'Please confirm we may use these details to reply.'
  return errors
}

export async function detectPhoneCountry(): Promise<{ code: string; dial: string }> {
  const fallback = { code: 'IN', dial: '+91' }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 3500)

  try {
    const res = await fetch('https://get.geojs.io/v1/ip/country.json', { signal: controller.signal })
    if (res.ok) {
      const data = (await res.json()) as { country?: string }
      const code = (data.country || '').toUpperCase()
      const match = CRM_PHONE_COUNTRIES.find((c) => c.code === code)
      if (match) return { code: match.code, dial: match.dial }
    }
  } catch {
    /* try next */
  }

  try {
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal })
    if (res.ok) {
      const data = (await res.json()) as { country_code?: string; country_calling_code?: string }
      const code = (data.country_code || '').toUpperCase()
      const dial = data.country_calling_code?.startsWith('+')
        ? data.country_calling_code
        : data.country_calling_code
          ? `+${data.country_calling_code}`
          : ''
      const match = CRM_PHONE_COUNTRIES.find((c) => c.code === code)
      if (match) return { code: match.code, dial: match.dial }
      if (code && dial) return { code, dial }
    }
  } catch {
    /* keep fallback */
  } finally {
    window.clearTimeout(timer)
  }

  return fallback
}

export async function submitCrmLead(answers: CrmAnswers): Promise<CrmSubmitResult> {
  try {
    const response = await fetch(CRM_FORM_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        apikey: CRM_FORM_API_KEY,
      },
      body: JSON.stringify({
        subAccountId: CRM_SUB_ACCOUNT_ID,
        formId: CRM_FORM_ID,
        answers,
        meta: {
          referrer: document.referrer,
          landingPage: location.href,
        },
      }),
    })

    let payload: {
      success?: boolean
      message?: string
      error?: string
      redirect?: string
      redirect_target?: 'top' | 'self'
    } = {}

    try {
      payload = (await response.json()) as typeof payload
    } catch {
      /* non-JSON */
    }

    if (!response.ok || payload.success === false) {
      return {
        status: 'error',
        message: payload.error || `The server responded with ${response.status}.`,
      }
    }

    if (payload.redirect) {
      return {
        status: 'sent',
        message: payload.message || CRM_SUCCESS_MESSAGE,
        redirect: payload.redirect,
        redirectTarget: payload.redirect_target === 'self' ? 'self' : 'top',
      }
    }

    return {
      status: 'sent',
      message: payload.message || CRM_SUCCESS_MESSAGE,
    }
  } catch {
    return {
      status: 'error',
      message: 'The enquiry could not reach the server. Please check your connection.',
    }
  }
}
