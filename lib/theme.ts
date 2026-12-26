export const THEME_COOKIE_NAME = 'futari_theme'

export type ThemePreference = 'light' | 'dark' | 'system'

export const THEME_COLORS = { light: '#efe4db', dark: '#1d0f0d' } as const

export const THEME_COLOR_METADATA = [
  { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
  { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark },
]

export function parseThemePreference(value: string | null | undefined): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function writeThemeCookie(preference: ThemePreference): void {
  const value = preference === 'system' ? '' : preference
  const maxAge = preference === 'system' ? 0 : 31_536_000
  document.cookie = `${THEME_COOKIE_NAME}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax`
}

export function applyThemeToDocument(preference: ThemePreference): void {
  const root = document.documentElement
  if (preference === 'system') {
    root.removeAttribute('data-theme')
  } else {
    root.dataset.theme = preference
  }

  for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    if (preference !== 'system') {
      tag.content = THEME_COLORS[preference]
    } else {
      // The server renders one media-less tag for an explicit choice, so going back
      // to system has no media pair to restore: use today's system scheme instead.
      const metadata = THEME_COLOR_METADATA.find(({ media }) => media === tag.media)
      tag.content = metadata ? metadata.color : THEME_COLORS[systemScheme()]
    }
  }
}

export function systemScheme(): 'light' | 'dark' {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Static HTML is shared in the CDN. Apply an explicit local theme before paint
// without including any request cookies in the rendered HTML.
export const THEME_INIT_SCRIPT = `(function () {
  var entry = document.cookie.split('; ').find(function (cookie) {
    return cookie.startsWith('${THEME_COOKIE_NAME}=');
  });
  var preference = entry && entry.split('=')[1];
  if (preference !== 'light' && preference !== 'dark') return;
  document.documentElement.dataset.theme = preference;
  var colors = ${JSON.stringify(THEME_COLORS)};
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (tag) {
    tag.content = colors[preference];
  });
})();`
