import { useRef, useEffect, useState, type ReactNode } from 'react';

interface GlassCard3DProps {
  children: ReactNode;
  className?: string;
}

export default function GlassCard3D({ children, className = '' }: GlassCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });
  const rafId = useRef<number>(0);
  const floatOffset = useRef(0);

  useEffect(() => {
    // Floating animation
    let animationId: number;
    const floatAnimate = () => {
      floatOffset.current += 0.015;
      const floatY = Math.sin(floatOffset.current) * 6; // ±6px
      const floatRotate = Math.sin(floatOffset.current * 0.7) * 0.3; // subtle tilt

      if (!cardRef.current?.dataset.hovering) {
        setTransform(
          `perspective(1000px) translateY(${floatY}px) rotateX(${floatRotate}deg) rotateY(0deg)`
        );
      }
      animationId = requestAnimationFrame(floatAnimate);
    };
    floatAnimate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    cancelAnimationFrame(rafId.current);

    rafId.current = requestAnimationFrame(() => {
      const rect = cardRef.current!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5; // max ±5deg
      const rotateY = ((x - centerX) / centerX) * 5;

      const floatY = Math.sin(floatOffset.current) * 4;

      setTransform(
        `perspective(1000px) translateY(${floatY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`
      );
      setGlowPosition({
        x: (x / rect.width) * 100,
        y: (y / rect.height) * 100,
      });
    });
  };

  const handleMouseEnter = () => {
    if (cardRef.current) {
      cardRef.current.dataset.hovering = 'true';
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      delete cardRef.current.dataset.hovering;
    }
    setTransform(
      `perspective(1000px) translateY(0px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`
    );
    setGlowPosition({ x: 50, y: 50 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transform,
        transition: 'transform 0.15s ease-out',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        position: 'relative',
      }}
    >
      {/* Dynamic glow highlight that follows cursor */}
      <div
        style={{
          position: 'absolute',
          inset: -1,
          borderRadius: 'inherit',
          background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, rgba(20, 184, 166, 0.12) 0%, rgba(6, 182, 212, 0.06) 40%, transparent 70%)`,
          pointerEvents: 'none',
          zIndex: 0,
          transition: 'background 0.1s ease-out',
        }}
      />

      {/* Outer glow border */}
      <div
        style={{
          position: 'absolute',
          inset: -1,
          borderRadius: 'inherit',
          border: '1px solid rgba(20, 184, 166, 0.15)',
          boxShadow:
            '0 0 30px -5px rgba(20, 184, 166, 0.08), 0 0 60px -10px rgba(6, 182, 212, 0.06), inset 0 0 30px -10px rgba(20, 184, 166, 0.03)',
          pointerEvents: 'none',
          zIndex: 0,
          transition: 'box-shadow 0.3s ease-out',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
