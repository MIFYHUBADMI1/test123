import type { CSSProperties } from 'react';

const faces = [0, 1, 2, 3, 4, 5];
const cubeStyle = { '--cube-size': '30px' } as CSSProperties;

export default function SectionShapes({
  flip = false,
  className = '',
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div
        className={`absolute ${flip ? 'left-[-10%]' : 'right-[-8%]'} top-4 h-72 w-72 rounded-full bg-ember/[0.07] blur-3xl`}
      />
      <div
        className={`absolute ${flip ? 'right-[-6%]' : 'left-[-6%]'} bottom-0 h-64 w-64 rounded-full bg-gold/[0.08] blur-3xl`}
      />
      <div
        className={`orbit-3d absolute ${flip ? 'left-[6%]' : 'right-[8%]'} top-[18%] hidden h-44 w-44 sm:block`}
      />
      <div
        className={`cube-stage absolute ${flip ? 'right-[7%]' : 'left-[5%]'} bottom-[12%] hidden h-16 w-16 animate-float opacity-50 sm:block`}
        style={cubeStyle}
      >
        <div className="cube cube-slow">
          {faces.map((face) => (
            <span key={face} className="cube-face" />
          ))}
        </div>
      </div>
      <span
        className={`absolute ${flip ? 'left-[38%]' : 'right-[30%]'} top-[10%] h-2 w-2 animate-float rounded-full bg-ember/50 shadow-glow [animation-delay:1.2s]`}
      />
      <span
        className={`absolute ${flip ? 'right-[18%]' : 'left-[16%]'} bottom-[22%] h-1.5 w-1.5 animate-float rounded-full bg-gold/70 [animation-delay:2.4s]`}
      />
    </div>
  );
}
