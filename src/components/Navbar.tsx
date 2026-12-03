import React, { useState, useEffect, useCallback, memo } from 'react';
import { ThemeToggle } from './ThemeToggle';
import {
  GithubIcon,
  LinkedinIcon,
  KaggleIcon,
  MailIcon,
  MenuIcon,
  XIcon,
  UserIcon,
  LayersIcon,
  HistoryIcon,
  ArrowRightIcon
} from './Icons';

interface NavbarProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onOpenCommandMenu: () => void;
}

const menuItems = [
  {
    label: '.about()',
    desc: 'AI/ML specialization & credentials',
    href: '#about',
    icon: <UserIcon size={16} />
  },
  {
    label: '.systems()',
    desc: 'Deep learning models & custom agents',
    href: '#systems',
    icon: <LayersIcon size={16} />
  },
  {
    label: '.chronology()',
    desc: 'Timeline of milestones & education',
    href: '#chronology',
    icon: <HistoryIcon size={16} />
  },
  {
    label: '.contactme()',
    desc: 'Get in touch for collaborations',
    href: '#contact',
    icon: <MailIcon size={16} />
  }
];

export const Navbar: React.FC<NavbarProps> = memo(({ theme, toggleTheme, onOpenCommandMenu }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const header = document.querySelector('.navbar');
      if (header && !header.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleScrollTo = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const target = document.getElementById(targetId);

    setIsMenuOpen(false);

    if (target) {
      const yOffset = -90;
      const y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  return (
    <header className={`navbar ${isMenuOpen ? 'navbar-open' : ''}`}>
      <nav role="navigation" aria-label="Main Navigation" style={{ width: '100%' }}>
        <div className="navbar-bar">
          <div className="nav-content">
            <a href="#" className="logo" style={{ textTransform: 'lowercase' }}>
              sn.dev<span className="logo-dot" />
            </a>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={onOpenCommandMenu}
                className="nav-cmd-btn"
                aria-label="Open command menu (Ctrl+K or Cmd+K)"
                title="Command menu (⌘K / Ctrl+K)"
              >
                <span className="nav-cmd-label">cmd</span>
                <kbd className="nav-cmd-kbd">⌘K</kbd>
              </button>
              <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
              <button
                onClick={toggleMenu}
                className="nav-btn nav-hamburger-btn"
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMenuOpen}
                aria-controls="navbar-dropdown-menu"
                type="button"
              >
                {isMenuOpen ? <XIcon size={16} /> : <MenuIcon size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div id="navbar-dropdown-menu" className={`card-nav-dropdown-wrapper ${isMenuOpen ? 'is-open' : ''}`}>
          <div className="card-nav-dropdown-inner">
            <div className="card-nav-grid">
              {menuItems.map(item => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleScrollTo(e, item.href)}
                  className="card-nav-item"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '0.6rem' }}>
                    <div className="card-nav-icon-wrapper">
                      {item.icon}
                    </div>
                    <ArrowRightIcon size={14} className="card-nav-arrow" />
                  </div>
                  <div className="card-nav-item-title">{item.label}</div>
                  <div className="card-nav-item-desc">{item.desc}</div>
                </a>
              ))}
            </div>

            <div className="card-nav-footer" style={{ justifyContent: 'center' }}>
              <div style={{ display: 'flex', gap: '1.25rem' }}>
                <a href="https://github.com/SaiNanduVajhala" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)' }} aria-label="GitHub">
                  <GithubIcon size={15} />
                </a>
                <a href="https://linkedin.com/in/vajhala-sai-nandu" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)' }} aria-label="LinkedIn">
                  <LinkedinIcon size={15} />
                </a>
                <a href="https://kaggle.com/vajhalasainandu" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)' }} aria-label="Kaggle">
                  <KaggleIcon size={15} />
                </a>
                <a href="mailto:vajhalasainandu@gmail.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)' }} aria-label="Email">
                  <MailIcon size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
});

Navbar.displayName = 'Navbar';
