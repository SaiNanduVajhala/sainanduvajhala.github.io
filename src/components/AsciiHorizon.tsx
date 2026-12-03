import React, { useEffect, useRef, memo } from 'react';

const ROWS = 5;

function renderHorizonFrame(cols: number, t: number): string {
  const lines: string[] = [];

  // Precompute two parallax contour curves across columns
  const primaryY = new Float32Array(cols);
  const secondaryY = new Float32Array(cols);

  for (let x = 0; x < cols; x++) {
    const nx = x * 0.11;
    const h1 =
      2.1 +
      Math.sin(nx + t * 0.48) * 0.85 +
      Math.sin(x * 0.21 - t * 0.28) * 0.4 +
      Math.cos(x * 0.055 + t * 0.16) * 0.35;
    primaryY[x] = ROWS - 0.65 - h1;

    const h2 =
      2.65 +
      Math.sin(x * 0.085 - t * 0.32 + 1.4) * 0.75 +
      Math.cos(x * 0.17 + t * 0.22) * 0.35;
    secondaryY[x] = ROWS - 0.85 - h2;
  }

  for (let r = 0; r < ROWS; r++) {
    let rowStr = '';
    for (let x = 0; x < cols; x++) {
      const y1 = primaryY[x];
      const y2 = secondaryY[x];
      const r1 = Math.round(y1);
      const r2 = Math.round(y2);

      if (r === r1) {
        const yLeft = primaryY[Math.max(0, x - 1)];
        const yRight = primaryY[Math.min(cols - 1, x + 1)];
        const slope = yRight - yLeft;

        if (slope < -0.26) {
          rowStr += '/';
        } else if (slope > 0.26) {
          rowStr += '\\';
        } else {
          const frac = y1 - Math.floor(y1);
          rowStr += frac < 0.35 ? '~' : frac < 0.68 ? '-' : '_';
        }
      } else if (r === r2 && r < r1) {
        rowStr += (x + Math.floor(t * 1.5)) % 4 === 0 ? '.' : '-';
      } else if (r > r1) {
        // Subtle ground contour texture beneath the primary ridge
        const phase = (x * 7 + r * 13) % 19;
        if (phase === 0) {
          rowStr += '.';
        } else if (phase === 9 && r === r1 + 1) {
          rowStr += ':';
        } else {
          rowStr += ' ';
        }
      } else {
        // Sparse gently twinkling sky dots above both horizons
        const hash = ((x * 37 + r * 91) ^ 0x5a) % 53;
        if (hash === 0 || hash === 17 || hash === 31) {
          const pulse = Math.sin(t * 1.15 + x * 0.7 + r * 1.9);
          if (pulse > 0.82) {
            rowStr += hash === 0 ? '+' : '*';
          } else if (pulse > 0.15) {
            rowStr += '.';
          } else {
            rowStr += ' ';
          }
        } else {
          rowStr += ' ';
        }
      }
    }
    lines.push(rowStr);
  }

  return lines.join('\n');
}

export const AsciiHorizon: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const colsRef = useRef<number>(88);
  const isVisibleRef = useRef<boolean>(false);

  useEffect(() => {
    const container = containerRef.current;
    const pre = preRef.current;
    if (!container || !pre) return;

    const updateCols = () => {
      const width = container.clientWidth;
      // ~7.2px per char at 0.72rem JetBrains Mono; keep safely within container
      const nextCols = Math.max(34, Math.min(112, Math.floor((width - 16) / 7.4)));
      colsRef.current = nextCols;
    };

    updateCols();
    const resizeObserver = new ResizeObserver(() => {
      updateCols();
      if (!isVisibleRef.current) {
        pre.textContent = renderHorizonFrame(colsRef.current, 0);
      }
    });
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pre.textContent = renderHorizonFrame(colsRef.current, 0);

    if (prefersReducedMotion) {
      return () => resizeObserver.disconnect();
    }

    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!isVisibleRef.current) {
        rafId = 0;
        return;
      }
      // Subtle ~14fps update cadence for calm editorial motion & low CPU
      if (now - lastDraw >= 72) {
        lastDraw = now;
        const elapsedSec = (now - startTime) / 1000;
        pre.textContent = renderHorizonFrame(colsRef.current, elapsedSec);
      }
      rafId = requestAnimationFrame(tick);
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && rafId === 0) {
          lastDraw = 0;
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '120px 0px' }
    );
    intersectionObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="ascii-horizon-wrap"
      aria-hidden="true"
    >
      <pre ref={preRef} className="ascii-horizon-art" />
      <div className="ascii-horizon-signature">
        <span className="ascii-sig-glyph">//</span>
        <span>vsn.horizon()</span>
        <span className="ascii-sig-glyph">·</span>
        <span>crafted in code &amp; silicon</span>
      </div>
    </div>
  );
});

AsciiHorizon.displayName = 'AsciiHorizon';
