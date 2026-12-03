import React, { memo } from 'react';
import { motion } from 'framer-motion';

interface HighlighterProps {
  children: React.ReactNode;
  variant?: 'mark' | 'underline';
  delay?: number;
}

export const Highlighter: React.FC<HighlighterProps> = memo(({
  children,
  variant = 'mark',
  delay = 0.25
}) => {
  if (variant === 'underline') {
    return (
      <span className="editorial-hl editorial-hl-underline">
        <span>{children}</span>
        <motion.span
          aria-hidden="true"
          className="editorial-hl-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
        />
      </span>
    );
  }

  return (
    <span className="editorial-hl editorial-hl-mark">
      <motion.span
        aria-hidden="true"
        className="editorial-hl-fill"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      />
      <span className="editorial-hl-text">{children}</span>
    </span>
  );
});

Highlighter.displayName = 'Highlighter';
