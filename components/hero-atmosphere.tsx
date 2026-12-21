'use client';

import { useEffect, useRef } from 'react';

type Point = { x: number; y: number; z: number; hue: number; size: number };

const PALETTE = ['212, 80, 46', '231, 169, 60', '75, 46, 79'];

function spherePoints(count: number): Point[] {
  const points: Point[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / Math.max(1, count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = index * golden;
    points.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
      hue: index % PALETTE.length,
      size: 0.7 + ((index * 37) % 10) / 10,
    });
  }
  return points;
}

function orbitPoints(count: number, radius: number, tilt: number, phase: number): Point[] {
  const points: Point[] = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 + phase;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = Math.sin(angle + phase) * 0.12;
    points.push({
      x,
      y: y * Math.cos(tilt) - z * Math.sin(tilt),
      z: y * Math.sin(tilt) + z * Math.cos(tilt),
      hue: index % PALETTE.length,
      size: 0.7,
    });
  }
  return points;
}

export default function HeroAtmosphere({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let running = true;
    let start = performance.now();

    const sphere = spherePoints(window.innerWidth < 700 ? 96 : 170);
    const orbits = [
      orbitPoints(96, 1.42, 0.42, 0),
      orbitPoints(96, 1.68, -0.34, 1.4),
      orbitPoints(80, 1.18, 1.05, 2.7),
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      if (!running) return;
      const time = reduced ? 0 : now - start;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      const cx = width * 0.52;
      const cy = height * 0.47;
      const base = Math.min(width, height) * 0.34;
      const fov = 2.6;
      const rotY = time * 0.00009 + pointer.x * 0.55;
      const rotX = -0.2 + pointer.y * 0.34;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      context.clearRect(0, 0, width, height);

      const project = (point: Point, radius: number) => {
        const x1 = point.x * cosY - point.z * sinY;
        const z1 = point.x * sinY + point.z * cosY;
        const y1 = point.y * cosX - z1 * sinX;
        const z2 = point.y * sinX + z1 * cosX;
        const scale = fov / (fov + z2 * 0.72);
        return {
          x: cx + x1 * radius * scale,
          y: cy + y1 * radius * scale,
          z: z2,
          scale,
        };
      };

      const projected = sphere.map((point) => ({ ...project(point, base), point }));

      context.lineWidth = 0.7;
      context.strokeStyle = 'rgba(212, 80, 46, 0.12)';
      context.beginPath();
      for (let a = 0; a < projected.length; a += 1) {
        const first = projected[a];
        if (first.z < -0.25) continue;
        for (let b = a + 1; b < projected.length; b += 1) {
          const second = projected[b];
          if (second.z < -0.25) continue;
          const dx = first.x - second.x;
          const dy = first.y - second.y;
          if (dx * dx + dy * dy > 7200) continue;
          context.moveTo(first.x, first.y);
          context.lineTo(second.x, second.y);
        }
      }
      context.stroke();

      for (const ring of orbits) {
        context.beginPath();
        ring.forEach((point, index) => {
          const next = project(point, base);
          if (index === 0) context.moveTo(next.x, next.y);
          else context.lineTo(next.x, next.y);
        });
        context.closePath();
        context.strokeStyle = 'rgba(231, 169, 60, 0.16)';
        context.lineWidth = 0.9;
        context.stroke();
      }

      for (const item of projected) {
        const alpha = 0.14 + ((item.z + 1) / 2) * 0.55;
        const radius = item.point.size * item.scale * (item.z > 0 ? 1.25 : 0.85);
        context.beginPath();
        context.fillStyle = `rgba(${PALETTE[item.point.hue]}, ${alpha})`;
        context.arc(item.x, item.y, Math.max(0.5, radius), 0, Math.PI * 2);
        context.fill();
      }

      const glow = context.createRadialGradient(cx, cy, 0, cx, cy, base * 1.5);
      glow.addColorStop(0, 'rgba(212, 80, 46, 0.055)');
      glow.addColorStop(0.45, 'rgba(231, 169, 60, 0.035)');
      glow.addColorStop(1, 'rgba(212, 80, 46, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      if (!reduced) frame = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduced) {
        start = performance.now();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(frame);
      }
    };
    const onResize = () => {
      resize();
      if (reduced) draw(performance.now());
    };

    resize();
    draw(performance.now());

    const observer = new IntersectionObserver(
      (entries) => {
        running = (entries[0]?.isIntersecting ?? true) && !document.hidden;
        if (running && !reduced) {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(frame);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    />
  );
}
