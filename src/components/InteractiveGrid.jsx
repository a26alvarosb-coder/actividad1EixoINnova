import React, { useState, useEffect, useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';

export function InteractiveGrid({ variant = 'green' }) {
  const reduce = useReducedMotion();
  const [trail, setTrail] = useState([]);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / 44) * 44;
    const y = Math.floor((e.clientY - rect.top) / 44) * 44;
    const id = `${x}-${y}-${Date.now()}`;

    setTrail((prev) => [...prev.slice(-14), { id, x, y }]);
  }, []);

  useEffect(() => {
    if (trail.length === 0) return;
    const timer = setTimeout(() => {
      setTrail((prev) => prev.slice(1));
    }, 1200);
    return () => clearTimeout(timer);
  }, [trail]);

  if (reduce || isTouch) {
    return (
      <div
        className="absolute inset-0 bg-eixo-grid eixo-grid-mask pointer-events-none"
        aria-hidden="true"
      />
    );
  }

  const cellColor =
    variant === 'green' ? 'rgba(137,189,36,0.35)' : 'rgba(11,84,141,0.22)';

  return (
    <div
      onMouseMove={handleMouseMove}
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-eixo-grid eixo-grid-mask pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none">
        {trail.map((cell) => (
          <span
            key={cell.id}
            style={{
              left: cell.x,
              top: cell.y,
              width: 44,
              height: 44,
              backgroundColor: cellColor,
            }}
            className="absolute transition-opacity duration-1000 ease-out"
          />
        ))}
      </div>
    </div>
  );
}
