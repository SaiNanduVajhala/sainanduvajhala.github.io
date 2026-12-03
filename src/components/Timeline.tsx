import React, { memo } from 'react';
import { BriefcaseIcon, TrophyIcon, GraduationCapIcon, BulletIcon } from './Icons';

interface TimelineEntry {
  type: 'work' | 'hackathon' | 'education';
  badge: string;
  title: string;
  subtitle: string;
  date: string;
  tags: string[];
  details: string[];
}

const careerAndEducation: TimelineEntry[] = [
  {
    type: 'work',
    badge: 'WORK',
    title: 'Data Science Intern',
    subtitle: 'Xylofy AI (Remote)',
    date: 'June 2026 – July 2026',
    tags: ['+15% accuracy', '20.5% MAPE', 'Streamlit'],
    details: [
      'Engineered preprocessing pipelines and classification models (Scikit-learn/XGBoost) for employee attrition analysis, improving prediction accuracy by 15%.',
      'Built a demand forecasting system comparing SARIMA, Prophet, and XGBoost (20.5% MAPE) and deployed an interactive Streamlit dashboard to optimize inventory stocking strategies.'
    ]
  },
  {
    type: 'education',
    badge: 'EDUCATION',
    title: 'BTech in Artificial Intelligence & Machine Learning',
    subtitle: 'Sreyas Institute of Engineering and Technology (Hyderabad, Telangana)',
    date: 'Aug 2024 – May 2027 (Expected)',
    tags: ['Deep Learning', 'NLP & LLMs', 'CUDA', 'Graph DBs'],
    details: [
      'Focused coursework: Deep Learning, Natural Language Processing, LLMs, CUDA, System Optimization, and Graph Database structures.'
    ]
  },
  {
    type: 'education',
    badge: 'EDUCATION',
    title: 'Diploma in Electrical & Electronics Engineering',
    subtitle: 'Samskruti College of Engineering and Technology (Hyderabad, Telangana)',
    date: 'Aug 2021 – April 2024',
    tags: ['EEE Foundations', 'Computation'],
    details: [
      'Graduated with foundational engineering principles, electrical design, and computation.'
    ]
  }
];

const hackathonSprints: TimelineEntry[] = [
  {
    type: 'hackathon',
    badge: 'HACKATHON',
    title: 'Hangover Hackathon | WeMakeDevs & Cognee',
    subtitle: 'Creator of Oneiros',
    date: 'July 2026',
    tags: ['<1ms recall', '5-stage sleep OS'],
    details: [
      "Built Oneiros, a memory OS based on Erik Hoel's Overfitted Brain Hypothesis that creates an AI agent sleeping to consolidate raw experiences into abstraction-linked knowledge schemas."
    ]
  },
  {
    type: 'hackathon',
    badge: 'HACKATHON',
    title: 'Gemma 4 Good Hackathon | Google DeepMind',
    subtitle: 'Creator of LexiRead',
    date: 'April 2026 – May 2026',
    tags: ['Gemma 4', 'Accessibility AI'],
    details: [
      "Built LexiRead, an AI-powered dyslexia-friendly reading assistant using Google's Gemma 4 family models to support reading comprehension and cognitive ease."
    ]
  }
];

export const Timeline: React.FC = memo(() => {
  return (
    <div className="chronology-split">
      {/* Left Track: Experience & Education Spine */}
      <div className="chronology-track">
        <div className="chronology-track-head">
          <span className="chronology-track-index">01 /</span>
          <span className="chronology-track-label">Experience &amp; Education</span>
        </div>

        <div className="chronology-spine">
          {careerAndEducation.map(entry => (
            <article key={entry.title + entry.date} className="chronology-spine-item">
              <span className="chronology-spine-dot" aria-hidden="true" />
              <div className="chronology-meta">
                <span className="chronology-badge">
                  <span className="chronology-badge-icon" aria-hidden="true">
                    {entry.type === 'work' ? <BriefcaseIcon /> : <GraduationCapIcon />}
                  </span>
                  {entry.badge}
                </span>
                <span className="chronology-date">· {entry.date}</span>
              </div>

              <h3 className="chronology-title">{entry.title}</h3>
              <div className="chronology-subtitle">{entry.subtitle}</div>

              <ul className="chronology-bullets">
                {entry.details.map((detail, idx) => (
                  <li key={idx}>
                    <span className="chronology-bullet-icon" aria-hidden="true"><BulletIcon /></span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="chronology-tags">
                {entry.tags.map(tag => (
                  <span key={tag} className="chronology-tag">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Right Track: Hackathon Sprints Ledger */}
      <div className="chronology-track">
        <div className="chronology-track-head">
          <span className="chronology-track-index">02 /</span>
          <span className="chronology-track-label">Hackathon Sprints</span>
        </div>

        <div className="chronology-ledger">
          {hackathonSprints.map(entry => (
            <article key={entry.title + entry.date} className="chronology-ledger-row">
              <div className="chronology-meta">
                <span className="chronology-badge">
                  <span className="chronology-badge-icon" aria-hidden="true"><TrophyIcon /></span>
                  {entry.date}
                </span>
              </div>

              <h3 className="chronology-title">{entry.title}</h3>
              <div className="chronology-subtitle">{entry.subtitle}</div>

              {entry.details.map((detail, idx) => (
                <p key={idx} className="chronology-ledger-desc">{detail}</p>
              ))}

              <div className="chronology-tags">
                {entry.tags.map(tag => (
                  <span key={tag} className="chronology-tag is-accent">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
});

Timeline.displayName = 'Timeline';
export default Timeline;
