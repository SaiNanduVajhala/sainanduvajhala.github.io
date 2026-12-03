import React, { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Highlighter } from './Highlighter';
import {
  CpuIcon,
  AwardIcon,
  TargetIcon,
  ExternalArrowIcon,
  CheckIcon,
  TrophyIcon
} from './Icons';

interface TechCategory {
  id: string;
  label: string;
  items: string[];
}

const techCategories: TechCategory[] = [
  {
    id: 'ml_data',
    label: 'AI & ML',
    items: ['PyTorch', 'TensorFlow', 'Keras', 'scikit-learn', 'NumPy', 'Pandas', 'SciPy', 'Matplotlib', 'MLflow']
  },
  {
    id: 'languages',
    label: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'R', 'HTML5', 'CSS3', 'Markdown']
  },
  {
    id: 'databases',
    label: 'Databases',
    items: ['PostgreSQL', 'MongoDB', 'Redis', 'Supabase', 'MySQL', 'SQLite', 'Firebase']
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    items: ['AWS', 'Google Cloud', 'Docker', 'Kubernetes', 'Vercel', 'Netlify', 'Render']
  },
  {
    id: 'tools',
    label: 'Dev Tools',
    items: ['Git', 'GitHub', 'GitHub Actions', 'Postman', 'OpenAPI', 'Notion']
  }
];

const certifications = [
  {
    title: 'OCI AI Foundations Associate',
    issuer: 'Oracle University',
    status: '2025 · Verified'
  },
  {
    title: 'Data Analytics Virtual Experience',
    issuer: 'Deloitte (Forage)',
    status: 'Completed'
  }
];

const hackathons = [
  {
    org: 'WeMakeDevs · Hangover Hackathon',
    tag: 'cognitive-os',
    title: 'Oneiros — Cognitive Memory OS',
    description:
      'Biologically-inspired AI memory OS with a 5-stage sleep consolidation pipeline using Cognee Cloud.',
    links: [
      { label: 'View Repository', href: 'https://github.com/SaiNanduVajhala/oneiros', primary: true }
    ]
  },
  {
    org: 'Google DeepMind & Kaggle · Gemma 4 Good',
    tag: 'accessibility-ai',
    title: 'LexiRead — Dyslexia-Friendly Reader',
    description:
      'AI dyslexia reading assistant powered by Gemma, dynamically adapting text layouts & spacing for accessibility.',
    links: [
      { label: 'Repository', href: 'https://github.com/SaiNanduVajhala/lexiread', primary: true },
      { label: 'Live Demo', href: 'https://lexi-read-one.vercel.app/', primary: false }
    ]
  }
];

