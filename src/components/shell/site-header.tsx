'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { profile } from '@/content/profile';
import type { SectionVisibility } from '@/content/selectors';
import { visibleSections } from './sections';

export type Surface = 'home' | 'projects' | 'about';

/** Notebook revision shown in the meta strip (year.month). */
export const SITE_REVISION = '2026.12';

type NavItem = ReturnType<typeof visibleSections>[number];

/** Moves keyboard focus to a section's heading without scrolling (the anchor jump does the scrolling). */
function focusSectionHeading(id: string) {
  const heading = document.querySelector<HTMLElement>(`#${id} h2`);
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/**
 * Cold load of /#id: the browser jumps before the web fonts swap in (font-display: swap), and the swap rewraps text above
 * the target (about 18px at 390px). Once fonts and the load event have settled, land on the target again unless the user
 * has already scrolled, then enable smooth scrolling for in-page links.
 */
function useSettledHashLanding() {
  useEffect(() => {
    let disposed = false;
    let userMoved = false;
    const onUserMove = () => { userMoved = true; };
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    inputs.forEach(type => window.addEventListener(type, onUserMove, { passive: true, once: true }));
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    Promise.all([document.fonts.ready, loaded]).then(() => {
      if (disposed) return;
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && !userMoved) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      document.documentElement.dataset.scrollReady = '';
    });
    return () => {
      disposed = true;
      inputs.forEach(type => window.removeEventListener(type, onUserMove));
    };
  }, []);
}

/**
 * Active home section: the last section crossing a band from the header's bottom edge to a third of the
 * remaining viewport. Once the footer is fully in view (page end), short trailing sections such as Now can
 * no longer reach that band, so among the sections still visible the one named by the URL hash (the item
 * just clicked) wins, else the last one.
 */
function useScrollSpy(enabled: boolean, visibility: SectionVisibility) {
  const [active, setActive] = useState<string | null>(null);
  const ids = visibleSections(visibility).map(({ id }) => id).join(); // a stable dependency: `visibility` is a new object each render
  useEffect(() => {
    if (!enabled) return;
    const sections = ids.split(',').map(id => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    const footer = document.querySelector('.site-footer');
    if (!sections.length) return;
    const reversed = [...sections].reverse();
    let observers: IntersectionObserver[] = [];
    let update = () => {};
    const onHashChange = () => update();
    const connect = () => {
      observers.forEach(observer => observer.disconnect());
      const offset = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0;
      const band = Math.max(1, (window.innerHeight - offset) / 3);
      const inBand = new Set<string>();
      let atEnd = false;
      update = () => {
        const visibleAtEnd = atEnd ? reversed.filter(section => { const box = section.getBoundingClientRect(); return box.top < window.innerHeight && box.bottom > offset; }) : [];
        const pick = visibleAtEnd.find(section => `#${section.id}` === window.location.hash) ?? visibleAtEnd[0] ?? reversed.find(section => inBand.has(section.id));
        setActive(pick?.id ?? null);
      };
      const bandObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id); else inBand.delete(entry.target.id);
        }
        update();
      }, { rootMargin: `-${offset}px 0px -${Math.max(0, window.innerHeight - offset - band)}px 0px` });
      sections.forEach(section => bandObserver.observe(section));
      observers = [bandObserver];
      if (footer) {
        const endObserver = new IntersectionObserver(([entry]) => { atEnd = entry.isIntersecting; update(); }, { threshold: 1 });
        endObserver.observe(footer);
        observers.push(endObserver);
      }
    };
    connect();
    window.addEventListener('resize', connect);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('resize', connect);
      window.removeEventListener('hashchange', onHashChange);
      observers.forEach(observer => observer.disconnect());
    };
  }, [enabled, ids]);
  return active;
}

export function SiteHeader({ surface = 'home', visibility }: { surface?: Surface; visibility: SectionVisibility }) {
  const pathname = usePathname();
  const items = visibleSections(visibility);
  const active = useScrollSpy(surface === 'home', visibility);
  useSettledHashLanding();
  const [menuOpen, setMenuOpen] = useState(false);
  const pendingFocus = useRef<string | null>(null);
  const current = (item: NavItem) =>
    surface === 'home' ? (active === item.id ? 'true' : undefined) : (item.page === surface ? 'page' : undefined);
  // The open page's own item links to its page; every other item links to its home section.
  const href = (item: NavItem) => (item.page !== undefined && item.page === surface ? `/${item.page}` : `/#${item.id}`);
  const flag = (item: NavItem) => (visibility[item.id].flag ? <sup className="site-nav-flag">{visibility[item.id].flag}</sup> : null);
  const go = (item: NavItem) => {
    if (surface !== 'home') return;
    pendingFocus.current = item.id;
    if (!menuOpen) { setTimeout(() => focusSectionHeading(item.id), 0); pendingFocus.current = null; }
  };
  const close = () => setMenuOpen(false);
  const wordmark = (onClick?: () => void) => <a className="editorial-wordmark" href={surface === 'home' ? '#top' : '/'} onClick={onClick}>steven.</a>;
  const resume = <a className="site-nav-resume" href={profile.resume} target="_blank" rel="noopener noreferrer">résumé <span aria-hidden="true">↗</span></a>;

  return (
    <header className="site-header">
      <div className="site-meta">
        <div className="editorial-container site-meta-inner">
          <span>Engineering notebook<span className="site-meta-volume"> / Vol. 01</span></span>
          <span className="site-meta-path">{pathname}</span>
          <span>Rev. {SITE_REVISION}</span>
        </div>
      </div>
      <div className="site-bar">
        <div className="editorial-container site-bar-inner editorial-header-inner">
          {wordmark()}
          <nav className="site-nav" aria-label="Main navigation">
            <ul className="site-nav-list">
              {items.map(item => (
                <li key={item.id}>
                  <a href={href(item)} aria-current={current(item)} onClick={() => go(item)}>
                    <span className="site-nav-number" aria-hidden="true">{item.number}</span> {item.id}
                    {flag(item)}
                  </a>
                </li>
              ))}
              <li>{resume}</li>
            </ul>
            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <Dialog.Trigger className="site-menu-toggle">menu <span aria-hidden="true">≡</span></Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="site-menu-overlay" />
                <Dialog.Content className="site-menu" aria-describedby={undefined} onCloseAutoFocus={event => {
                  // After picking a section, focus its heading instead of returning to the menu button.
                  const id = pendingFocus.current;
                  pendingFocus.current = null;
                  if (id) { event.preventDefault(); focusSectionHeading(id); }
                }}>
                  <Dialog.Title className="site-visually-hidden">Menu</Dialog.Title>
                  <div className="site-bar">
                    <div className="editorial-container site-bar-inner">
                      {wordmark(close)}
                      <Dialog.Close className="site-menu-toggle">close <span aria-hidden="true">✕</span></Dialog.Close>
                    </div>
                  </div>
                  <ul className="site-menu-list">
                    {items.map(item => (
                      <li key={item.id}>
                        <a href={href(item)} aria-current={current(item)} onClick={() => { go(item); close(); }}>
                          <span className="site-nav-number" aria-hidden="true">{item.number}</span>
                          <span className="site-menu-label">{item.id}{flag(item)}</span>
                          <span className="site-menu-arrow" aria-hidden="true">↓</span>
                        </a>
                      </li>
                    ))}
                    <li className="site-menu-resume">{resume}</li>
                  </ul>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </nav>
        </div>
      </div>
    </header>
  );
}
