'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface NewsShowcase3DProps {
  imageSrc: string;
  isFlipped: boolean;
  isZoomed: boolean;
  onCardClick?: () => void;
  onBackdropClick?: () => void;
}

const CARD_HEIGHT = 3.6;
const CARD_ASPECT = 846 / 1600;
const CARD_WIDTH = CARD_HEIGHT * CARD_ASPECT;
const CARD_DEPTH = 0.055;

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  return shape;
}

function createBackSummaryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1936;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm editorial paper background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#FCFBF9');
    bgGrad.addColorStop(1, '#F3EFE6');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle double editorial border
    ctx.strokeStyle = '#1B8A8D';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

    ctx.strokeStyle = 'rgba(140, 24, 62, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);

    // Top publication header
    ctx.fillStyle = '#8C183E';
    ctx.font = '600 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAKKAL KURAL  •  PRESS FEATURE', canvas.width / 2, 165);

    // Divider line
    ctx.fillStyle = '#1B8A8D';
    ctx.fillRect(canvas.width / 2 - 120, 198, 240, 4);

    // Hospital Name
    ctx.fillStyle = '#0A5C5E';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText('KRISHNA HOSPITAL', canvas.width / 2, 290);

    ctx.fillStyle = '#5B4A51';
    ctx.font = '500 28px sans-serif';
    ctx.fillText('Ramanathapuram', canvas.width / 2, 340);

    // Achievement Heading
    ctx.fillStyle = '#2D1A22';
    ctx.font = '700 54px Georgia, serif';
    const headingLines = [
      'Surgical & Maternity',
      'Milestone Achievement',
    ];
    headingLines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 490 + i * 70);
    });

    // Tamil headline card box
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(27, 138, 141, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(108, 670, canvas.width - 216, 360, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1B8A8D';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('TAMIL NEWS HEADLINE', canvas.width / 2, 735);

    ctx.fillStyle = '#2D1A22';
    ctx.font = '600 36px sans-serif';
    const tamilLines = [
      '“ராமநாதபுரத்தில் குழந்தையுடன்',
      '10 கிலோ கட்டி அகற்றி',
      'கிருஷ்ணா மருத்துவமனை சாதனை”',
    ];
    tamilLines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 815 + i * 62);
    });

    // English summary paragraph
    ctx.fillStyle = '#4A3B41';
    ctx.font = '400 34px sans-serif';
    const summaryLines = [
      'Our specialist surgical and maternity',
      'team safely delivered a newborn while',
      'successfully removing a 10 kg tumor',
      'during childbirth in Ramanathapuram.',
    ];
    summaryLines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 1170 + i * 54);
    });

    // Bottom callout strip
    ctx.fillStyle = '#052F30';
    ctx.beginPath();
    ctx.roundRect(140, 1520, canvas.width - 280, 140, 20);
    ctx.fill();

    ctx.fillStyle = '#FCFBF9';
    ctx.font = '600 30px sans-serif';
    ctx.fillText('Use "Read Full Article" below', canvas.width / 2, 1582);
    ctx.fillStyle = '#7CE0E3';
    ctx.font = '400 26px sans-serif';
    ctx.fillText('makkalkural.net/ramanathapuram-5', canvas.width / 2, 1628);

    // Footer instruction
    ctx.fillStyle = '#7A5F6A';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Drag to rotate in 3D or flip back to clipping', canvas.width / 2, 1800);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(180, 240, 242, 0.6)');
    grad.addColorStop(1, 'rgba(27, 138, 141, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function NewsShowcase3D({
  imageSrc,
  isFlipped,
  isZoomed,
  onCardClick,
  onBackdropClick,
}: NewsShowcase3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isFlippedRef = useRef(isFlipped);
  const isZoomedRef = useRef(isZoomed);
  const onCardClickRef = useRef(onCardClick);
  const onBackdropClickRef = useRef(onBackdropClick);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    isFlippedRef.current = isFlipped;
  }, [isFlipped]);

  useEffect(() => {
    isZoomedRef.current = isZoomed;
  }, [isZoomed]);

  useEffect(() => {
    onCardClickRef.current = onCardClick;
  }, [onCardClick]);

  useEffect(() => {
    onBackdropClickRef.current = onBackdropClick;
  }, [onBackdropClick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const fallbackTimer = setTimeout(() => setWebglUnsupported(true), 0);
      return () => clearTimeout(fallbackTimer);
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    const computeBaseCameraZ = (aspect: number) => {
      const vFovRad = (camera.fov * Math.PI) / 180;
      const tanHalf = Math.tan(vFovRad / 2);
      const distForHeight = CARD_HEIGHT / 0.65 / (2 * tanHalf);
      const distForWidth = CARD_WIDTH / 0.82 / (2 * tanHalf * Math.max(aspect, 0.35));
      return Math.max(distForHeight, distForWidth);
    };

    let baseCameraZ = computeBaseCameraZ(width / height);
    camera.position.set(0, 0.08, baseCameraZ);

    // Lighting setup for physical frame & paper sheen
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.6);
    keyLight.position.set(2.5, 3.5, 5);
    scene.add(keyLight);

    const tealRimLight = new THREE.PointLight(0x24a8ac, 5.5, 14);
    tealRimLight.position.set(-3.2, -1.5, 2.8);
    scene.add(tealRimLight);

    const accentRimLight = new THREE.PointLight(0x8c183e, 3.2, 12);
    accentRimLight.position.set(3.2, 1.8, 2.2);
    scene.add(accentRimLight);

    const pointerSpot = new THREE.PointLight(0xffffff, 2.2, 10);
    pointerSpot.position.set(0, 0, 4.2);
    scene.add(pointerSpot);

    // Ambient floating dust/bokeh particles
    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1.8;
      speeds[i] = 0.15 + Math.random() * 0.35;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Plaque Group
    const cardGroup = new THREE.Group();
    cardGroup.position.set(0, 0.12, 0);
    cardGroup.rotation.set(0.08, -0.55, 0); // Entrance sweep start
    cardGroup.scale.setScalar(0.86);
    scene.add(cardGroup);

    // Bevelled metallic/teal frame backing
    const frameW = CARD_WIDTH + 0.085;
    const frameH = CARD_HEIGHT + 0.085;
    const frameShape = createRoundedRectShape(frameW, frameH, 0.09);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 16,
    });
    frameGeo.center();

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c4749'),
      metalness: 0.45,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    cardGroup.add(frameMesh);

    // Subtle inner warm cream mat border on front
    const matGeo = new THREE.PlaneGeometry(CARD_WIDTH + 0.035, CARD_HEIGHT + 0.035);
    const matMaterial = new THREE.MeshStandardMaterial({
      color: 0xfcfbf9,
      roughness: 0.65,
      metalness: 0.05,
    });
    const matMesh = new THREE.Mesh(matGeo, matMaterial);
    matMesh.position.z = CARD_DEPTH / 2 + 0.016;
    cardGroup.add(matMesh);

    // Front Face: Newspaper Clipping Texture
    const textureLoader = new THREE.TextureLoader();
    const frontTexture = textureLoader.load(imageSrc, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      tex.needsUpdate = true;
    });
    frontTexture.colorSpace = THREE.SRGBColorSpace;

    const frontGeo = new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT);
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.42,
      metalness: 0.03,
    });
    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = CARD_DEPTH / 2 + 0.02;
    cardGroup.add(frontMesh);

    // Back Face: Editorial Summary Canvas Texture
    const backTexture = createBackSummaryTexture();
    backTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const backGeo = new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT);
    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      roughness: 0.5,
      metalness: 0.04,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -(CARD_DEPTH / 2 + 0.02);
    cardGroup.add(backMesh);

    // Interactive state
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragDistance = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let panY = 0;
    let currentScale = 0.86;
    let animFrameId = 0;
    const clock = new THREE.Clock();

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (isDragging) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        dragDistance += Math.hypot(dx, dy);
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        if (isZoomedRef.current) {
          // When zoomed in, vertical drag smoothly pans up/down the clipping
          panY = THREE.MathUtils.clamp(panY + dy * 0.0055, -1.15, 1.15);
          dragRotY = THREE.MathUtils.clamp(dragRotY + dx * 0.004, -0.45, 0.45);
        } else {
          dragRotY = THREE.MathUtils.clamp(dragRotY + dx * 0.009, -Math.PI * 1.1, Math.PI * 1.1);
          dragRotX = THREE.MathUtils.clamp(dragRotX + dy * 0.006, -0.45, 0.45);
        }
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }

      // If it was a clean tap/click without dragging, raycast to distinguish card vs backdrop
      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndcPointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(ndcPointer, camera);
        const hits = raycaster.intersectObject(cardGroup, true);

        if (hits.length > 0) {
          onCardClickRef.current?.();
        } else {
          onBackdropClickRef.current?.();
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (isZoomedRef.current) {
        e.preventDefault();
        panY = THREE.MathUtils.clamp(panY - e.deltaY * 0.0022, -1.15, 1.15);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      baseCameraZ = computeBaseCameraZ(w / h);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerUp);
    domEl.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', handleResize);

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Gentle ambient particle drift
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + speeds[i] * 0.004;
        if (y > 4.5) y = -4.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = Math.sin(elapsed * 0.08) * 0.08 + pointerX * 0.04;

      // Reset pan when unzoomed
      if (!isZoomedRef.current) {
        panY = THREE.MathUtils.lerp(panY, 0, 0.1);
      }

      // Gently spring drag rotation back when released
      if (!isDragging) {
        dragRotY = THREE.MathUtils.lerp(dragRotY, 0, 0.055);
        dragRotX = THREE.MathUtils.lerp(dragRotX, 0, 0.075);
      }

      const baseFlipY = isFlippedRef.current ? Math.PI : 0;
      const hoverTiltY = isZoomedRef.current ? pointerX * 0.035 : pointerX * 0.14;
      const hoverTiltX = isZoomedRef.current ? -pointerY * 0.025 : -pointerY * 0.09;

      const targetRotY = baseFlipY + dragRotY + hoverTiltY;
      const targetRotX = dragRotX + hoverTiltX;

      cardGroup.rotation.y = THREE.MathUtils.lerp(cardGroup.rotation.y, targetRotY, 0.1);
      cardGroup.rotation.x = THREE.MathUtils.lerp(cardGroup.rotation.x, targetRotX, 0.1);

      // Subtle floating levitation
      const targetY = isZoomedRef.current ? 0.05 : 0.12 + Math.sin(elapsed * 1.4) * 0.035;
      cardGroup.position.y = THREE.MathUtils.lerp(cardGroup.position.y, targetY, 0.08);

      // Smooth entrance scale
      currentScale = THREE.MathUtils.lerp(currentScale, 1, 0.11);
      cardGroup.scale.setScalar(currentScale);

      // Smooth camera zoom & vertical pan
      const targetCamZ = isZoomedRef.current ? baseCameraZ * 0.54 : baseCameraZ;
      const targetCamY = isZoomedRef.current ? panY : 0.06;
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.1);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.1);

      // Move spotlight smoothly with cursor for tactile paper sheen
      pointerSpot.position.x = THREE.MathUtils.lerp(pointerSpot.position.x, pointerX * 2.8, 0.12);
      pointerSpot.position.y = THREE.MathUtils.lerp(pointerSpot.position.y, pointerY * 2.5, 0.12);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerUp);
      domEl.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);

      frameGeo.dispose();
      frameMat.dispose();
      matGeo.dispose();
      matMaterial.dispose();
      frontGeo.dispose();
      frontMat.dispose();
      frontTexture.dispose();
      backGeo.dispose();
      backMat.dispose();
      backTexture.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      renderer.dispose();

      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [imageSrc]);

  if (webglUnsupported) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <div className="max-h-[72svh] aspect-[846/1600] rounded-2xl overflow-hidden shadow-2xl border-4 border-white/80 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt="Makkal Kural newspaper coverage of Krishna Hospital"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D newspaper press clipping. Drag to rotate."
    />
  );
}
