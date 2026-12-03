import React, { useEffect, useRef, memo } from 'react';
import * as THREE from 'three';

interface PaperResume3DProps {
  onOpenResume: () => void;
}

function createPaperGrainTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic cotton fiber micro-grain + subtle horizontal laid lines
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const laidLine = Math.sin((y / size) * Math.PI * 140) * 5;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const grain = (rand() - 0.5) * 26 + laidLine;
      const v = Math.max(0, Math.min(255, Math.round(196 + grain)));
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2.6);
  tex.needsUpdate = true;
  return tex;
}

function createResumeBackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 663;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(182, 172, 154, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = '#6b8f65';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 - 14, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#24211d';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const brand = 'sn.dev';
  ctx.fillText(brand, w / 2 - ctx.measureText(brand).width / 2, h / 2 - 7);

  ctx.fillStyle = '#587b52';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  const sub = 'curriculum.vitae()';
  ctx.fillText(sub, w / 2 - ctx.measureText(sub).width / 2, h / 2 + 44);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.13)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export const PaperResume3D: React.FC<PaperResume3DProps> = memo(({ onOpenResume }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpenResume);
  onOpenRef.current = onOpenResume;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.04, 4.95);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    // Balanced neutral studio lighting so black PDF typography stays razor-sharp & high contrast
    const hemi = new THREE.HemisphereLight(0xffffff, 0x55524b, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(2.4, 3.0, 4.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6f8f5, 0.45);
    fillLight.position.set(-3.0, 1.0, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xa3b59e, 0.5);
    rimLight.position.set(-2.0, -1.6, -3.0);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const backTex = createResumeBackTexture(maxAniso);
    const grainTex = createPaperGrainTexture();
    const shadowTex = createShadowTexture();

    // Exact US Letter aspect ratio matching public/Vajhala_Sai_Nandu_AI_ML_Engineer_Resume.pdf (612 x 792 pt)
    const paperW = 2.28;
    const paperH = paperW * (792 / 612);
    const geometry = new THREE.BoxGeometry(paperW, paperH, 0.014, 18, 24, 1);
    const pos = geometry.attributes.position;
    const basePos = new Float32Array(pos.array as Float32Array);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xe2dbce,
      roughness: 0.9,
      metalness: 0.0
    });
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xfdfcf9,
      bumpMap: grainTex,
      bumpScale: 0.0022,
      roughnessMap: grainTex,
      roughness: 0.85,
      metalness: 0.0
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      bumpMap: grainTex,
      bumpScale: 0.003,
      roughnessMap: grainTex,
      roughness: 0.86,
      metalness: 0.0
    });

    let frontTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load('/resume-sheet.webp', (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = maxAniso;
      loaded.minFilter = THREE.LinearMipmapLinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.generateMipmaps = true;
      loaded.needsUpdate = true;
      frontTex = loaded;
      frontMat.map = loaded;
      frontMat.needsUpdate = true;
      if (isVisible) {
        renderer.render(scene, camera);
      }
    });

    const paperMesh = new THREE.Mesh(geometry, [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontMat,
      backMat
    ]);

    const pivot = new THREE.Group();
    pivot.add(paperMesh);
    scene.add(pivot);

    // Dynamic ground contact shadow
    const shadowGeo = new THREE.PlaneGeometry(2.65, 1.05);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI * 0.48;
    shadowMesh.position.set(0, -1.76, -0.18);
    scene.add(shadowMesh);

    // Rigid-body rotational inertia + spring-damper + aerodynamic cloth flex state
    let yaw = -0.18;
    let pitch = 0.05;
    let velYaw = 0;
    let velPitch = 0;

    let hoverTargetX = 0;
    let hoverTargetY = 0;
    let hoverX = 0;
    let hoverY = 0;

    let cornerCurl = 0;
    let cornerCurlVel = 0;
    let targetCornerCurl = 0;
    let aeroFlex = 0;
    let aeroFlexVel = 0;

    let isHovered = false;
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;
    let isOpening = false;
    let openStart = 0;
    let isVisible = true;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const checkHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObject(paperMesh).length > 0;
    };

    const deformPaper = (timeSec: number, aero: number, curl: number) => {
      const halfW = paperW * 0.5;
      const halfH = paperH * 0.5;
      const flutterPhase = timeSec * 2.1;

      for (let i = 0; i < pos.count; i++) {
        const i3 = i * 3;
        const bx = basePos[i3];
        const by = basePos[i3 + 1];
        const bz = basePos[i3 + 2];

        const nx = bx / halfW;
        const ny = by / halfH;

        const naturalBow = (1 - nx * nx) * 0.024 - ny * ny * 0.01;
        const windBend = (nx * nx) * aero * 0.24;
        const cornerWeight = Math.max(0, (nx + 0.15) * 0.85) * Math.max(0, (ny + 0.15) * 0.85);
        const cornerLift = cornerWeight * cornerWeight * curl * 0.22;
        const flutter = prefersReducedMotion
          ? 0
          : Math.sin(flutterPhase + nx * 1.4 + ny * 1.1) * (0.004 + Math.abs(aero) * 0.012) * Math.abs(nx);

        pos.setZ(i, bz + naturalBow + windBend + cornerLift + flutter);
      }
      pos.needsUpdate = true;
      geometry.computeVertexNormals();
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      velYaw = 0;
      velPitch = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      hoverTargetY = nx * 0.14;
      hoverTargetX = ny * 0.08;
      targetCornerCurl = isHovered ? Math.max(0, (nx + 0.3) * 0.65) : 0;

      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDistance += Math.hypot(dx, dy);

      const dYaw = dx * 0.011;
      const dPitch = dy * 0.009;
      yaw += dYaw;
      pitch = Math.max(-0.88, Math.min(0.88, pitch + dPitch));

      velYaw = dYaw * 55;
      velPitch = dPitch * 55;

      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }

      if (dragDistance < 6 && !isOpening && checkHit(e.clientX, e.clientY)) {
        isOpening = true;
        openStart = performance.now();
        velYaw = 0;
        velPitch = 0;
      }
    };

    const onPointerEnter = () => {
      isHovered = true;
    };

    const onPointerLeave = () => {
      isHovered = false;
      hoverTargetX = 0;
      hoverTargetY = 0;
      targetCornerCurl = 0;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointerenter', onPointerEnter);
    domEl.addEventListener('pointerleave', onPointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    deformPaper(0, 0, 0);

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (isOpening) {
        const elapsed = Math.min(1, (now - openStart) / 210);
        const ease = 1 - Math.pow(1 - elapsed, 3);
        const shortestYaw = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
        pivot.rotation.y = THREE.MathUtils.lerp(yaw, shortestYaw, ease);
        pivot.rotation.x = THREE.MathUtils.lerp(pitch, 0, ease);
        pivot.position.z = THREE.MathUtils.lerp(pivot.position.z, 1.35, ease);
        pivot.position.y = THREE.MathUtils.lerp(pivot.position.y, 0, ease);
        deformPaper(now * 0.001, 0, 0);
        renderer.render(scene, camera);

        if (elapsed >= 1) {
          isOpening = false;
          onOpenRef.current();
          pivot.position.z = 0;
          yaw = -0.18;
          pitch = 0.05;
          velYaw = 0;
          velPitch = 0;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (!isDragging) {
        yaw += velYaw * dt;
        pitch += velPitch * dt;
        velYaw *= Math.exp(-3.4 * dt);
        velPitch *= Math.exp(-5.0 * dt);

        const pitchError = 0.05 - pitch;
        velPitch += pitchError * 14 * dt;
        pitch = Math.max(-0.92, Math.min(0.92, pitch));

        if (!prefersReducedMotion && !isHovered && Math.abs(velYaw) < 0.08) {
          const targetRestYaw = -0.18 + Math.sin(now * 0.00075) * 0.12;
          yaw += (targetRestYaw - (yaw % (Math.PI * 2))) * 0.9 * dt;
        }
      }

      hoverX += (hoverTargetX - hoverX) * Math.min(1, dt * 10);
      hoverY += (hoverTargetY - hoverY) * Math.min(1, dt * 10);

      const targetAero = THREE.MathUtils.clamp(-velYaw * 0.16, -1.0, 1.0);
      aeroFlexVel += ((targetAero - aeroFlex) * 58 - aeroFlexVel * 9.5) * dt;
      aeroFlex += aeroFlexVel * dt;

      cornerCurlVel += ((targetCornerCurl - cornerCurl) * 48 - cornerCurlVel * 8.5) * dt;
      cornerCurl += cornerCurlVel * dt;

      const floatY = prefersReducedMotion ? 0 : Math.sin(now * 0.00135) * 0.045;
      pivot.rotation.y = yaw + hoverY;
      pivot.rotation.x = pitch + hoverX;
      pivot.position.y = floatY;
      pivot.position.z += ((isHovered ? 0.18 : 0) - pivot.position.z) * Math.min(1, dt * 10);

      deformPaper(now * 0.001, aeroFlex, cornerCurl);

      const projectedWidth = Math.max(0.28, Math.abs(Math.cos(pivot.rotation.y)));
      shadowMesh.scale.x = projectedWidth * (1 - floatY * 0.45);
      shadowMesh.scale.y = 1 + Math.abs(Math.sin(pivot.rotation.x)) * 0.35;
      shadowMesh.material.opacity = (0.5 - floatY * 0.85) * (0.55 + projectedWidth * 0.45);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        startLoop();
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });
    io.observe(container);

    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointerenter', onPointerEnter);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      geometry.dispose();
      shadowGeo.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      shadowMat.dispose();
      if (frontTex) frontTex.dispose();
      backTex.dispose();
      grainTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div className="hero-paper-stage">
      <div
        ref={mountRef}
        className="hero-paper-canvas"
        role="button"
        tabIndex={0}
        aria-label="Interactive 3D paper resume with physics. Drag or flick to rotate 360 degrees, click or press Enter to open full PDF."
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenResume();
          }
        }}
      />
      <div className="hero-paper-caption">
        <span>drag or flick 360°</span>
        <span className="hero-paper-dot">·</span>
        <button type="button" onClick={onOpenResume} className="hero-paper-open-btn">
          click sheet to preview pdf ↗
        </button>
      </div>
    </div>
  );
});

PaperResume3D.displayName = 'PaperResume3D';
export default PaperResume3D;
