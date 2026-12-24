export function normalizeGoogleFormsUrl(value: string | null | undefined) {
  if (!value) {
    return undefined
  }

  try {
    const url = new URL(value.trim())
    if (
      url.protocol === 'https:' &&
      (url.hostname === 'forms.gle' ||
        (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')))
    ) {
      return url.toString()
    }
  } catch {
    return undefined
  }

  return undefined
}
