import React, { useState, useEffect, useRef, memo } from 'react';
import { motion } from 'framer-motion';
import { BlurText } from './BlurText';
import { AmbientDots } from './AmbientDots';
import { Magnetic } from './Magnetic';
import { Highlighter } from './Highlighter';

// ── Shooting Stars (canvas-rendered, zero React re-renders per frame) ──
interface ShootingStarData {
  x: number;
  y: number;
  rad: number;
  speed: number;
  distance: number;
}

const ShootingStars: React.FC<{
  minSpeed?: number; maxSpeed?: number; minDelay?: number; maxDelay?: number;
  starColor?: string; trailColor?: string; starWidth?: number; starHeight?: number;
}> = memo(({
  minSpeed = 12,
  maxSpeed = 28,
  minDelay = 1200,
  maxDelay = 2800,
  starColor = '#a3b59e',
  trailColor = '#4a6741',
  starWidth = 10,
  starHeight = 1
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let stars: ShootingStarData[] = [];
    let rafId: number | null = null;
    let spawnTimer: ReturnType<typeof setTimeout> | null = null;
    let isVisible = true;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnStar = () => {
      if (!isVisible || width === 0 || height === 0) return;
      const side = Math.floor(Math.random() * 4);
      const xOffset = Math.random() * width;
      const yOffset = Math.random() * height;
      let x = xOffset;
      let y = 0;
      let angle = 45;
      if (side === 1) {
        x = width;
        y = yOffset;
        angle = 135;
      } else if (side === 2) {
        x = xOffset;
        y = height;
        angle = 225;
      } else if (side === 3) {
        x = 0;
        y = yOffset;
        angle = 315;
      }
      const star: ShootingStarData = {
        x,
        y,
        rad: (angle * Math.PI) / 180,
        speed: minSpeed + Math.random() * (maxSpeed - minSpeed),
        distance: 0
      };
      stars = [...stars.slice(-2), star];
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      spawnTimer = setTimeout(() => {
        spawnStar();
        schedule();
      }, minDelay + Math.random() * (maxDelay - minDelay));
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      if (!isVisible) {
        stars = [];
        rafId = null;
        return;
      }

      const maxDist = Math.max(width, height);
      const nextStars: ShootingStarData[] = [];

      for (const s of stars) {
        const step = s.speed * 0.5;
        const nx = s.x + Math.cos(s.rad) * step;
        const ny = s.y + Math.sin(s.rad) * step;
        const nd = s.distance + step;
        if (nd <= maxDist) {
          s.x = nx;
          s.y = ny;
          s.distance = nd;
          nextStars.push(s);

          const tailX = nx - Math.cos(s.rad) * starWidth;
          const tailY = ny - Math.sin(s.rad) * starWidth;
          const grad = ctx.createLinearGradient(tailX, tailY, nx, ny);
          grad.addColorStop(0, trailColor);
          grad.addColorStop(1, starColor);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = starHeight;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        }
      }

      stars = nextStars;
      rafId = stars.length > 0 ? requestAnimationFrame(tick) : null;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (!isVisible) {
        stars = [];
        ctx.clearRect(0, 0, width, height);
      }
    });
    io.observe(canvas);

    spawnStar();
    schedule();

    return () => {
      ro.disconnect();
      io.disconnect();
      if (spawnTimer) clearTimeout(spawnTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [minSpeed, maxSpeed, minDelay, maxDelay, starColor, trailColor, starWidth, starHeight]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}
    />
  );
});

ShootingStars.displayName = 'ShootingStars';

