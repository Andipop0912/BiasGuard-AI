import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PARTICLE_COUNT = 150;
const CONNECTION_DISTANCE = 120;

export default function ThreeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ── Scene setup ──
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      1000
    );
    camera.position.z = 300;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // ── Clock for time-based animation ──
    const clock = new THREE.Clock();

    // ── Mouse tracking ──
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMouseMove);

    // ── Group to hold all objects (for global rotation) ──
    const group = new THREE.Group();
    scene.add(group);

    // ── Node positions & velocities ──
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const basePositions = new Float32Array(PARTICLE_COUNT * 3); // for sin-wave offset
    const spread = 400;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = (Math.random() - 0.5) * spread;
      const y = (Math.random() - 0.5) * spread;
      const z = (Math.random() - 0.5) * 200;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      velocities[i * 3] = (Math.random() - 0.5) * 0.25;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.25;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    }

    // ── Glowing node material ──
    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Create a glow sprite texture procedurally
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(100, 220, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(80, 200, 255, 0.8)');
    gradient.addColorStop(0.5, 'rgba(100, 140, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const glowTexture = new THREE.CanvasTexture(canvas);

    const nodeMaterial = new THREE.PointsMaterial({
      size: 6,
      map: glowTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: false,
      color: new THREE.Color(0x64dfff),
    });

    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    group.add(nodes);

    // ── Lines (dynamic connections) ──
    const maxLines = PARTICLE_COUNT * 10;
    const linePositions = new Float32Array(maxLines * 6);
    const lineColors = new Float32Array(maxLines * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    group.add(lines);

    // ── Color palette for lines ──
    const colorA = new THREE.Color(0x3b82f6); // blue
    const colorB = new THREE.Color(0x06b6d4); // cyan
    const colorC = new THREE.Color(0x8b5cf6); // purple
    const lerpColor = new THREE.Color();

    // ── Resize handler ──
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // ── Animation loop ──
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // ── Slow global rotation of entire group ──
      group.rotation.y = elapsed * 0.04;
      group.rotation.x = Math.sin(elapsed * 0.02) * 0.08;

      // ── Update node positions ──
      const posAttr = nodeGeometry.attributes.position as THREE.BufferAttribute;
      const halfSpread = spread / 2;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const iz = i * 3 + 2;

        // Apply velocity (drift)
        basePositions[ix] += velocities[ix];
        basePositions[iy] += velocities[iy];
        basePositions[iz] += velocities[iz];

        // Boundary wrapping with soft bounce
        if (basePositions[ix] > halfSpread || basePositions[ix] < -halfSpread) velocities[ix] *= -1;
        if (basePositions[iy] > halfSpread || basePositions[iy] < -halfSpread) velocities[iy] *= -1;
        if (basePositions[iz] > 100 || basePositions[iz] < -100) velocities[iz] *= -1;

        // ── Sin-wave floating (unique phase per particle) ──
        const phase = i * 0.37;
        const floatX = Math.sin(elapsed * 0.6 + phase) * 3.0;
        const floatY = Math.cos(elapsed * 0.5 + phase * 1.3) * 3.5;
        const floatZ = Math.sin(elapsed * 0.4 + phase * 0.7) * 2.0;

        // ── Mouse influence — gentle push ──
        const mouseOffsetX = mouse.x * (i % 3 === 0 ? 1 : -0.5) * 8;
        const mouseOffsetY = mouse.y * (i % 2 === 0 ? 1 : -0.5) * 8;

        // Final position = base + float + mouse
        positions[ix] = basePositions[ix] + floatX + mouseOffsetX;
        positions[iy] = basePositions[iy] + floatY + mouseOffsetY;
        positions[iz] = basePositions[iz] + floatZ;
      }
      posAttr.needsUpdate = true;

      // ── Update connection lines ──
      let lineIdx = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        for (let j = i + 1; j < PARTICLE_COUNT; j++) {
          if (lineIdx >= maxLines) break;

          const dx = positions[i * 3] - positions[j * 3];
          const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
          const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < CONNECTION_DISTANCE) {
            const alpha = 1 - dist / CONNECTION_DISTANCE;

            // Color interpolation based on particle indices
            const t = (i + j) / (PARTICLE_COUNT * 2);
            if (t < 0.5) {
              lerpColor.lerpColors(colorA, colorB, t * 2);
            } else {
              lerpColor.lerpColors(colorB, colorC, (t - 0.5) * 2);
            }

            const idx = lineIdx * 6;
            linePositions[idx] = positions[i * 3];
            linePositions[idx + 1] = positions[i * 3 + 1];
            linePositions[idx + 2] = positions[i * 3 + 2];
            linePositions[idx + 3] = positions[j * 3];
            linePositions[idx + 4] = positions[j * 3 + 1];
            linePositions[idx + 5] = positions[j * 3 + 2];

            lineColors[idx] = lerpColor.r * alpha;
            lineColors[idx + 1] = lerpColor.g * alpha;
            lineColors[idx + 2] = lerpColor.b * alpha;
            lineColors[idx + 3] = lerpColor.r * alpha;
            lineColors[idx + 4] = lerpColor.g * alpha;
            lineColors[idx + 5] = lerpColor.b * alpha;

            lineIdx++;
          }
        }
        if (lineIdx >= maxLines) break;
      }

      // Clear remaining lines
      for (let k = lineIdx * 6; k < maxLines * 6; k++) {
        linePositions[k] = 0;
        lineColors[k] = 0;
      }

      lineGeometry.attributes.position.needsUpdate = true;
      lineGeometry.attributes.color.needsUpdate = true;
      lineGeometry.setDrawRange(0, lineIdx * 2);

      // ── Subtle node pulse (size oscillation) ──
      nodeMaterial.size = 5.5 + Math.sin(elapsed * 1.2) * 1.0;

      // ── Camera parallax (follows mouse smoothly) ──
      camera.position.x += (mouse.x * 20 - camera.position.x) * 0.03;
      camera.position.y += (mouse.y * 20 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);

      // ── Render ──
      renderer.render(scene, camera);
    };

    // Start the animation loop
    animate();

    // ── Cleanup ──
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);

      nodeGeometry.dispose();
      nodeMaterial.dispose();
      glowTexture.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      renderer.dispose();

      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}
