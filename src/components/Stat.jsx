import React, { useEffect, useState, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export function Stat({ value, prefix = '', suffix = '', label, monoNote }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplayValue(value);
      return;
    }
    if (!isInView) {
      setDisplayValue(0);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    let frameId;
    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Number.isInteger(value)
        ? Math.round(eased * value)
        : Number((eased * value).toFixed(2));
      setDisplayValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value, reduce]);

  return (
    <div ref={ref} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
      <div className="font-mono text-3xl md:text-4xl font-bold text-eixo-blue tracking-tight">
        <span className="sr-only">
          {prefix}
          {value}
          {suffix}
        </span>
        <span aria-hidden="true">
          {prefix}
          {displayValue}
          {suffix}
        </span>
      </div>
      <p className="mt-2 text-sm font-medium text-eixo-dark">{label}</p>
      {monoNote && (
        <p className="mt-1 font-mono text-xs text-eixo-gray-text">{monoNote}</p>
      )}
    </div>
  );
}
