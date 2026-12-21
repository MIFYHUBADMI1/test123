'use client';

import { useRef, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
}

export default function Tilt({ children, className = '', max = 8, glare = true }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const frame = useRef<number | null>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const node = ref.current;
    if (!node) return;
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (frame.current) cancelAnimationFrame(frame.current);
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    frame.current = requestAnimationFrame(() => {
      node.style.transform = `rotateX(${(0.5 - y) * max * 2}deg) rotateY(${(x - 0.5) * max * 2}deg) translateY(-2px)`;
      node.style.setProperty('--glare-x', `${x * 100}%`);
      node.style.setProperty('--glare-y', `${y * 100}%`);
    });
  }

  function onLeave() {
    const node = ref.current;
    if (!node) return;
    if (frame.current) cancelAnimationFrame(frame.current);
    node.style.transform = '';
  }

  return (
    <div
      ref={ref}
      className={`tilt relative ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerCancel={onLeave}
    >
      {glare ? <span className="tilt-glare" aria-hidden /> : null}
      <div className="tilt-inner h-full">{children}</div>
    </div>
  );
}
