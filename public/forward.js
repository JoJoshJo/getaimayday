// Session 22: the welcome page is now at / and the app at /app/. Links from before
// (/#/lab, /#/demo-setup, /#/incident/<id>, …) keep their hash and open the app.
// On load, and on a hash change while the welcome page is open (same-page navigation does
// not reload). The page's own anchors (#how, #privacy, …) never start with "#/".
// External file: the Content-Security-Policy forbids inline scripts. Precached, so it works offline.
function aimaydayForward() {
  if (location.hash.indexOf('#/') === 0) location.replace('/app/' + location.hash)
}
aimaydayForward()
addEventListener('hashchange', aimaydayForward)
