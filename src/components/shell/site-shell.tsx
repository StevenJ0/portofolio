import type { ReactNode } from 'react';
import Link from 'next/link';
import { profile } from '@/content/profile';
import '@/styles/editorial.css';

type Surface = 'home' | 'projects' | 'about';

export function SiteHeader({ surface = 'home' }: { surface?: Surface }) {
  const navigation = [
    { label: surface === 'home' ? 'Work' : 'Projects', href: surface === 'home' ? '/#projects' : '/projects', current: surface === 'projects' },
    { label: 'Experience', href: '/#experience' },
    { label: 'About', href: surface === 'home' ? '/#about' : '/about', current: surface === 'about' },
    { label: 'Now', href: '/#now' },
    { label: 'Résumé', href: profile.resume, resume: true },
  ];

  return (
    <header className="editorial-header">
      <div className="editorial-container editorial-header-inner">
        <div className="editorial-identity">
          <Link className="editorial-wordmark" href="/">steven.</Link>
          <span className="editorial-location">Semarang, ID</span>
        </div>
        <nav className="editorial-nav" aria-label="Main navigation">
          {navigation.map(item => (
            <a key={item.label} href={item.href} className={item.resume ? 'editorial-nav-resume' : undefined} aria-current={item.current ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function ContactSection() {
  return (
    <section className="editorial-contact editorial-container" aria-labelledby="contact-heading">
      <div className="editorial-contact-grid">
        <div className="editorial-contact-copy">
          <h2 id="contact-heading">Let’s talk.</h2>
          <p>For software engineering opportunities or a project you’d like to discuss.</p>
          <a className="editorial-email" href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <div className="editorial-contact-links">
          <div className="editorial-actions">
            <a className="editorial-action editorial-action-primary" href={`mailto:${profile.email}`}>Email me</a>
            <a className="editorial-action editorial-action-secondary" href={profile.resume}>View résumé</a>
          </div>
          <div className="editorial-socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="editorial-footer editorial-container">
      <p>© 2026 Steven Jonathan Sihombing</p>
      <p>Software Engineer · Semarang, Indonesia</p>
      <a href="#top">Back to top</a>
    </footer>
  );
}

export function SiteShell({ children, surface = 'home' }: { children: ReactNode; surface?: Surface }) {
  return (
    <div className="editorial" id="top">
      <a className="editorial-skip" href="#main-content">Skip to content</a>
      <SiteHeader surface={surface} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <ContactSection />
      <SiteFooter />
    </div>
  );
}
