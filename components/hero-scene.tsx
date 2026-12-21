'use client';

import { useEffect, useRef, useState } from 'react';

const liveEvents = [
  { initials: 'MJ', label: 'Maya joined through your link', delta: '+1', tone: 'bg-ember' },
  { initials: 'RS', label: 'Ravi moved up 2 spots', delta: '+2', tone: 'bg-plum' },
  { initials: 'AK', label: 'Atlas passed 1,200 signups', delta: '+38', tone: 'bg-moss' },
  { initials: 'LP', label: 'Leo unlocked early access', delta: '✓', tone: 'bg-gold' },
];

export default function HeroScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef<number | null>(null);
  const [liveIndex, setLiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setLiveIndex((index) => (index + 1) % liveEvents.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const animate = () => {
      current.current.x += (target.current.x - current.current.x) * 0.08;
      current.current.y += (target.current.y - current.current.y) * 0.08;
      node.style.transform = `rotateX(${current.current.y * -7}deg) rotateY(${current.current.x * 9}deg)`;
      frame.current = requestAnimationFrame(animate);
    };

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      target.current = {
        x: (event.clientX - rect.left) / rect.width - 0.5,
        y: (event.clientY - rect.top) / rect.height - 0.5,
      };
    };
    const onLeave = () => {
      target.current = { x: 0, y: 0 };
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    node.addEventListener('pointerleave', onLeave);
    frame.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  const live = liveEvents[liveIndex];

  return (
    <div className="scene relative mx-auto h-[380px] w-full max-w-[540px] select-none sm:h-[500px]" aria-hidden>
      <div className="aurora opacity-80" aria-hidden />
      <div className="absolute inset-x-4 bottom-0 h-36 grid-floor opacity-70" aria-hidden />

      <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 sm:h-[440px] sm:w-[440px]" aria-hidden>
        <div className="ring-conic absolute inset-0 animate-orbit rounded-full opacity-60" />
        <div className="absolute inset-5 rounded-full border border-ink/10" />
        <div className="absolute inset-14 animate-spin-slower rounded-full border border-dashed border-ink/10" />
        <div className="absolute inset-24 rounded-full border border-ember/10" />
      </div>

      <div className="cube-stage absolute left-[-2%] top-[42%] hidden h-[86px] w-[86px] opacity-90 sm:block" aria-hidden>
        <div className="cube">
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
        </div>
      </div>

      <div className="cube-stage cube-stage-sm absolute right-[1%] top-[38%] hidden h-[54px] w-[54px] opacity-60 sm:block" aria-hidden>
        <div className="cube cube-slow">
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
          <span className="cube-face" />
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        <div className="h-full w-full rounded-full border border-ember/10 [transform:rotateX(72deg)_rotateZ(-18deg)]" />
        <div className="absolute inset-10 rounded-full border border-gold/15 [transform:rotateX(72deg)_rotateZ(-18deg)]" />
      </div>

      <div ref={ref} className="scene-3d absolute inset-0 transition-transform duration-300 ease-out">
        {[0, 1, 2].map((layer) => (
          <div
            key={layer}
            className="pointer-events-none absolute left-1/2 top-1/2 w-[252px] -translate-x-1/2 -translate-y-1/2 sm:w-[318px]"
            style={{
              transform: `translate3d(calc(-50% + ${layer * 9 - 9}px), calc(-50% + ${layer * 11 - 4}px), ${12 + layer * 14}px) rotateY(-9deg) rotateX(3deg)`,
              opacity: 0.5 - layer * 0.12,
            }}
            aria-hidden
          >
            <div className="h-[306px] rounded-2xl border border-white/60 bg-white/30 shadow-[0_30px_80px_-40px_rgba(17,17,16,0.45)]" />
          </div>
        ))}

        <div
          className="scene-layer absolute left-1/2 top-[50%] w-[252px] -translate-x-1/2 -translate-y-1/2 sm:w-[318px]"
          style={{ transform: 'translate3d(-50%, -50%, 90px) rotateY(-9deg) rotateX(3deg)' }}
        >
          <div className="hero-card-float">
            <div className="glass relative overflow-hidden rounded-2xl p-4 sm:p-5">
              <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-ember/10 blur-2xl" aria-hidden />
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-moss" />
                  </span>
                  Live waitlist
                </span>
                <span className="font-mono text-[10px] text-ink-mute">/w/atlas</span>
              </div>
              <h3 className="mt-4 font-display text-2xl text-ink">Atlas</h3>
              <p className="mt-1 text-xs leading-5 text-ink-mute">
                Notes that link themselves. Join the first build.
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex h-9 items-center rounded-lg border border-ink/10 bg-white/80 px-3 text-[11px] text-ink-mute">
                  you@studio.com
                </div>
                <div className="relative flex h-9 items-center justify-center overflow-hidden rounded-lg bg-ember text-[11px] font-semibold text-white shine">
                  Join the waitlist
                  <span className="absolute right-3 text-white/60">↗</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {['AK', 'MJ', 'RS', 'LP'].map((initials, index) => (
                    <span
                      key={initials}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold text-white ${
                        ['bg-ember', 'bg-plum', 'bg-moss', 'bg-gold'][index]
                      }`}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] font-semibold text-ink-soft">1,284 waiting</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div className="hero-progress h-full rounded-full bg-gradient-to-r from-ember via-gold to-plum" />
              </div>
              <div className="mt-3 flex items-center justify-between whitespace-nowrap text-[8px] uppercase tracking-[0.08em] text-ink-mute sm:text-[9px] sm:tracking-[0.14em]">
                <span>68% to early access</span>
                <span className="text-moss">+38% this week</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="scene-layer absolute left-[-5%] top-[-1%] hidden w-[172px] sm:block lg:hidden xl:block"
          style={{ transform: 'translate3d(0, 0, 190px) rotateY(12deg)' }}
        >
          <div className="glass hero-chip-float rounded-xl p-3.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-mute">Your position</p>
            <p className="mt-1 font-display text-3xl text-ink">#184</p>
            <p className="mt-0.5 text-[10px] text-moss">↑ moved up 3 spots</p>
          </div>
        </div>

        <div
          className="scene-layer absolute bottom-[-2%] right-[-5%] hidden w-[204px] sm:block lg:hidden xl:block"
          style={{ transform: 'translate3d(0, 0, 160px) rotateY(-14deg)' }}
        >
          <div className="glass hero-chip-float rounded-xl p-3.5 [animation-delay:900ms]">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-mute">Signups · 7d</p>
              <span className="text-[9px] font-semibold text-moss">+38%</span>
            </div>
            <svg viewBox="0 0 160 56" className="mt-2 h-14 w-full" aria-hidden>
              <defs>
                <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4502E" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#D4502E" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 46 L20 40 L40 42 L60 30 L80 33 L100 20 L120 22 L140 10 L160 6 L160 56 L0 56 Z"
                fill="url(#hero-area)"
              />
              <path
                className="hero-line"
                d="M0 46 L20 40 L40 42 L60 30 L80 33 L100 20 L120 22 L140 10 L160 6"
                fill="none"
                stroke="#D4502E"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div
          className="scene-layer absolute right-[1%] top-[3%] hidden animate-float sm:block"
          style={{ transform: 'translate3d(0, 0, 140px)', animationDelay: '400ms' }}
        >
          <div className="glass rounded-full px-3 py-1.5 text-[10px] font-semibold text-ink-soft shadow-card">
            <span className="text-ink-mute">Referral</span> <span className="text-ink">+12 today</span>
          </div>
        </div>

        <div
          className="scene-layer absolute bottom-[4%] left-[0%] hidden animate-float sm:block"
          style={{ transform: 'translate3d(0, 0, 130px)', animationDelay: '1300ms' }}
        >
          <div className="glass rounded-full px-3 py-1.5 text-[10px] font-semibold text-ink-soft shadow-card">
            <span className="text-ink-mute">Delivery</span> <span className="text-ink">98.6%</span>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-[-3%] left-1/2 hidden sm:block" style={{ transform: 'translate3d(-50%, 0, 300px)' }} aria-hidden>
          <div
            key={liveIndex}
            className="animate-pop glass flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-semibold text-ink-soft shadow-card"
          >
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[8px] font-bold text-white ${live.tone}`}>
              {live.initials}
            </span>
            <span className="max-w-[180px] truncate">{live.label}</span>
            <span className="text-moss">{live.delta}</span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 -bottom-3 flex justify-center" aria-hidden>
        <span className="h-10 w-px bg-gradient-to-b from-ember/0 via-ember/40 to-ember/0" />
      </div>
    </div>
  );
}
