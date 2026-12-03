import React, { useEffect, useRef, useState, memo } from 'react';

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
  const shellRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsPaused(!entry.isIntersecting),
      { rootMargin: '80px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={shellRef}
      className={`domain-marquee-shell ${isPaused ? 'is-paused' : ''}`}
      aria-label="Core engineering domains"
    >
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
