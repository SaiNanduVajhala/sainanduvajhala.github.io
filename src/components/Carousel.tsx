import React, { useState, memo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { SpotlightCard } from './SpotlightCard';
import { BorderBeam } from './BorderBeam';
import { GithubIcon } from './Icons';

interface Project {
  title: string;
  subtitle: string;
  date: string;
  technologies: string[];
  points: string[];
  github?: string;
  details: string[];
  metrics: { label: string; value: string }[];
  lossCurve?: number[];
}

const projectsData: Project[] = [
  {
    title: "Kanerva SDM × Attention",
    subtitle: "Attention Approximates Sparse Distributed Memory (NeurIPS 2021)",
    date: "Jul – Dec 2026",
    technologies: ["Python", "NumPy", "SciPy", "PyTorch", "Transformers", "Matplotlib", "Typer"],
    points: [
      "Built an independent, CPU-first reimplementation and extension of Bricken & Pehlevan (NeurIPS 2021, arXiv:2111.05498v2) connecting finite-neuron binary Kanerva SDM to Transformer softmax attention.",
      "Implemented bit-packed SDM reads, Eq. 10 log-linear inverse-temperature (β) fitting, GPT-2 small 144-head effective-β analysis, and a correlated-pattern extension (M7) where exact pattern-view SDM leads attention by +10.6 pp at ρ = 0.8."
    ],
    github: "https://github.com/SaiNanduVajhala/Kanerva-SDM",
    details: [
      "Mathematical Core (src/sdm_attn/): Implements finite-neuron binary SDM with bit-packed addresses (Sec. 1.1), exact Hamming-ball intersection pattern-view reads (Eqs. 1–2), continuous hyperspherical-cap surface intersections via betainc (Eq. 22), and row-major max-shifted softmax attention with explicit opt-in L2 normalization (Eq. 4).",
      "Analytic Mapping & Optimal Radii (FR11): Solves the bipolar cosine–Hamming map and Eq. 10 log-linear β fit (β = 28.39 at d*_Mem = 5, R² = 0.887; β = 9.44 at d*_CD = 15, R² = 0.984) alongside Appendix B.4–B.5 SNR, memory capacity, and optimal Hamming-radius solvers (Eqs. 25–28).",
      "GPT-2 Small & Correlated Extension (M6–M7): Deterministic 144-head effective-β profiling across 8 SHA-256-verified Standard Ebooks texts (mean β = 13.31, median = 10.45) and a 10-seed Sheppard-calibrated binary correlated-pattern benchmark (K = 8, ρ ∈ {0, 0.3, 0.6, 0.8}) under offline-guarded pytest/hypothesis CI (≥90% branch coverage)."
    ],
    metrics: [
      { label: "Effective β", value: "28.39" },
      { label: "M7 Lead (ρ=0.8)", value: "+10.6pp" },
      { label: "GPT-2 Heads", value: "144" }
    ]
  },
  {
    title: "Oneiros",
    subtitle: "Cognitive Memory OS for AI Agents",
    date: "July 2026",
    technologies: ["Python", "Cognee Cloud", "SQLite", "FastAPI", "Three.js", "React"],
    points: [
      "Built a memory OS based on Erik Hoel's Overfitted Brain Hypothesis, enabling AI agents to consolidate raw experiences during 'sleep' and wake up with structured, abstraction-linked schemas.",
      "Integrated Cognee graph schemas with SQLite caching for sub-millisecond dynamic entity recall and interactive 3D force-directed visualizations."
    ],
    github: "https://github.com/SaiNanduVajhala/oneiros",
    details: [
      "Three-Tier Memory Architecture: Working Memory (in-RAM 20-turn history with zero-latency contradiction detection), Long-Term Memory (Cognee Cloud semantic vector recall as the single source of truth), and Infrastructure Caching (SQLite isolated for offline visualization layout caching and UI sidebar).",
      "Sleep Stage Pipeline: N1 Replay (weighted exponential activation decay), N2 Consolidation (DBSCAN semantic clustering via scikit-learn), N3 Pruning (auto-merge at ≥0.995 similarity, LLM validator at ≥0.90, contradiction prune), and REM Abstraction (concept node creation and cross-cluster latent linking).",
      "Cognitive Dream Gate skips the sleep cycle automatically when fewer than 3 real episodic memories exist. MemoryLifecycleEngine uses dynamic Retention Scores (importance, age decay, access count, status penalties) to drive state transitions: ACTIVE → INACTIVE → ARCHIVED → FORGOTTEN.",
      "Developer Console Page at #/debug with 15 diagnostic sections, testing utilities, self-tests, and real-time backend log streaming. WebGL Synaptic Shader Background and Three.js 3D/2D graph viewport with per-node delete and Clear All functionality."
    ],
    metrics: [
      { label: "Recall Latency", value: "<1ms" },
      { label: "Graph Nodes", value: "1.2k+" },
      { label: "Memory Compaction", value: "40%" }
    ],
    lossCurve: [90, 75, 55, 42, 30, 24, 18, 14, 11, 8]
  },
  {
    title: "GPT-2 Code Completion",
    subtitle: "Autoregressive Code Prediction Model",
    date: "May 2026",
    technologies: ["Python", "PyTorch", "Hugging Face", "GPT-2", "CodeXGLUE", "Kaggle GPUs"],
    points: [
      "Fine-tuned a GPT-2 transformer on the CodeXGLUE dataset (13k+ code samples) to build a robust autocomplete model for software developer codebases.",
      "Achieved a validation loss of 1.19 and a perplexity of 3.28 on held-out validation data."
    ],
    github: "https://github.com/SaiNanduVajhala/code-completion-gpt2",
    details: [
      "Optimized training using Flash Attention and Mixed Precision (FP16) on Kaggle T4 GPUs, reducing training time by ~40% while maintaining numerical stability.",
      "Structured data with custom AST (Abstract Syntax Tree) aware tokens to improve predictive capability on nested logic blocks. Tokenizer was extended with code-specific special tokens for indentation, brackets, and scope delimiters.",
      "Evaluation pipeline included BLEU-4 scoring on code completions, exact-match accuracy on function signatures, and human-evaluated naturalness scoring on 200 randomly sampled completions."
    ],
    metrics: [
      { label: "Validation Loss", value: "1.19" },
      { label: "Perplexity", value: "3.28" },
      { label: "Data Samples", value: "13k+" }
    ],
    lossCurve: [3.5, 2.8, 2.1, 1.8, 1.5, 1.35, 1.28, 1.22, 1.20, 1.19]
  },
  {
    title: "Observability Stack as Code",
    subtitle: "Production-Ready Metrics, Logs & Alerting Platform",
    date: "Oct 2026",
    technologies: ["Python", "Prometheus", "Grafana", "Loki", "Promtail", "Alertmanager", "Docker Compose"],
    points: [
      "Built a reproducible observability platform with Docker Compose, combining Prometheus metrics, Loki log aggregation, Promtail log shipping, and Alertmanager notifications.",
      "Provisioned Grafana dashboards and data sources from version-controlled configuration, with GitHub Actions checks for stack and dashboard validity."
    ],
    github: "https://github.com/SaiNanduVajhala/observabilty-stack",
    details: [
      "Instrumented a Python REST API with Prometheus metrics and structured JSON logs. Prometheus scrapes the application every five seconds, while Promtail ships logs to Loki for correlated exploration in Grafana.",
      "Defined TargetDown, HighErrorRate, and HighP95Latency alert rules as code and routed alerts through Alertmanager. A load generator can exercise error and latency scenarios for verification.",
      "Automated provisioning and validation with Git-tracked Grafana dashboards and data sources, Docker Compose health checks, and GitHub Actions checks for Compose, Prometheus rules, YAML, and dashboard syntax."
    ],
    metrics: [
      { label: "Metrics Scrape Interval", value: "5s" },
      { label: "Alert Scenarios", value: "3" },
      { label: "Core Services", value: "7" }
    ]
  },
  {
    title: "Emotion-Aware Assistant",
    subtitle: "Real-Time Voice Assistant with Full-Duplex",
    date: "Nov 2025 – Mar 2026",
    technologies: ["Python", "FastAPI", "WebSockets", "GPT-4o", "Whisper", "ElevenLabs"],
    points: [
      "Architected a full-duplex conversational assistant using FastAPI and WebSockets for low-latency, real-time bi-directional audio/video streaming.",
      "Integrated MediaPipe and DeepFace vision pipelines to analyze user emotion, demographics, and adjust responses dynamically."
    ],
    github: "https://github.com/SaiNanduVajhala/Voice_Model_with_full_duplex",
    details: [
      "Developed a custom chunking/buffer queue to stream raw audio chunks directly to Whisper, parallelizing speech-to-text inference with GPT-4o context construction, maintaining response continuity under 600ms end-to-end latency.",
      "MediaPipe face mesh provides 468-point landmark detection at 30fps. DeepFace pipeline classifies 7 emotion categories (angry, disgust, fear, happy, sad, surprise, neutral) in real-time, feeding emotional context into the GPT-4o system prompt.",
      "ElevenLabs TTS integration with voice cloning and streaming audio output via WebSocket binary frames. Supports interrupt detection to stop TTS playback mid-sentence when the user starts speaking."
    ],
    metrics: [
      { label: "Inference Latency", value: "~600ms" },
      { label: "Audio Sampling", value: "16kHz" },
      { label: "Framerate", value: "30fps" }
    ],
    lossCurve: [120, 100, 85, 70, 62, 55, 48, 42, 38, 35]
  },
  {
    title: "Sales Forecasting Engine",
    subtitle: "End-to-End Demand Intelligence System",
    date: "July 2026",
    technologies: ["Python", "SARIMA", "Prophet", "XGBoost", "Streamlit", "scikit-learn"],
    points: [
      "Built an end-to-end sales forecasting and demand intelligence system to predict future product demand, identify anomalies in weekly sales, and segment product sub-categories for inventory optimization.",
      "Compared SARIMA vs. Prophet vs. XGBoost forecasting models across multiple retail segments (Furniture, Technology, Office Supplies) with ADF stationarity testing and time series decomposition."
    ],
    github: "https://github.com/SaiNanduVajhala/sales-forecasting-demand-intelligence",
    details: [
      "Utilized the Superstore Sales Dataset (4 years of daily transactional data) merged with a supplementary Video Game Sales Dataset to demonstrate multi-source data merging and cross-domain analysis capabilities.",
      "Task pipeline: Data Loading & Deep Exploration → Time Series Decomposition (ADF Stationarity Test) → Forecasting Model Comparison (SARIMA vs. Prophet vs. XGBoost) → Segment-Level Forecasting → Anomaly Detection (Isolation Forest vs. Z-Score) → Product Demand Segmentation (K-Means Clustering & PCA).",
      "Deployed an interactive Streamlit dashboard with real-time forecast visualization, anomaly highlighting, and cluster exploration. Produced a professionally styled 2-page executive strategy brief addressed to the CFO and Head of Supply Chain."
    ],
    metrics: [
      { label: "Forecast Models", value: "3" },
      { label: "Data Span", value: "4 Years" },
      { label: "Segments", value: "5" }
    ],
    lossCurve: [85, 72, 60, 50, 42, 36, 30, 25, 22, 20]
  }
];

interface ProjectCardContentProps {
  project: Project;
  idx: number;
  isActive: boolean;
  onOpenSpec: () => void;
}

const ProjectCardContent: React.FC<ProjectCardContentProps> = ({ project, idx, isActive, onOpenSpec }) => {
  return (
    <SpotlightCard enableSpotlight={false} style={{ padding: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="project-card-inner" style={{ padding: '1.65rem 1.85rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          {/* Header Row: Subtitle + Date */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>
                0{idx + 1} / 0{projectsData.length} • AI SYSTEM
              </span>
              <h3 className="project-card-title" style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', letterSpacing: '-0.02em', margin: 0 }}>
                {project.title}
              </h3>
            </div>
            <span className="badge" style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
              {project.date}
            </span>
          </div>

          {/* Subtitle */}
          <p className="project-card-subtitle" style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500, margin: '0 0 0.95rem 0', lineHeight: 1.5 }}>
            {project.subtitle}
          </p>

          {/* Technologies Badges */}
          <div className="project-card-tech" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
            {project.technologies.map(tech => (
              <span key={tech} className="badge badge-accent" style={{ fontSize: '0.72rem' }}>{tech}</span>
            ))}
          </div>

          {/* Core Bullet Points */}
          <ul className="project-card-points" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: '1.5', margin: '0 0 1rem 0', padding: 0 }}>
            {project.points.map((pt, pIdx) => (
              <li key={pIdx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--accent)', marginTop: '0.15rem', flexShrink: 0 }}>•</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          {/* Trigger Button for Glass Architecture Spec Modal */}
          <button
            onClick={onOpenSpec}
            className="project-card-btn"
            type="button"
            aria-label={`View detailed architecture for ${project.title}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.9rem',
              background: 'rgba(var(--accent-rgb), 0.08)',
              border: '1px solid rgba(var(--accent-rgb), 0.22)',
              borderRadius: '8px',
              color: 'var(--accent)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              marginBottom: '0.75rem',
              transition: 'all 0.2s ease'
            }}
          >
            <span>View Architecture Specs →</span>
          </button>
        </div>

        {/* Footer Controls / GitHub Link */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} source code on GitHub`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                color: 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontFamily: 'var(--font-mono)',
                textDecoration: 'none',
                padding: '0.4rem 0.85rem',
                border: '1px solid var(--card-border)',
                borderRadius: '8px',
                transition: 'border-color 0.2s ease, color 0.2s ease'
              }}
            >
              <GithubIcon size={14} />
              View Source
            </a>
          ) : <div />}

          <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            0{idx + 1} / 0{projectsData.length}
          </span>
        </div>
      </div>

      {isActive && <BorderBeam size={220} duration={12} />}
    </SpotlightCard>
  );
};

export const Carousel: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollRange, setScrollRange] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeModalProject, setActiveModalProject] = useState<{ project: Project; idx: number } | null>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Desktop Sticky Horizontal Scroll Physics
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isMobile) {
      const index = Math.min(
        projectsData.length - 1,
        Math.max(0, Math.round(latest * (projectsData.length - 1)))
      );
      setActiveIdx(index);
    }
  });

  useEffect(() => {
    if (isMobile) return;
    const updateRange = () => {
      if (trackRef.current) {
        const totalTrackWidth = trackRef.current.scrollWidth;
        const visibleWidth = trackRef.current.clientWidth || window.innerWidth;
        const maxScroll = totalTrackWidth - visibleWidth + 120;
        setScrollRange(Math.max(0, maxScroll));
      }
    };

    const timer = setTimeout(updateRange, 60);
    window.addEventListener('resize', updateRange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateRange);
    };
  }, [isMobile]);

  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollRange]);

  const nextCard = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % projectsData.length);
  }, []);

  const prevCard = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + projectsData.length) % projectsData.length);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative', height: isMobile ? 'auto' : '240vh', margin: '0 0 1.5rem 0' }}>
      {isMobile ? (
        /* Mobile Only: Touch-Swipe Fluid Card Showcase */
        <div style={{ position: 'relative', width: '100%', maxWidth: '640px', margin: '0 auto' }}>
          {/* Mobile Section Header */}
          <div className="systems-header-margin" style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
              .systems()
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', margin: 0 }}>
              Production-grade AI architectures, cognitive agent memory systems, and low-latency audio pipelines.
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_e, info) => {
                if (info.offset.x < -60 || info.velocity.x < -200) {
                  nextCard();
                } else if (info.offset.x > 60 || info.velocity.x > 200) {
                  prevCard();
                }
              }}
              style={{ width: '100%', touchAction: 'pan-y' }}
            >
              <ProjectCardContent
                project={projectsData[activeIdx]}
                idx={activeIdx}
                isActive={true}
                onOpenSpec={() => setActiveModalProject({ project: projectsData[activeIdx], idx: activeIdx })}
              />
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.25rem',
            padding: '0 0.25rem'
          }}>
            <button
              onClick={prevCard}
              type="button"
              aria-label="Previous project card"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              ← Prev
            </button>

            {/* Dot Step Indicators */}
            <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
              {projectsData.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  onClick={() => setActiveIdx(dotIdx)}
                  type="button"
                  aria-label={`Jump to project ${dotIdx + 1}`}
                  style={{
                    width: activeIdx === dotIdx ? '22px' : '8px',
                    height: '8px',
                    borderRadius: '999px',
                    background: activeIdx === dotIdx ? 'var(--accent)' : 'var(--card-border)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                />
              ))}
            </div>

            <button
              onClick={nextCard}
              type="button"
              aria-label="Next project card"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Next →
            </button>
          </div>

          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', marginTop: '0.6rem' }}>
            Swipe card left/right or use controls to cycle through projects
          </p>
        </div>
      ) : (
        /* Desktop Only: Sticky Horizontal Scroll Carousel Track */
        <div style={{
          position: 'sticky',
          top: '75px',
          height: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          paddingTop: '1.25rem',
          paddingBottom: '2.5rem',
          overflow: 'hidden'
        }}>
          {/* Desktop Section Header (Sticky inside pinned container) */}
          <div className="systems-header-margin" style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
              .systems()
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontWeight: 500, lineHeight: '1.55', margin: 0 }}>
              Production-grade AI architectures, cognitive agent memory systems, and low-latency audio pipelines.
            </p>
          </div>

          <motion.div
            ref={trackRef}
            style={{
              x,
              display: 'flex',
              gap: '1.25rem',
              paddingLeft: '0.2rem',
              willChange: 'transform'
            }}
          >
            {projectsData.map((project, idx) => (
              <div key={project.title} className="project-card-wrapper" style={{ width: 'clamp(340px, 86vw, 660px)', flexShrink: 0 }}>
                <ProjectCardContent
                  project={project}
                  idx={idx}
                  isActive={activeIdx === idx}
                  onOpenSpec={() => setActiveModalProject({ project, idx })}
                />
              </div>
            ))}
          </motion.div>
        </div>
      )}

      {/* Global Root Portal Architecture Spec Modal Overlay */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {activeModalProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModalProject(null)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 99999,
                background: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.5rem'
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 15 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: '680px',
                  maxHeight: '85vh',
                  background: 'var(--background)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '20px',
                  boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                {/* Modal Header */}
                <div style={{
                  padding: '1.25rem 1.5rem',
                  borderBottom: '1px solid var(--card-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--card-bg)'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                      <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>Architecture Spec</span>
                      <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>0{activeModalProject.idx + 1} / 0{projectsData.length}</span>
                    </div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{activeModalProject.project.title}</h3>
                  </div>
                  <button
                    onClick={() => setActiveModalProject(null)}
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--card-border)',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: 'var(--text-primary)'
                    }}
                  >
                    ✕
                  </button>
                </div>

                {/* Modal Body */}
                <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', margin: '0 0 0.4rem 0', textTransform: 'uppercase' }}>
                      System Overview
                    </h4>
                    <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                      {activeModalProject.project.subtitle}
                    </p>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', margin: '0 0 0.6rem 0', textTransform: 'uppercase' }}>
                      Tech Stack & Engine Dependencies
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {activeModalProject.project.technologies.map(tech => (
                        <span key={tech} className="badge badge-accent" style={{ fontSize: '0.75rem' }}>{tech}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', margin: '0 0 0.6rem 0', textTransform: 'uppercase' }}>
                      Detailed Architectural Specs
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {activeModalProject.project.details.map((detail, dIdx) => (
                        <div key={dIdx} style={{ padding: '0.85rem 1rem', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.6', margin: 0 }}>
                            {detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
});

Carousel.displayName = 'Carousel';
