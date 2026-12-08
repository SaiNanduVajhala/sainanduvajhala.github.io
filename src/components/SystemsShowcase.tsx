import React, { useState, useEffect, useRef, useCallback, useId, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { GithubIcon, ExternalArrowIcon } from './Icons';

interface ProjectMetric {
  label: string;
  value: string;
}

interface SystemProject {
  id: 'kanerva-sdm' | 'oneiros' | 'gpt2' | 'observability' | 'voice';
  domain: string;
  title: string;
  subtitle: string;
  date: string;
  technologies: string[];
  points: string[];
  github?: string;
  details: string[];
  metrics: ProjectMetric[];
  lossCurve?: number[];
  pipeline: string[];
}

const projectsData: SystemProject[] = [
  {
    id: 'kanerva-sdm',
    domain: 'NEURAL MEMORY · PAPER',
    title: 'Kanerva SDM × Attention',
    subtitle: 'Attention Approximates Sparse Distributed Memory (NeurIPS 2021)',
    date: 'Jul – Dec 2026',
    technologies: ['Python', 'NumPy', 'SciPy', 'PyTorch', 'Transformers', 'Matplotlib', 'Typer'],
    points: [
      'Built an independent, CPU-first reimplementation and extension of Bricken & Pehlevan (NeurIPS 2021, arXiv:2111.05498v2) connecting finite-neuron binary Kanerva SDM to Transformer softmax attention.',
      'Implemented bit-packed SDM reads, Eq. 10 log-linear inverse-temperature (β) fitting, GPT-2 small 144-head effective-β analysis, and a correlated-pattern extension (M7) where exact pattern-view SDM leads attention by +10.6 pp at ρ = 0.8.'
    ],
    github: 'https://github.com/SaiNanduVajhala/Kanerva-SDM',
    details: [
      'Mathematical Core (src/sdm_attn/): Implements finite-neuron binary SDM with bit-packed addresses (Sec. 1.1), exact Hamming-ball intersection pattern-view reads (Eqs. 1–2), continuous hyperspherical-cap surface intersections via betainc (Eq. 22), and row-major max-shifted softmax attention with explicit opt-in L2 normalization (Eq. 4).',
      'Analytic Mapping & Optimal Radii (FR11): Solves the bipolar cosine–Hamming map and Eq. 10 log-linear β fit (β = 28.39 at d*_Mem = 5, R² = 0.887; β = 9.44 at d*_CD = 15, R² = 0.984) alongside Appendix B.4–B.5 SNR, memory capacity, and optimal Hamming-radius solvers (Eqs. 25–28).',
      'GPT-2 Small & Correlated Extension (M6–M7): Deterministic 144-head effective-β profiling across 8 SHA-256-verified Standard Ebooks texts (mean β = 13.31, median = 10.45) and a 10-seed Sheppard-calibrated binary correlated-pattern benchmark (K = 8, ρ ∈ {0, 0.3, 0.6, 0.8}) under offline-guarded pytest/hypothesis CI (≥90% branch coverage).'
    ],
    metrics: [
      { label: 'Effective β', value: '28.39' },
      { label: 'M7 Lead (ρ=0.8)', value: '+10.6pp' },
      { label: 'GPT-2 Heads', value: '144' }
    ],
    pipeline: ['Binary SDM', 'Eq. 10 β-Fit', 'GPT-2 / M7']
  },
  {
    id: 'oneiros',
    domain: 'COGNITIVE OS',
    title: 'Oneiros',
    subtitle: 'Cognitive Memory OS for AI Agents',
    date: 'July 2026',
    technologies: ['Python', 'Cognee Cloud', 'SQLite', 'FastAPI', 'Three.js', 'React'],
    points: [
      "Built a memory OS based on Erik Hoel's Overfitted Brain Hypothesis, enabling AI agents to consolidate raw experiences during 'sleep' and wake up with structured, abstraction-linked schemas.",
      'Integrated Cognee graph schemas with SQLite caching for sub-millisecond dynamic entity recall and interactive 3D force-directed visualizations.'
    ],
    github: 'https://github.com/SaiNanduVajhala/oneiros',
    details: [
      'Three-Tier Memory Architecture: Working Memory (in-RAM 20-turn history with zero-latency contradiction detection), Long-Term Memory (Cognee Cloud semantic vector recall as the single source of truth), and Infrastructure Caching (SQLite isolated for offline visualization layout caching and UI sidebar).',
      'Sleep Stage Pipeline: N1 Replay (weighted exponential activation decay), N2 Consolidation (DBSCAN semantic clustering via scikit-learn), N3 Pruning (auto-merge at ≥0.995 similarity, LLM validator at ≥0.90, contradiction prune), and REM Abstraction (concept node creation and cross-cluster latent linking).',
      'Cognitive Dream Gate skips the sleep cycle automatically when fewer than 3 real episodic memories exist. MemoryLifecycleEngine uses dynamic Retention Scores (importance, age decay, access count, status penalties) to drive state transitions: ACTIVE → INACTIVE → ARCHIVED → FORGOTTEN.',
      'Developer Console Page at #/debug with 15 diagnostic sections, testing utilities, self-tests, and real-time backend log streaming. WebGL Synaptic Shader Background and Three.js 3D/2D graph viewport with per-node delete and Clear All functionality.'
    ],
    metrics: [
      { label: 'Recall Latency', value: '<1ms' },
      { label: 'Graph Nodes', value: '1.2k+' },
      { label: 'Compaction', value: '40%' }
    ],
    lossCurve: [90, 75, 55, 42, 30, 24, 18, 14, 11, 8],
    pipeline: ['Episodic Logs', 'N1–N3 Sleep', 'Cognee Graph']
  },
  {
    id: 'gpt2',
    domain: 'LLM TRAINING',
    title: 'GPT-2 Code Completion',
    subtitle: 'Autoregressive Code Prediction Model',
    date: 'May 2026',
    technologies: ['Python', 'PyTorch', 'Hugging Face', 'GPT-2', 'CodeXGLUE', 'Kaggle GPUs'],
    points: [
      'Fine-tuned a GPT-2 transformer on the CodeXGLUE dataset (13k+ code samples) to build a robust autocomplete model for software developer codebases.',
      'Achieved a validation loss of 1.19 and a perplexity of 3.28 on held-out validation data.'
    ],
    github: 'https://github.com/SaiNanduVajhala/code-completion-gpt2',
    details: [
      'Optimized training using Flash Attention and Mixed Precision (FP16) on Kaggle T4 GPUs, reducing training time by ~40% while maintaining numerical stability.',
      'Structured data with custom AST (Abstract Syntax Tree) aware tokens to improve predictive capability on nested logic blocks. Tokenizer was extended with code-specific special tokens for indentation, brackets, and scope delimiters.',
      'Evaluation pipeline included BLEU-4 scoring on code completions, exact-match accuracy on function signatures, and human-evaluated naturalness scoring on 200 randomly sampled completions.'
    ],
    metrics: [
      { label: 'Val Loss', value: '1.19' },
      { label: 'Perplexity', value: '3.28' },
      { label: 'Samples', value: '13k+' }
    ],
    lossCurve: [3.5, 2.8, 2.1, 1.8, 1.5, 1.35, 1.28, 1.22, 1.20, 1.19],
    pipeline: ['AST Tokens', 'FP16 Flash Attn', 'Code Autocomplete']
  },
  {
    id: 'observability',
    domain: 'OBSERVABILITY',
    title: 'Observability Stack as Code',
    subtitle: 'Production-Ready Metrics, Logs & Alerting Platform',
    date: 'Oct 2026',
    technologies: ['Python', 'Prometheus', 'Grafana', 'Loki', 'Promtail', 'Alertmanager', 'Docker Compose'],
    points: [
      'Built a reproducible observability platform with Docker Compose, combining Prometheus metrics, Loki log aggregation, Promtail log shipping, and Alertmanager notifications.',
      'Provisioned Grafana dashboards and data sources from version-controlled configuration, with GitHub Actions checks for stack and dashboard validity.'
    ],
    github: 'https://github.com/SaiNanduVajhala/observabilty-stack',
    details: [
      'Instrumented a Python REST API with Prometheus metrics and structured JSON logs. Prometheus scrapes the application every five seconds, while Promtail ships logs to Loki for correlated exploration in Grafana.',
      'Defined TargetDown, HighErrorRate, and HighP95Latency alert rules as code and routed alerts through Alertmanager. A load generator can exercise error and latency scenarios for verification.',
      'Automated provisioning and validation with Git-tracked Grafana dashboards and data sources, Docker Compose health checks, and GitHub Actions checks for Compose, Prometheus rules, YAML, and dashboard syntax.'
    ],
    metrics: [
      { label: 'Scrape Interval', value: '5s' },
      { label: 'Alert Rules', value: '3' },
      { label: 'Core Services', value: '7' }
    ],
    pipeline: ['REST API + Logs', 'Prometheus / Loki', 'Grafana + Alerts']
  },
  {
    id: 'voice',
    domain: 'FULL-DUPLEX VOICE',
    title: 'Emotion-Aware Assistant',
    subtitle: 'Real-Time Voice Assistant with Full-Duplex',
    date: 'Nov 2025 – Mar 2026',
    technologies: ['Python', 'FastAPI', 'WebSockets', 'GPT-4o', 'Whisper', 'ElevenLabs'],
    points: [
      'Architected a full-duplex conversational assistant using FastAPI and WebSockets for low-latency, real-time bi-directional audio/video streaming.',
      'Integrated MediaPipe and DeepFace vision pipelines to analyze user emotion, demographics, and adjust responses dynamically.'
    ],
    github: 'https://github.com/SaiNanduVajhala/Voice_Model_with_full_duplex',
    details: [
      'Developed a custom chunking/buffer queue to stream raw audio chunks directly to Whisper, parallelizing speech-to-text inference with GPT-4o context construction, maintaining response continuity under 600ms end-to-end latency.',
      'MediaPipe face mesh provides 468-point landmark detection at 30fps. DeepFace pipeline classifies 7 emotion categories (angry, disgust, fear, happy, sad, surprise, neutral) in real-time, feeding emotional context into the GPT-4o system prompt.',
      'ElevenLabs TTS integration with voice cloning and streaming audio output via WebSocket binary frames. Supports interrupt detection to stop TTS playback mid-sentence when the user starts speaking.'
    ],
    metrics: [
      { label: 'Latency', value: '~600ms' },
      { label: 'Audio Rate', value: '16kHz' },
      { label: 'Framerate', value: '30fps' }
    ],
    lossCurve: [120, 100, 85, 70, 62, 55, 48, 42, 38, 35],
    pipeline: ['16kHz Audio + 30fps', 'Whisper + GPT-4o', 'ElevenLabs TTS']
  }
];

const SparklineChart: React.FC<{ curve: number[]; width?: number; height?: number; anomalyIndex?: number }> = ({
  curve,
  width = 210,
  height = 46,
  anomalyIndex
}) => {
  const gradId = useId();
  const min = Math.min(...curve);
  const max = Math.max(...curve);
  const span = max - min || 1;
  const pts = curve.map((val, i) => ({
    x: (i / (curve.length - 1)) * width,
    y: height - 6 - ((val - min) / span) * (height - 12)
  }));
  const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const areaD = `${d} L ${width},${height} L 0,${height} Z`;
  const anomalyPt = anomalyIndex !== undefined ? pts[anomalyIndex] : undefined;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="systems-sparkline" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gradId})`} />
      <path
        d={d}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="4.5"
        strokeOpacity="0.16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {anomalyPt && (
        <>
          <circle cx={anomalyPt.x} cy={anomalyPt.y} r="5.5" fill="var(--accent)" fillOpacity="0.24" />
          <circle cx={anomalyPt.x} cy={anomalyPt.y} r="2.8" fill="var(--accent)" />
        </>
      )}
    </svg>
  );
};

const ProjectBlueprintVisual: React.FC<{ project: SystemProject }> = ({ project }) => {
  if (project.id === 'oneiros') {
    return (
      <div className="systems-visual-card">
        <div className="systems-visual-head">
          <span>COGNEE GRAPH TOPOLOGY</span>
          <span className="is-accent">1.2k+ nodes</span>
        </div>
        <svg viewBox="0 0 220 72" className="systems-graph-svg" aria-hidden="true">
          <line x1="34" y1="38" x2="96" y2="18" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.3" className="systems-pipe-flow" />
          <line x1="34" y1="38" x2="104" y2="54" stroke="var(--accent)" strokeOpacity="0.38" strokeWidth="1.2" />
          <line x1="96" y1="18" x2="176" y2="34" stroke="var(--accent)" strokeOpacity="0.6" strokeWidth="1.4" className="systems-pipe-flow" />
          <line x1="104" y1="54" x2="176" y2="34" stroke="var(--accent)" strokeOpacity="0.42" strokeWidth="1.2" />
          <line x1="96" y1="18" x2="104" y2="54" stroke="var(--card-border)" strokeWidth="1" />
          <circle cx="34" cy="38" r="5.5" fill="rgba(var(--accent-rgb), 0.25)" stroke="var(--accent)" strokeWidth="1.4" />
          <circle cx="96" cy="18" r="6.5" fill="rgba(var(--accent-rgb), 0.35)" stroke="var(--accent)" strokeWidth="1.4" />
          <circle cx="104" cy="54" r="4.5" fill="var(--background)" stroke="var(--accent)" strokeWidth="1.4" />
          <circle cx="176" cy="34" r="7" fill="var(--accent)" className="systems-live-dot" />
          <text x="14" y="65" fill="var(--text-muted)" fontSize="11" fontFamily="var(--font-mono)">N1 → N3 → REM</text>
        </svg>
      </div>
    );
  }

  if (project.id === 'gpt2') {
    return (
      <div className="systems-visual-card">
        <div className="systems-visual-head">
          <span>TRAINING LOSS CURVE</span>
          <span className="is-accent">1.19 · PPL 3.28</span>
        </div>
        <SparklineChart curve={project.lossCurve ?? [3.5, 2.1, 1.35, 1.19]} />
      </div>
    );
  }

  if (project.id === 'observability') {
    return (
      <div className="systems-visual-card">
        <div className="systems-visual-head">
          <span className="systems-status-inline">
            <span className="systems-status-dot systems-live-dot" />
            scrape_interval: 5s
          </span>
          <span className="is-accent">7/7 up</span>
        </div>
        <div className="systems-alert-chips">
          <span className="systems-alert-chip">TargetDown: ok</span>
          <span className="systems-alert-chip">HighErrorRate: ok</span>
          <span className="systems-alert-chip">P95Latency: ok</span>
        </div>
      </div>
    );
  }

  if (project.id === 'voice') {
    const heights = [12, 22, 16, 30, 20, 28, 14, 26, 18, 15, 24, 14];
    return (
      <div className="systems-visual-card">
        <div className="systems-visual-head">
          <span>FULL-DUPLEX STREAM</span>
          <span className="is-accent">~600ms</span>
        </div>
        <div className="systems-waveform" aria-hidden="true">
          {heights.map((ht, i) => (
            <span
              key={i}
              className="systems-wave-bar"
              style={{ height: `${ht}px`, animationDelay: `${(i * 0.08).toFixed(2)}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="systems-visual-card">
      <div className="systems-visual-head">
        <span>SDM ↔ SOFTMAX MAP</span>
        <span className="is-accent">β = 28.39</span>
      </div>
      <div className="systems-agent-flow">
        {project.pipeline.map((step, i) => (
          <React.Fragment key={step}>
            <span className="systems-agent-node">{step}</span>
            {i < project.pipeline.length - 1 && <span className="systems-agent-arrow">→</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const SystemsShowcase: React.FC = memo(() => {
  const [hoveredProject, setHoveredProject] = useState<{ project: SystemProject; idx: number } | null>(null);
  const [activeModalProject, setActiveModalProject] = useState<{ project: SystemProject; idx: number } | null>(null);
  const [canHover, setCanHover] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const previewX = useSpring(mouseX, { stiffness: 360, damping: 32, mass: 0.4 });
  const previewY = useSpring(mouseY, { stiffness: 360, damping: 32, mass: 0.4 });
  const scrollPosRef = useRef<number>(0);

  useEffect(() => {
    const checkHover = () => {
      setCanHover(
        window.innerWidth >= 900 &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches
      );
    };
    checkHover();
    window.addEventListener('resize', checkHover);
    return () => window.removeEventListener('resize', checkHover);
  }, []);

  // Hide floating preview while scrolling so it never lags or floats over another section
  const hasHoveredPreview = Boolean(hoveredProject);
  useEffect(() => {
    if (!hasHoveredPreview) return;
    const onScroll = () => setHoveredProject(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hasHoveredPreview]);

  // Modal Escape key + body scroll lock
  useEffect(() => {
    if (!activeModalProject) return;
    scrollPosRef.current = window.scrollY;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      window.scrollTo({ top: scrollPosRef.current });
    };
  }, [activeModalProject]);

  const updatePreviewPosition = useCallback((clientX: number, clientY: number, snap = false) => {
    const cardW = 312;
    const cardH = 260;
    const nextX = Math.min(window.innerWidth - cardW - 18, Math.max(16, clientX + 26));
    const nextY = Math.min(window.innerHeight - cardH - 18, Math.max(82, clientY - 65));
    if (snap) {
      mouseX.jump(nextX);
      mouseY.jump(nextY);
      previewX.jump(nextX);
      previewY.jump(nextY);
    } else {
      mouseX.set(nextX);
      mouseY.set(nextY);
    }
  }, [mouseX, mouseY, previewX, previewY]);

  const openSpecs = useCallback((project: SystemProject, idx: number) => {
    setHoveredProject(null);
    setActiveModalProject({ project, idx });
  }, []);

  return (
    <div className="systems-showcase">
      {/* Section Header */}
      <div className="systems-head">
        <h2 className="systems-heading">.systems()</h2>
        <p className="systems-subheading">
          Production-grade AI architectures, cognitive agent memory systems, and low-latency audio pipelines.
        </p>
      </div>

      {/* Natural Vertical Blueprint Index */}
      <div
        className="systems-list"
        onMouseLeave={() => setHoveredProject(null)}
      >
        {projectsData.map((project, idx) => {
          const isHovered = hoveredProject?.project.id === project.id;
          return (
            <article
              key={project.id}
              className={`systems-row ${isHovered ? 'is-hovered' : ''}`}
              onMouseEnter={(e) => {
                if (!canHover) return;
                updatePreviewPosition(e.clientX, e.clientY, !hoveredProject);
                setHoveredProject({ project, idx });
              }}
              onMouseMove={(e) => {
                if (!canHover) return;
                updatePreviewPosition(e.clientX, e.clientY);
              }}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('a, button')) return;
                openSpecs(project, idx);
              }}
            >
              <div className="systems-row-top">
                <div className="systems-row-meta">
                  <span className="systems-row-num">0{idx + 1}</span>
                  <span className="systems-row-domain">{project.domain}</span>
                </div>
                <span className="systems-row-date">{project.date}</span>
              </div>

              <div className="systems-row-main">
                <div className="systems-row-copy">
                  <button
                    type="button"
                    className="systems-title-btn"
                    onClick={() => openSpecs(project, idx)}
                    aria-label={`Open full architecture specs for ${project.title}`}
                  >
                    <span className="systems-row-title">{project.title}</span>
                    <span className="systems-row-subtitle">— {project.subtitle}</span>
                  </button>
                  <p className="systems-row-summary">{project.points[0]}</p>
                </div>

                {/* Inline visual fallback on mobile/tablet where hover isn't used */}
                {!canHover && (
                  <div className="systems-inline-visual">
                    <ProjectBlueprintVisual project={project} />
                  </div>
                )}

                <div className="systems-row-side">
                  <div className="systems-row-kpis">
                    {project.metrics.map(m => (
                      <div key={m.label} className="systems-kpi">
                        <span className="systems-kpi-label">{m.label}</span>
                        <span className="systems-kpi-val">{m.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="systems-row-bottom">
                <div className="systems-tech-strip">
                  {project.technologies.slice(0, 4).map(tech => (
                    <span key={tech} className="systems-tech-tag">{tech}</span>
                  ))}
                  {project.technologies.length > 4 && (
                    <span className="systems-tech-more">+{project.technologies.length - 4}</span>
                  )}
                </div>

                <div className="systems-row-actions">
                  <button
                    type="button"
                    className="systems-specs-btn"
                    onClick={() => openSpecs(project, idx)}
                  >
                    <span>Architecture Specs</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="systems-source-link"
                      aria-label={`View ${project.title} source code on GitHub`}
                    >
                      <GithubIcon size={13} />
                      <span>Source</span>
                      <ExternalArrowIcon />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop Floating Blueprint Graph Preview */}
      {typeof document !== 'undefined' && canHover && createPortal(
        <AnimatePresence>
          {hoveredProject && !activeModalProject && (
            <motion.div
              key="systems-hover-preview"
              className="systems-hover-preview"
              style={{ x: previewX, y: previewY }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              aria-hidden="true"
            >
              <div className="systems-preview-head">
                <span className="systems-preview-domain">
                  0{hoveredProject.idx + 1} · {hoveredProject.project.domain}
                </span>
                <span className="systems-preview-date">{hoveredProject.project.date}</span>
              </div>
              <div className="systems-preview-title">{hoveredProject.project.title}</div>

              <ProjectBlueprintVisual project={hoveredProject.project} />

              <div className="systems-preview-kpis">
                {hoveredProject.project.metrics.map(m => (
                  <div key={m.label}>
                    <div className="systems-preview-kpi-label">{m.label}</div>
                    <div className="systems-preview-kpi-val">{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="systems-preview-hint">click row for full architecture specs ↵</div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Full Architecture Spec Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {activeModalProject && (
            <motion.div
              className="systems-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModalProject(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`${activeModalProject.project.title} architecture specifications`}
            >
              <motion.div
                className="systems-modal-dialog"
                initial={{ opacity: 0, scale: 0.95, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ type: 'spring', damping: 26, stiffness: 320 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="systems-modal-header">
                  <div>
                    <div className="systems-modal-badges">
                      <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>
                        {activeModalProject.project.domain}
                      </span>
                      <span className="systems-modal-index">
                        0{activeModalProject.idx + 1} / 0{projectsData.length}
                      </span>
                      <span className="systems-modal-index">· {activeModalProject.project.date}</span>
                    </div>
                    <h3 className="systems-modal-title">{activeModalProject.project.title}</h3>
                  </div>

                  <div className="systems-modal-header-actions">
                    {activeModalProject.project.github && (
                      <a
                        href={activeModalProject.project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="systems-source-link"
                      >
                        <GithubIcon size={13} />
                        <span>View Source</span>
                        <ExternalArrowIcon />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveModalProject(null)}
                      className="systems-modal-close"
                      aria-label="Close specifications modal"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="systems-modal-body">
                  {/* Blueprint Visual + Metrics Telemetry */}
                  <div className="systems-modal-telemetry">
                    <div className="systems-modal-visual">
                      <ProjectBlueprintVisual project={activeModalProject.project} />
                    </div>
                    <div className="systems-modal-kpis">
                      {activeModalProject.project.metrics.map(m => (
                        <div key={m.label} className="systems-modal-kpi-box">
                          <span className="systems-kpi-label">{m.label}</span>
                          <strong className="systems-modal-kpi-val">{m.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="systems-modal-subhead">System Overview</h4>
                    <p className="systems-modal-overview">
                      {activeModalProject.project.subtitle} — {activeModalProject.project.points.join(' ')}
                    </p>
                  </div>

                  <div>
                    <h4 className="systems-modal-subhead">Tech Stack &amp; Dependencies</h4>
                    <div className="systems-modal-stack">
                      {activeModalProject.project.technologies.map(tech => (
                        <span key={tech} className="badge badge-accent" style={{ fontSize: '0.74rem' }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="systems-modal-subhead">Detailed Architectural Specs</h4>
                    <div className="systems-modal-specs">
                      {activeModalProject.project.details.map((detail, dIdx) => (
                        <div key={dIdx} className="systems-modal-spec-row">
                          <span className="systems-modal-spec-num">[0{dIdx + 1}]</span>
                          <p>{detail}</p>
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

SystemsShowcase.displayName = 'SystemsShowcase';
