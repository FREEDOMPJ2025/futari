/**
 * Appearance preference (#1660): follow the system, or force light / dark.
 *
 * The choice lives in localStorage on this device. It is applied as
 * `data-theme="light|dark"` on <html>: every colour token in app/globals.css
 * hangs off that attribute, and sheets, modals and toasts are mounted under
 * <body>, so they inherit it with no per-component work.
 *
 * APPEARANCE_INIT_SCRIPT runs in <head> before first paint (so a dark device
 * never flashes light) and, while the preference is "system", keeps following
 * the OS. `applyAppearance` is the same logic for the Settings control.
 *
 * Failure looks like: the page paints light, then snaps to dark after hydration
 * (script missing or after content), or the choice is lost on reload (key
 * renamed), or a sheet stays light because something set the theme on an inner
 * element instead of <html>. None of these throws.
 */

export type Appearance = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export const APPEARANCE_KEY = 'futari_appearance'
export const APPEARANCES: readonly Appearance[] = ['system', 'light', 'dark']

/** Browser UI colour (PWA / address bar) per theme: the kit `background`. */
export const THEME_COLOR: Record<ResolvedTheme, string> = {
  light: '#F4EFE6',
  dark: '#141414',
}

export function parseAppearance(raw: string | null | undefined): Appearance {
  return raw === 'light' || raw === 'dark' ? raw : 'system'
}

export function resolveTheme(pref: Appearance, systemDark: boolean): ResolvedTheme {
  if (pref === 'light') return 'light'
  if (pref === 'dark') return 'dark'
  return systemDark ? 'dark' : 'light'
}

export function readAppearance(): Appearance {
  try {
    return parseAppearance(localStorage.getItem(APPEARANCE_KEY))
  } catch {
    return 'system'
  }
}

function setThemeColorMetas(theme: ResolvedTheme) {
  // Next emits one <meta name="theme-color" media="(prefers-color-scheme: …)">
  // per scheme; a forced choice must override both, "system" is the same call
  // because the resolved theme already follows the OS.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.removeAttribute('media')
    m.setAttribute('content', THEME_COLOR[theme])
  })
}

export function applyAppearance(pref: Appearance, systemDark?: boolean): ResolvedTheme {
  const dark = systemDark ?? window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = resolveTheme(pref, dark)
  document.documentElement.setAttribute('data-theme', theme)
  setThemeColorMetas(theme)
  return theme
}

export function saveAppearance(pref: Appearance): ResolvedTheme {
  try {
    if (pref === 'system') localStorage.removeItem(APPEARANCE_KEY)
    else localStorage.setItem(APPEARANCE_KEY, pref)
  } catch {
    // Private mode / storage blocked: the choice still applies for this page.
  }
  return applyAppearance(pref)
}

/** Inline <head> script. Plain ES5, no imports: it runs before any bundle. */
export const APPEARANCE_INIT_SCRIPT = `(function(){try{var d=document.documentElement,mq=window.matchMedia('(prefers-color-scheme: dark)'),C={light:'${THEME_COLOR.light}',dark:'${THEME_COLOR.dark}'};function p(){var v=null;try{v=localStorage.getItem('${APPEARANCE_KEY}')}catch(e){}return v==='light'||v==='dark'?v:'system'}function a(){var v=p(),t=v==='system'?(mq.matches?'dark':'light'):v;d.setAttribute('data-theme',t);var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].removeAttribute('media');m[i].setAttribute('content',C[t])}}a();var f=function(){if(p()==='system')a()};if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f)}catch(e){}})();`
