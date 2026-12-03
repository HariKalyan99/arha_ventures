import { describe, expect, it } from 'vitest'
import { CRM_CORE_FIELDS } from '../data/crmForm'
import { emptyCrmAnswers, formatCrmPhone, validateCrmAnswers } from './crmLead'

describe('formatCrmPhone', () => {
  it('joins dial code with digits only', () => {
    expect(formatCrmPhone('+91', '79756 53113')).toBe('+917975653113')
  })
})

describe('validateCrmAnswers', () => {
  it('requires consent and core fields', () => {
    const errors = validateCrmAnswers(emptyCrmAnswers(), false, CRM_CORE_FIELDS)
    expect(errors.full_name).toBeTruthy()
    expect(errors.email).toBeTruthy()
    expect(errors.phone).toBeTruthy()
    expect(errors.consent).toBeTruthy()
  })

  it('accepts core-only lead magnet payload', () => {
    const answers = emptyCrmAnswers()
    answers.full_name = 'Hari Kalyan'
    answers.email = 'hari@example.com'
    answers.phone = '+917975653113'
    expect(validateCrmAnswers(answers, true, CRM_CORE_FIELDS)).toEqual({})
  })
})