export const Hero: React.FC<{ onOpenResume?: () => void }> = memo(({ onOpenResume }) => {
  const glowRef = useRef<HTMLDivElement>(null);
  const glowFrameRef = useRef<number | null>(null);
  const latestGlowPos = useRef({ x: 0, y: 0 });
  const [isDark, setIsDark] = useState(false);
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || !window.matchMedia('(hover: hover)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    return () => {
      if (glowFrameRef.current !== null) cancelAnimationFrame(glowFrameRef.current);
    };
  }, []);

  const handleHeroMouseEnter = () => {
    if (!isMobile && glowRef.current) {
      glowRef.current.style.opacity = '0.65';
    }
  };

  const handleHeroMouseLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMobile || !glowRef.current) return;
    latestGlowPos.current.x = e.clientX - 250;
    latestGlowPos.current.y = e.clientY - 250;
    if (glowFrameRef.current === null) {
      glowFrameRef.current = requestAnimationFrame(() => {
        glowFrameRef.current = null;
        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${latestGlowPos.current.x}px, ${latestGlowPos.current.y}px, 0)`;
        }
      });
    }
  };

  const handleDirectScroll = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) {
      const yOffset = -90;
      const y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      onMouseEnter={handleHeroMouseEnter}
      onMouseLeave={handleHeroMouseLeave}
      onMouseMove={handleHeroMouseMove}
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        textAlign: 'center',
        padding: '6.5rem 1rem 3rem',
        boxSizing: 'border-box'
      }}
    >
      <AmbientDots />

      {/* Subtle ambient glow following the mouse — pure GPU transform, zero React re-renders */}
      {!isMobile && (
        <div
          ref={glowRef}
          style={{
            position: 'fixed',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, var(--glow-color) 0%, transparent 70%)',
            top: 0,
            left: 0,
            transform: 'translate3d(-999px, -999px, 0)',
            willChange: 'transform, opacity',
            pointerEvents: 'none',
            zIndex: 0,
            opacity: 0,
            transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        />
      )}

      {/* Shooting stars — dark mode and desktop only */}
      {isDark && !isMobile && (
        <ShootingStars
          minSpeed={12}
          maxSpeed={28}
          minDelay={1200}
          maxDelay={2800}
          starColor="#a3b59e"
          trailColor="#4a6741"
        />
      )}

      {/* Desktop Floating activation function badges (GPU CSS keyframes) */}
      <div className="desktop-only-badges">
        <div
          style={{
            position: 'absolute',
            top: '25%',
            left: 'calc(50% - 440px)',
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: '8px',
            padding: '0.35rem 0.6rem',
            fontSize: '0.65rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent)',
            opacity: 0.8,
            pointerEvents: 'none'
          }}
          className="hero-floating-badge hero-badge-float-1"
        >
          ReLU(x) = max(0, x)
        </div>

        <div
          style={{
            position: 'absolute',
            top: '32%',
            right: 'calc(50% - 440px)',
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: '8px',
            padding: '0.35rem 0.6rem',
            fontSize: '0.65rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent)',
            opacity: 0.8,
            pointerEvents: 'none'
          }}
          className="hero-floating-badge hero-badge-float-2"
        >
          Softmax(zᵢ) = eᶻⁱ / Σeᶻʲ
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '30%',
            left: 'calc(50% - 440px)',
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: '8px',
            padding: '0.35rem 0.6rem',
            fontSize: '0.65rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent)',
            opacity: 0.8,
            pointerEvents: 'none'
          }}
          className="hero-floating-badge hero-badge-float-3"
        >
          σ(x) = 1 / (1 + e⁻ˣ)
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '28%',
            right: 'calc(50% - 440px)',
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: '8px',
            padding: '0.35rem 0.6rem',
            fontSize: '0.65rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent)',
            opacity: 0.8,
            pointerEvents: 'none'
          }}
          className="hero-floating-badge hero-badge-float-4"
        >
          tanh(x) = (eˣ - e⁻ˣ) / (eˣ + e⁻ˣ)
        </div>
      </div>

      {/* Hero Header Wrapper */}
      <div style={{ zIndex: 5, padding: '0 1rem' }}>
        <h1
          className="hero-title"
          style={{
            fontSize: 'clamp(2.75rem, 7vw, 4.5rem)',
            fontWeight: 900,
            color: 'var(--text-primary)',
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            marginBottom: '1rem'
          }}
        >
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            <BlurText
              text="Sai Nandu "
              delay={40}
              animateBy="letters"
              style={{ color: 'var(--text-primary)' }}
            />
          </span>
          <span className="hero-name-second-line">
            <BlurText
              text="Vajhala"
              delay={40}
              animateBy="letters"
              style={{ color: 'var(--text-primary)' }}
            />
          </span>
        </h1>

        {/* Subtitle Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(0.72rem, 2.5vw, 0.8rem)',
            color: 'var(--accent)',
            fontWeight: 600,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: '1.25rem'
          }}
        >
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>[AI & Machine Learning</span>{' '}
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>Engineer]</span>
        </motion.div>

        {/* Intro statement to fill blank space */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          style={{
            maxWidth: '560px',
            margin: '0 auto 2rem',
            fontSize: 'clamp(0.88rem, 2.5vw, 1rem)',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            fontWeight: 400
          }}
        >
          Specializing in{' '}
          <Highlighter variant="mark" delay={0.75}>low-latency AI agents</Highlighter>,{' '}
          <Highlighter variant="underline" delay={0.95}>real-time audio assistants</Highlighter>, and graph-based cognitive memory loops.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.5 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1rem'
          }}
        >
          <Magnetic>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (onOpenResume) {
                  onOpenResume();
                }
              }}
              className="btn btn-primary"
              style={{
                padding: '0.65rem 1.6rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
                textDecoration: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                border: 'none',
                background: 'var(--accent)',
                color: 'var(--accent-foreground)',
                fontWeight: 600,
                boxShadow: '0 4px 14px rgba(0,0,0,0.1)'
              }}
              type="button"
              aria-label="View Resume"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              view.resume()
            </button>
          </Magnetic>

          <Magnetic>
            <a
              href="#systems"
              onClick={(e) => handleDirectScroll(e, 'systems')}
              className="btn btn-secondary"
              style={{
                padding: '0.65rem 1.6rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
                textDecoration: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                border: '1px solid var(--card-border)',
                background: 'var(--card-bg)',
                color: 'var(--text-primary)',
                fontWeight: 600
              }}
              aria-label="See Projects"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
              see.projects()
            </a>
          </Magnetic>
        </motion.div>
      </div>

      {/* Explore indicator */}
      <motion.a
        href="#about"
        onClick={(e) => handleDirectScroll(e, 'about')}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 0.6, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
        style={{
          position: 'absolute',
          bottom: '2.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.45rem',
          textDecoration: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.68rem',
          fontFamily: 'var(--font-mono)',
          cursor: 'pointer',
          zIndex: 5
        }}
        whileHover={{ scale: 1.05, color: 'var(--accent)', opacity: 1 }}
      >
        <div
          style={{
            width: '18px',
            height: '28px',
            borderRadius: '9px',
            border: '1.5px solid var(--text-muted)',
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            paddingTop: '4px'
          }}
        >
          <div
            className="hero-scroll-dot"
            style={{
              width: '3px',
              height: '5px',
              borderRadius: '1px',
              backgroundColor: 'var(--text-muted)'
            }}
          />
        </div>
        scroll.explore()
      </motion.a>
    </section>
  );
});

Hero.displayName = 'Hero';

export default Hero;
