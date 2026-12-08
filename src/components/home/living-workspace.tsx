'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

const MEDIA = '/media/living-workspace';
const POSTER = { width: 1200, height: 1000 };
const POSTER_ALT = 'Clay illustration of an engineer typing code at a desk with a monitor, a desk lamp, stacked books and an open notebook, in a small workspace with plants, a rug and a coffee machine on the cabinet; in the animation the engineer stands up to make coffee and returns to the desk.';
/** Phones get the 720×600 encode (the stage is at most ~400 CSS px wide there); larger screens the 1200×1000 one. */
const SMALL_STAGE = '(max-width: 767px)';

function subscribeQuery(query: string, notify: () => void) {
  const list = window.matchMedia(query);
  list.addEventListener('change', notify);
  return () => list.removeEventListener('change', notify);
}
/** True while the user prefers reduced motion. The server snapshot assumes true, so nothing moves before hydration. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    notify => subscribeQuery('(prefers-reduced-motion: reduce)', notify),
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => true,
  );
}
function useDocumentVisible() {
  return useSyncExternalStore(
    notify => { document.addEventListener('visibilitychange', notify); return () => document.removeEventListener('visibilitychange', notify); },
    () => document.visibilityState === 'visible',
    () => true,
  );
}
/** Network Information API (Chromium only, not in the DOM typings); other browsers report nothing and keep autoplay. */
type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;
/** True when the user asked to save data or the connection is slow (3G or worse): no autoplay, the button still plays. */
function useSaveData() {
  return useSyncExternalStore(
    notify => { const c = connection(); c?.addEventListener('change', notify); return () => c?.removeEventListener('change', notify); },
    () => { const c = connection(); return Boolean(c?.saveData) || ['slow-2g', '2g', '3g'].includes(c?.effectiveType ?? ''); },
    () => true,
  );
}
const noSubscribe = () => () => {};
/** False in the server HTML and without JavaScript: the control is hidden then, since it could not do anything. */
function useHydrated() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

/** The user's explicit choice; `auto` follows the reduced-motion and data-saving preferences. */
type Intent = 'auto' | 'play' | 'pause';

export function LivingWorkspace() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const [intent, setIntent] = useState<Intent>('auto');
  const [inView, setInView] = useState(false);
  const [shown, setShown] = useState(false); // the video has presented a frame, so it may cover the poster
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSaveData();
  const tabVisible = useDocumentVisible();
  const hydrated = useHydrated();

  // What the control reports: whether the animation is on, regardless of whether it is currently on screen.
  const active = intent === 'pause' ? false : intent === 'play' ? true : !reducedMotion && !saveData;
  const wantPlay = active && inView && tabVisible && !failed;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  // The poster may have failed before hydration attached onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setPosterFailed(true);
  }, []);

  // The control disappears once the video cannot play (it would offer a Play that does nothing); focus on it moves to the figure.
  const fail = useCallback(() => {
    const figure = figureRef.current;
    if (figure && document.activeElement === buttonRef.current) { figure.tabIndex = -1; figure.focus(); }
    setFailed(true);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!wantPlay) { video.pause(); return; }
    video.play().catch(fail); // unsupported codec or blocked playback: the poster stays
  }, [wantPlay, fail]);

  // Reveal the video only after it has painted a frame; frame 0 equals the poster, so the swap does not flicker.
  const reveal = () => {
    const video = videoRef.current;
    if (!video) return;
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => setShown(true));
    else setShown(true);
  };

  return <figure className="workspace" ref={figureRef}>
    <div className="workspace-stage" data-poster-failed={posterFailed}>
      <picture>
        <source srcSet={`${MEDIA}-poster.webp`} type="image/webp" />
        <img ref={imgRef} src={`${MEDIA}-poster.jpg`} width={POSTER.width} height={POSTER.height} alt={POSTER_ALT} fetchPriority="high" decoding="async" onError={() => setPosterFailed(true)} />
      </picture>
      <video ref={videoRef} className="workspace-video" data-shown={shown && !failed} muted loop playsInline preload="none" poster={`${MEDIA}-poster.webp`} aria-hidden="true" tabIndex={-1}
        onPlaying={reveal} onError={fail}>
        <source src={`${MEDIA}-small.webm`} type="video/webm" media={SMALL_STAGE} />
        <source src={`${MEDIA}-small.mp4`} type="video/mp4" media={SMALL_STAGE} />
        <source src={`${MEDIA}.webm`} type="video/webm" />
        <source src={`${MEDIA}.mp4`} type="video/mp4" />
      </video>
    </div>
    <div className="workspace-meta">
      <figcaption>My little workspace. Code, think, coffee, repeat.</figcaption>
      <button ref={buttonRef} type="button" className="workspace-toggle" data-ready={hydrated && !failed} onClick={() => setIntent(active ? 'pause' : 'play')}>{active ? 'Pause animation' : 'Play animation'}</button>
    </div>
  </figure>;
}
