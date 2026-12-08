import React, { memo } from 'react';

interface FontToggleProps {
  fontMode: 'sans' | 'pixel';
  onSelectFont: (mode: 'sans' | 'pixel') => void;
}

export const FontToggle: React.FC<FontToggleProps> = memo(({ fontMode, onSelectFont }) => {
  return (
    <aside className="font-capsule" aria-label="Font switcher">
      <div className="font-capsule-inner" role="group" aria-label="Typography mode">
        <button
          type="button"
          onClick={(e) => {
            onSelectFont('sans');
            e.currentTarget.blur();
          }}
          className={`font-capsule-btn font-capsule-btn-sans ${fontMode === 'sans' ? 'is-active' : ''}`}
          aria-pressed={fontMode === 'sans'}
          aria-label="Editorial font (Outfit and JetBrains Mono)"
          title="Editorial font"
        >
          Aa
        </button>
        <button
          type="button"
          onClick={(e) => {
            onSelectFont('pixel');
            e.currentTarget.blur();
          }}
          className={`font-capsule-btn font-capsule-btn-pixel ${fontMode === 'pixel' ? 'is-active' : ''}`}
          aria-pressed={fontMode === 'pixel'}
          aria-label="Pixelated font (Jersey 10)"
          title="Pixelated font"
        >
          Px
        </button>
      </div>
    </aside>
  );
});

FontToggle.displayName = 'FontToggle';
export default FontToggle;
