import React, { memo } from 'react';

const DOMAINS = [
  'Cognitive Memory Loops',
  'Low-Latency Voice AI',
  'PyTorch & Transformers',
  'Graph RAG Architectures',
  'Cognee Cloud',
  'System Optimization',
  'Applied Machine Learning'
];

export const DomainMarquee: React.FC = memo(() => {
  return (
    <div className="domain-marquee-shell" aria-label="Core engineering domains">
      <div className="domain-marquee-mask">
        <div className="domain-marquee-track">
          {[0, 1].map(copyIdx => (
            <div key={copyIdx} className="domain-marquee-group" aria-hidden={copyIdx === 1}>
              {DOMAINS.map(item => (
                <span key={`${copyIdx}-${item}`} className="domain-marquee-item">
                  <span className="domain-marquee-glyph" aria-hidden="true">✦</span>
                  <span>{item}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

DomainMarquee.displayName = 'DomainMarquee';
