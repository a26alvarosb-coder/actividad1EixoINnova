import React from 'react';

export function Badge({ children, variant = 'outline', dotColor = 'bg-eixo-green', className = '' }) {
  const styles =
    variant === 'solid'
      ? 'bg-eixo-blue text-white border border-eixo-blue'
      : 'bg-white text-eixo-blue border border-eixo-blue/25';

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-xs uppercase tracking-wider font-medium ${styles} ${className}`}
    >
      <span className={`w-2 h-2 ${dotColor} inline-block shrink-0`} aria-hidden="true" />
      {children}
    </span>
  );
}
