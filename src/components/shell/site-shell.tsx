import type { ReactNode } from 'react';
import { profile } from '@/content/profile';
import { sectionVisibility, type SectionVisibility } from '@/content/selectors';
import { SiteHeader, type Surface } from './site-header';
import '@/styles/editorial.css';

export function ContactSection() {
  return (
    <section id="contact" className="editorial-contact editorial-container" aria-labelledby="contact-heading">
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
    <footer className="site-footer editorial-container">
      <p>© 2026 Steven Jonathan Sihombing</p>
      <p>Built with Next.js · Set in Manrope, Instrument Sans &amp; IBM Plex Mono</p>
      <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
    </footer>
  );
}

export function SiteShell({ children, surface = 'home', visibility = sectionVisibility() }: { children: ReactNode; surface?: Surface; visibility?: SectionVisibility }) {
  return (
    <div className="editorial" id="top">
      <a className="editorial-skip" href="#main-content">Skip to content</a>
      <SiteHeader surface={surface} visibility={visibility} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <ContactSection />
      <SiteFooter />
    </div>
  );
}
