import React, { useState, useEffect, useCallback, useRef, useMemo, Suspense } from 'react';
import { Navbar } from './components/Navbar';
// import { FontToggle } from './components/FontToggle';
import { ClickSpark } from './components/ClickSpark';
import { Hero } from './components/Hero';
import { DomainMarquee } from './components/DomainMarquee';
import { AboutDossier } from './components/AboutDossier';
import { SystemsShowcase } from './components/SystemsShowcase';
import { Timeline } from './components/Timeline';
import { Communities } from './components/Communities';
import { AsciiHorizon } from './components/AsciiHorizon';
import { CommandMenu, type CommandAction } from './components/CommandMenu';
import { Magnetic } from './components/Magnetic';
import { MailIcon, CopyIcon } from './components/Icons';

// Code-split & Lazy-loaded Resume Viewer Overlay Component
const ResumeViewer = React.lazy(() => import('./components/ResumeViewer'));

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [fontMode, setFontMode] = useState<'sans' | 'pixel'>(() => {
    const saved = localStorage.getItem('fontMode');
    if (saved === 'pixel' || saved === 'sans') return saved;
    return 'sans';
  });

  const [copied, setCopied] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const scrollPosRef = useRef<number>(0);

  const handleOpenResume = useCallback(() => {
    scrollPosRef.current = window.scrollY;
    document.body.style.overflow = 'hidden';
    setIsResumeOpen(true);
  }, []);

  const handleCloseResume = useCallback(() => {
    setIsResumeOpen(false);
    document.body.style.overflow = '';
    window.scrollTo({ top: scrollPosRef.current });
  }, []);

  const handleContactClick = useCallback(() => {
    navigator.clipboard.writeText('vajhalasainandu@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', theme === 'dark' ? '#111110' : '#f8f3e8');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-font', fontMode);
    localStorage.setItem('fontMode', fontMode);
  }, [fontMode]);

  const toggleFontMode = useCallback(() => {
    setFontMode(prev => (prev === 'pixel' ? 'sans' : 'pixel'));
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (target) {
      const y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const commandActions = useMemo<CommandAction[]>(() => [
    { id: 'nav-about', group: 'Navigate', label: 'go.to(.about())', hint: '#about', run: () => scrollToSection('about') },
    { id: 'nav-systems', group: 'Navigate', label: 'go.to(.systems())', hint: '#systems', run: () => scrollToSection('systems') },
    { id: 'nav-chronology', group: 'Navigate', label: 'go.to(.chronology())', hint: '#chronology', run: () => scrollToSection('chronology') },
    { id: 'nav-communities', group: 'Navigate', label: 'go.to(.communities())', hint: '#communities', run: () => scrollToSection('communities') },
    { id: 'nav-contact', group: 'Navigate', label: 'go.to(.contactme())', hint: '#contact', run: () => scrollToSection('contact') },
    { id: 'act-resume', group: 'Actions', label: 'open.resume()', hint: 'PDF viewer', run: handleOpenResume },
    { id: 'act-email', group: 'Actions', label: 'copy.email()', hint: 'vajhalasainandu@gmail.com', run: handleContactClick },
    { id: 'act-theme', group: 'Actions', label: `theme.set(${theme === 'dark' ? 'light' : 'dark'})`, hint: 'toggle mode', run: toggleTheme },
    { id: 'act-font', group: 'Actions', label: `font.set(${fontMode === 'pixel' ? 'editorial' : 'pixel'})`, hint: 'toggle pixel font', run: toggleFontMode },
    { id: 'lnk-github', group: 'Links', label: 'open.github()', hint: 'SaiNanduVajhala', run: () => window.open('https://github.com/SaiNanduVajhala', '_blank', 'noopener,noreferrer') },
    { id: 'lnk-linkedin', group: 'Links', label: 'open.linkedin()', hint: 'vajhala-sai-nandu', run: () => window.open('https://linkedin.com/in/vajhala-sai-nandu', '_blank', 'noopener,noreferrer') },
    { id: 'lnk-kaggle', group: 'Links', label: 'open.kaggle()', hint: 'vajhalasainandu', run: () => window.open('https://kaggle.com/vajhalasainandu', '_blank', 'noopener,noreferrer') },
    { id: 'lnk-gdev', group: 'Links', label: 'open.google.dev()', hint: 'Developer Profile', run: () => window.open('https://g.dev/nanduv', '_blank', 'noopener,noreferrer') }
  ], [scrollToSection, handleOpenResume, handleContactClick, toggleTheme, theme, toggleFontMode, fontMode]);

  return (
    <div className="app-container">
      {/* Dynamic Click Spark emitter */}
      <ClickSpark sparkColor={theme === 'dark' ? '#a3b59e' : '#788a73'} sparkSize={10} sparkCount={10} sparkSpeed={3} />

      {/* Floating Capsule Header */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenCommandMenu={() => setIsCommandOpen(true)}
      />

      {/* Left-Side Floating Font Switcher Capsule
      <FontToggle fontMode={fontMode} onSelectFont={setFontMode} />
      */}

      {/* Hero Component */}
      <Hero onOpenResume={handleOpenResume} />

      {/* Edge-Faded Domain Marquee */}
      <DomainMarquee />

      {/* Main Content Layout */}
      <main id="main-content" className="max-width-wrapper" style={{ position: 'relative', zIndex: 10 }}>
        {/* Editorial Split Dossier (About) */}
        <section id="about" style={{ padding: '2.5rem 0 3rem', marginTop: '1.5rem' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.4rem' }}>
            .about()
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', marginBottom: '1.75rem' }}>
            Engineering profile, technical stack, verified credentials, and hackathon builds.
          </p>
          <AboutDossier />
        </section>

        {/* Systems & Architecture (Blueprint Rows + Hover Telemetry) */}
        <section id="systems" style={{ padding: '2.5rem 0 2rem' }}>
          <SystemsShowcase />
        </section>

        {/* Chronology & Milestones (Timeline) */}
        <section id="chronology" style={{ padding: '3.5rem 0 3rem' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.4rem' }}>
            .chronology()
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', marginBottom: '1.75rem' }}>
            Career, education track, and hackathon sprints.
          </p>
          <Timeline />
        </section>

        {/* Communities & Google Developer Profile */}
        <section id="communities" style={{ padding: '2.5rem 0 3rem' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.4rem' }}>
            .communities()
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', marginBottom: '1.75rem' }}>
            Google Developer profile, community memberships, and verified badges.
          </p>
          <Communities />
        </section>

        {/* Contact Section */}
        <section id="contact" style={{ padding: '4rem 0 4rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.6rem' }}>
            .contactme()
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', maxWidth: '500px', margin: '0 auto 1.25rem' }}>
            Open for AI/ML engineering roles, research collaborations, and cognitive system consulting.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <Magnetic>
              <button
                onClick={handleContactClick}
                type="button"
                aria-label="Copy email address to clipboard"
                title="Click to copy email address"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  background: 'var(--card-bg)',
                  padding: '0.65rem 1.4rem',
                  borderRadius: '9999px',
                  border: '1px solid var(--card-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{copied ? 'copied.to.clipboard()' : 'vajhalasainandu@gmail.com'}</span>
                <CopyIcon size={14} />
              </button>
            </Magnetic>

            <Magnetic>
              <a
                href="mailto:vajhalasainandu@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{
                  padding: '0.65rem 1.6rem',
                  borderRadius: '9999px',
                  fontSize: '0.85rem',
                  fontFamily: 'var(--font-mono)',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
              >
                <MailIcon size={14} />
                send.email()
              </a>
            </Magnetic>
          </div>
        </section>
      </main>

      {/* Subtle ASCII Horizon & Signature above footer */}
      <AsciiHorizon />

      {/* Semantic Accessible Site Footer */}
      <footer className="site-footer" role="contentinfo">
        <div className="max-width-wrapper footer-inner">
          <div className="footer-copyright">
            &copy; {new Date().getFullYear()} Sai Nandu Vajhala
          </div>

          <nav className="footer-nav" aria-label="Footer links">
            <ul className="footer-list">
              <li><a href="https://github.com/SaiNanduVajhala" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">GitHub</a></li>
              <li><a href="https://linkedin.com/in/vajhala-sai-nandu" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">LinkedIn</a></li>
              <li><a href="https://kaggle.com/vajhalasainandu" target="_blank" rel="noopener noreferrer" aria-label="Kaggle profile">Kaggle</a></li>
              <li><a href="mailto:vajhalasainandu@gmail.com" aria-label="Send email">Email</a></li>
            </ul>
          </nav>
        </div>
      </footer>

      {/* Lazy Loaded Fullscreen Resume Viewer Overlay */}
      {isResumeOpen && (
        <Suspense fallback={null}>
          <ResumeViewer onClose={handleCloseResume} />
        </Suspense>
      )}

      {/* Global Command Menu (⌘K / Ctrl+K) */}
      <CommandMenu
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        actions={commandActions}
      />
    </div>
  );
}

export default App;
