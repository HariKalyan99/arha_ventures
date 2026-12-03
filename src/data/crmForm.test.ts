import { describe, expect, it } from 'vitest'
import { CRM_CORE_FIELDS, CRM_FIELDS, CRM_FORM_API, CRM_FORM_BASE, CRM_FORM_ID } from './crmForm'

describe('crmForm', () => {
  it('points at the Arha form host and API', () => {
    expect(CRM_FORM_BASE).toBe('https://form.arhaconstructions.com/form/website-leads-mx61csdi')
    expect(CRM_FORM_API).toContain('form-api')
    expect(CRM_FORM_ID).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('only requires name, phone and email', () => {
    const required = CRM_FIELDS.filter((f) => f.required).map((f) => f.key)
    expect(required).toEqual(['full_name', 'phone', 'email'])
    expect(CRM_CORE_FIELDS).toHaveLength(3)
  })
})
