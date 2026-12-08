import React, { memo } from 'react';
import { ExternalArrowIcon } from './Icons';

interface CommunityItem {
  category: string;
  title: string;
  issuer: string;
  date: string;
}

const GOOGLE_DEV_PROFILE_URL = 'https://g.dev/nanduv';

const communityItems: CommunityItem[] = [
  {
    category: 'CLOUD & AI · MEMBER',
    title: 'Google Cloud & NVIDIA community member',
    issuer: 'Google Developer Program',
    date: 'Nov 29, 2026'
  },
  {
    category: 'AI AGENTS · BADGE',
    title: 'Gemini Agent Ready',
    issuer: 'Google Developer Program',
    date: 'May 12, 2026'
  },
  {
    category: 'DEVELOPER NETWORK',
    title: 'Google Developer Groups',
    issuer: 'GDG Community',
    date: 'Member'
  }
];

export const Communities: React.FC = memo(() => {
  return (
    <div className="communities-wrap">
      {/* Featured Google Developer Profile Banner */}
      <a
        href={GOOGLE_DEV_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="communities-google-row"
        aria-label="Open Sai Nandu Vajhala Google Developer Profile"
      >
        <div className="communities-google-left">
          <div className="communities-google-mark" aria-hidden="true">
            &lt;/&gt;
          </div>
          <div className="communities-google-copy">
            <div className="communities-google-eyebrow">GOOGLE DEVELOPER PROGRAM · PUBLIC PROFILE</div>
            <div className="communities-google-title">Google Developer Profile</div>
            <div className="communities-google-id">{GOOGLE_DEV_PROFILE_URL}</div>
          </div>
        </div>

        <span className="communities-google-cta">
          <span>View Profile</span>
          <ExternalArrowIcon />
        </span>
      </a>

      {/* Communities & Badges Matrix */}
      <div className="communities-grid">
        {communityItems.map(item => (
          <article key={item.title} className="communities-cell">
            <div className="communities-cell-top">
              <span className="communities-cell-cat">{item.category}</span>
            </div>

            <h3 className="communities-cell-title">{item.title}</h3>
            <div className="communities-cell-issuer">{item.issuer}</div>

            <div className="communities-cell-foot">
              <span className="communities-cell-date">{item.date}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
});

Communities.displayName = 'Communities';
export default Communities;