export const AboutDossier: React.FC = memo(() => {
  const [activeTab, setActiveTab] = useState<string>('ml_data');
  const currentCategory = techCategories.find(c => c.id === activeTab) ?? techCategories[0];

  return (
    <div className="about-dossier">
      {/* Left Column: Sticky Manifesto & Metadata */}
      <aside className="about-manifesto">
        <div className="about-manifesto-body">
          <span className="about-eyebrow">Specialization</span>
          <h3 className="about-headline">
            Architecting Cognitive Agents &amp; Neural Systems
          </h3>
          <p className="about-bio">
            B.Tech CSE (AI &amp; ML) builder focused on{' '}
            <Highlighter variant="underline" delay={0.2}>memory-enhanced agents</Highlighter>, low-latency audio assistants, and transformer architectures—grounded in competitive programming and active open-source work.
          </p>
        </div>

        <dl className="about-meta-ledger">
          <div className="about-meta-row">
            <dt>base</dt>
            <dd>Hyderabad, India</dd>
          </div>
          <div className="about-meta-row">
            <dt>education</dt>
            <dd>Sreyas Institute · 2024–2027</dd>
          </div>
          <div className="about-meta-row">
            <dt>status</dt>
            <dd className="is-accent">Open to AI/ML roles</dd>
          </div>
        </dl>

        <div className="about-profiles">
          <div className="about-sublabel">
            <span className="about-sublabel-icon"><TargetIcon /></span>
            <span>Problem Solving</span>
          </div>
          <div className="about-ledger-list">
            <a
              href="https://leetcode.com/u/5a1tama/"
              target="_blank"
              rel="noreferrer"
              className="about-ledger-row about-profile-link"
            >
              <span>
                LeetCode <span className="about-muted">/ 5a1tama</span>
              </span>
              <span className="about-arrow"><ExternalArrowIcon /></span>
            </a>
            <a
              href="https://www.hackerrank.com/profile/vajhalasainandu"
              target="_blank"
              rel="noreferrer"
              className="about-ledger-row about-profile-link"
            >
              <span>
                HackerRank <span className="about-muted">/ vajhalasainandu</span>
              </span>
              <span className="about-arrow"><ExternalArrowIcon /></span>
            </a>
          </div>
        </div>
      </aside>

      {/* Right Column: Open Hairline Ledger */}
      <div className="about-ledger">
        {/* 01 // Tech Stack */}
        <section className="about-ledger-section" aria-labelledby="about-stack-heading">
          <div className="about-section-head">
            <h4 id="about-stack-heading" className="about-section-title">
              <span className="about-section-index">01 /</span>
              <span className="about-section-icon"><CpuIcon /></span>
              <span>Tech Stack </span>
            </h4>
            <span className="about-section-count">{currentCategory.items.length} tools</span>
          </div>

          <div className="about-stack-tabs" role="tablist" aria-label="Tech stack categories">
            {techCategories.map(cat => {
              const isActive = cat.id === activeTab;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(cat.id)}
                  className={`about-stack-tab ${isActive ? 'is-active' : ''}`}
                >
                  <span>{cat.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="about-stack-underline"
                      className="about-stack-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentCategory.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="about-stack-matrix"
              role="tabpanel"
            >
              {currentCategory.items.map(name => (
                <div key={name} className="about-stack-cell">
                  <span className="about-stack-dot" />
                  <span className="about-stack-name">{name}</span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 02 // Certifications */}
        <section className="about-ledger-section" aria-labelledby="about-cert-heading">
          <div className="about-section-head">
            <h4 id="about-cert-heading" className="about-section-title">
              <span className="about-section-index">02 /</span>
              <span className="about-section-icon"><AwardIcon /></span>
              <span>Certifications</span>
            </h4>
          </div>

          <div className="about-ledger-list">
            {certifications.map(cert => (
              <div key={cert.title} className="about-ledger-row about-cert-row">
                <div className="about-cert-main">
                  <span className="about-cert-check"><CheckIcon /></span>
                  <div>
                    <div className="about-cert-title">{cert.title}</div>
                    <div className="about-cert-issuer">{cert.issuer}</div>
                  </div>
                </div>
                <span className="about-cert-status">{cert.status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 03 // Hackathons & Engineering Showcase */}
        <section className="about-ledger-section" aria-labelledby="about-hack-heading">
          <div className="about-section-head">
            <h4 id="about-hack-heading" className="about-section-title">
              <span className="about-section-index">03 /</span>
              <span className="about-section-icon"><TrophyIcon /></span>
              <span>Hackathons &amp; Engineering Showcase</span>
            </h4>
          </div>

          <div className="about-ledger-list">
            {hackathons.map(item => (
              <article key={item.title} className="about-ledger-row about-hack-row">
                <div className="about-hack-meta">
                  <span className="about-hack-org">{item.org}</span>
                  <span className="about-hack-tag">{item.tag}</span>
                </div>
                <h5 className="about-hack-title">{item.title}</h5>
                <p className="about-hack-desc">{item.description}</p>
                <div className="about-hack-links">
                  {item.links.map(link => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`about-hack-link ${link.primary ? 'is-primary' : ''}`}
                    >
                      <span>{link.label}</span>
                      <ExternalArrowIcon />
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
});

AboutDossier.displayName = 'AboutDossier';
