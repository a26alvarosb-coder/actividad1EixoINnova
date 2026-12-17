import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-eixo-blue text-white hover:bg-eixo-blue-dark focus-visible:ring-eixo-blue shadow-sm',
    secondary:
      'bg-eixo-green text-eixo-dark hover:bg-eixo-green-dark focus-visible:ring-eixo-green shadow-sm',
    outline:
      'border-2 border-eixo-green text-eixo-dark hover:bg-eixo-green focus-visible:ring-eixo-green bg-white',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
