import React, { useEffect, useRef } from 'react';

interface Dot {
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

const SPACING = 24;
const RADIUS = 1.1;
const ACTIVE_RADIUS = 1.5;
const INFLUENCE = 120;
const PUSH = 1.6;
const SPRING = 0.075;
const DAMPING = 0.8;
const MAX_DPR = 1.5;

/**
 * Canvas dot field: every dot is pushed away from the cursor individually and
 * springs back to its origin. The render loop only runs while the cursor is
 * active or dots are still settling, so idle cost is zero.
 */
export const AmbientDots: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    const interactive =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let color = '107, 143, 101';
    let frame: number | null = null;
    const pointer = { x: 0, y: 0, active: false };

    const readColor = () => {
      const value = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
      if (value) color = value;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      // Two batched paths: resting dots, and brighter/larger dots currently displaced by the cursor.
      const active: Dot[] = [];
      ctx.fillStyle = `rgba(${color}, 0.6)`;
      ctx.beginPath();
      for (const d of dots) {
        if (d.dx * d.dx + d.dy * d.dy > 2.25) {
          active.push(d);
          continue;
        }
        const x = d.ox + d.dx;
        const y = d.oy + d.dy;
        ctx.moveTo(x + RADIUS, y);
        ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
      }
      ctx.fill();

      if (active.length) {
        ctx.fillStyle = `rgba(${color}, 0.95)`;
        ctx.beginPath();
        for (const d of active) {
          const x = d.ox + d.dx;
          const y = d.oy + d.dy;
          ctx.moveTo(x + ACTIVE_RADIUS, y);
          ctx.arc(x, y, ACTIVE_RADIUS, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const build = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const offsetX = (width % SPACING) / 2;
      const offsetY = (height % SPACING) / 2;
      dots = [];
      for (let y = offsetY; y <= height; y += SPACING) {
        for (let x = offsetX; x <= width; x += SPACING) {
          dots.push({ ox: x, oy: y, dx: 0, dy: 0, vx: 0, vy: 0 });
        }
      }
      draw();
    };

    const step = () => {
      let moving = false;
      const r2 = INFLUENCE * INFLUENCE;

      for (const d of dots) {
        if (pointer.active) {
          const px = d.ox + d.dx - pointer.x;
          const py = d.oy + d.dy - pointer.y;
          const dist2 = px * px + py * py;
          if (dist2 < r2 && dist2 > 0.01) {
            const dist = Math.sqrt(dist2);
            const falloff = 1 - dist / INFLUENCE;
            const force = falloff * falloff * PUSH;
            d.vx += (px / dist) * force;
            d.vy += (py / dist) * force;
          }
        }

        d.vx = (d.vx - d.dx * SPRING) * DAMPING;
        d.vy = (d.vy - d.dy * SPRING) * DAMPING;
        d.dx += d.vx;
        d.dy += d.vy;

        if (Math.abs(d.dx) > 0.05 || Math.abs(d.dy) > 0.05 || Math.abs(d.vx) > 0.05 || Math.abs(d.vy) > 0.05) {
          moving = true;
        } else {
          d.dx = d.dy = d.vx = d.vy = 0;
        }
      }

      draw();
      frame = moving || pointer.active ? requestAnimationFrame(step) : null;
    };

    const start = () => {
      if (frame === null) frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      start();
    };

    const onLeave = () => {
      pointer.active = false;
      start();
    };

    readColor();
    build();

    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(host);
    const themeObserver = new MutationObserver(() => {
      readColor();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (interactive) {
      host.addEventListener('pointermove', onMove, { passive: true });
      host.addEventListener('pointerleave', onLeave, { passive: true });
    }

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-ambient-dots" aria-hidden="true" />;
};
