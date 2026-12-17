import React from 'react';

export function SectionTitle({ eyebrow, title, subtitle, align = 'left' }) {
  const isCenter = align === 'center';
  return (
    <div className={`mb-12 ${isCenter ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}`}>
      {eyebrow && (
        <div className={`inline-flex items-center gap-2.5 mb-3 ${isCenter ? 'justify-center' : ''}`}>
          <span className="w-2.5 h-2.5 bg-eixo-green inline-block shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-eixo-blue">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="text-3xl md:text-4xl font-extrabold text-eixo-dark tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base md:text-lg text-eixo-gray-text leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
