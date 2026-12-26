'use client';
import { useEffect, useRef } from 'react';

// Fades and lifts content in as it scrolls into view. Content stays visible without JavaScript.
export default function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    el.classList.add('reveal-ready');
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { el.classList.add('reveal-in'); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
