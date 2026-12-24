import { describe, expect, it } from 'vitest'
import { normalizeGoogleFormsUrl } from '../../src/utils/googleFormsUrl'

describe('normalizeGoogleFormsUrl', () => {
  it('accepts Google Forms sharing links', () => {
    expect(normalizeGoogleFormsUrl('https://docs.google.com/forms/d/e/example/viewform')).toBe(
      'https://docs.google.com/forms/d/e/example/viewform',
    )
    expect(normalizeGoogleFormsUrl('https://forms.gle/example')).toBe('https://forms.gle/example')
  })

  it('rejects insecure, unrelated, and malformed URLs', () => {
    expect(normalizeGoogleFormsUrl('http://docs.google.com/forms/d/e/example')).toBeUndefined()
    expect(normalizeGoogleFormsUrl('https://example.com/forms/example')).toBeUndefined()
    expect(normalizeGoogleFormsUrl('not a URL')).toBeUndefined()
  })
})
