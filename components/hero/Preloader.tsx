/**
 * Preloader: one vertical hairline draws up from the bottom edge, the mark builds
 * at its top, then the screen opens like a shutter from that line. 1.6 s total.
 *
 * Pure CSS (runs before hydration, so it never delays the hero). It only plays
 * when the inline script in the layout has set html.intro-play: first visit,
 * JavaScript on, no reduced-motion preference. Otherwise it is never shown.
 */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader-panel preloader-panel--start" />
      <div className="preloader-panel preloader-panel--end" />
      <div className="preloader-line" />
      <svg className="preloader-mark" viewBox="0 0 48 64" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square">
        <circle cx="24" cy="42" r="16" pathLength={1} />
        <path d="M4 42h6M38 42h6M24 58v4" pathLength={1} />
        <path d="M24 30 L27 42 L24 54 L21 42 Z" pathLength={1} />
        <path d="M24 30V6" pathLength={1} />
        <rect x="21.5" y="1.5" width="5" height="5" fill="currentColor" stroke="none" className="preloader-point" />
      </svg>
    </div>
  );
}

/**
 * Runs in <head> before first paint. Decides whether the intro plays and sets
 * the delay the hero reveal waits for (--intro).
 */
export const introScript = `(function(){var d=document.documentElement;try{var seen=localStorage.getItem('lvp-intro');var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(seen||rm){d.classList.add('intro-skip')}else{localStorage.setItem('lvp-intro','1');d.classList.add('intro-play');setTimeout(function(){d.classList.remove('intro-play');d.classList.add('intro-done')},1700)}}catch(e){d.classList.add('intro-skip')}})();`;
