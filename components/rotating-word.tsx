'use client';

import { useEffect, useState } from 'react';

const words = ['crowd', 'fanbase', 'queue', 'community'];

export default function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % words.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <span className="sr-only">growing audience</span>
      <span className="rotating-word" aria-hidden>
        <span key={words[index]} className="rotating-word-item">
          {words[index]}
        </span>
      </span>
    </>
  );
}
