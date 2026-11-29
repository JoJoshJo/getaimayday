/*
 * Session 17: apply the saved light/dark choice before the first paint, on every page
 * (app and /welcome). A plain external script loaded first in <head> (the CSP allows
 * 'self' scripts and forbids inline ones). Same key and values as src/ui/theme.ts.
 * No saved choice ("Match device") = no data-theme, so the tokens follow
 * prefers-color-scheme (src/ui/applyTokens.ts).
 */
;(function () {
  try {
    var t = localStorage.getItem('aimayday.theme')
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t)
  } catch {
    // storage blocked: follow the device
  }
})()
