import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './lib/ThemeContext.jsx'
import { startAnalytics } from './lib/analytics.js'
import { installChunkReload } from './lib/chunkReload.js'
import { registerOffline } from './lib/offline.js'
import { startBalancingBoxes } from './lib/balanceBoxes.js'
import { installRouting } from './lib/route.js'
import { start as startDisplay } from './lib/display.js'
import { installDetailsMotion } from './lib/detailsMotion.js'
import { pagePictures } from './lib/pagePictures.js'
import { coverOpening } from './lib/pageGhost.js'
import { installScrollAnchor } from './lib/scrollAnchor.js'
import { restOffscreen } from './lib/restOffscreen.js'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LOADERS } from './pageLoaders'
import { hideBrokenImages } from './lib/brokenImages'
import { preloadPage } from './lib/lazyPage'
import { currentRoute } from './lib/route'

// The footer waits until the first page has settled (see AfterSettle in App.jsx); if that never happens it comes back anyway.
document.documentElement.dataset.settling = '1'
setTimeout(() => { delete document.documentElement.dataset.settling }, 10000)

hideBrokenImages()
installRouting()
startDisplay()
startAnalytics()
installChunkReload()
registerOffline()
restOffscreen()

const root = createRoot(document.getElementById('root'))
const draw = () => root.render(
  <StrictMode>
    <ErrorBoundary site>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)

// A page that was sent with its opening text (scripts/prerender.mjs) keeps that text up until the page's own code has arrived, then cross-fades to the page, so a
// loading picture never comes and goes between the two. Anything else is drawn at once.
const opening = document.querySelector('#root > .pre')
if (!opening || opening.style.display === 'none') draw()
else {
  const loader = LOADERS[currentRoute().split('/')[0]]
  const late = new Promise((done) => setTimeout(done, 6000))
  Promise.race([loader ? preloadPage(loader) : null, late]).then(() => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const html = document.documentElement
    // The page takes over a frame already drawn in its colours, so it does not also fade itself in from nothing (chrome.css).
    html.dataset.fromPre = '1'
    if (calm || document.hidden) { draw(); return }
    if (!pagePictures()) {
      // the frame is held over the page as it draws, then faded away (lib/pageGhost.js)
      const cover = coverOpening(opening)
      flushSync(draw)
      requestAnimationFrame(() => requestAnimationFrame(() => cover.fade()))
      return
    }
    html.dataset.opening = '1'
    const change = document.startViewTransition(() => flushSync(draw))
    // a tab put in the background mid-way skips the fade (the page is still drawn); that is not an error
    change.ready.catch(() => {})
    change.finished.finally(() => { delete html.dataset.opening })
  })
}

// Every fold-out opens and closes with a short height movement (lib/detailsMotion.js).
installDetailsMotion()

// Safari does not keep the words under the reader's eyes still when content above them changes height; this does it for the browsers that do not (lib/scrollAnchor.js).
installScrollAnchor()

// Rows of boxes are tidied after they are drawn (see lib/balanceBoxes.js).
startBalancingBoxes()

// Printing or saving as PDF: open every fold-out first, so the page prints in full.
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('details').forEach((d) => { d.open = true })
})
