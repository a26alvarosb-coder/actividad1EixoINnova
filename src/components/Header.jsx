import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, ShieldAlert } from 'lucide-react';
import { Button } from './Button';

const NAV_ITEMS = [
  { id: 'flujo', label: 'El Eixo (4 Reglas)' },
  { id: 'agenda', label: 'Agenda & API Gate' },
  { id: 'extensiones', label: 'Energía & Modelos' },
  { id: 'reservas', label: 'Cita Cursos' },
];

export function Header({ activeSection, emergencyBypass, onToggleEmergency }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-eixo-blue focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
      >
        Saltar al contenido
      </a>
      <header
        className={`sticky top-0 z-40 transition-shadow duration-200 bg-white/90 backdrop-blur border-b border-gray-100 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#"
            className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-eixo-blue rounded-lg"
            aria-label="Inicio EixoInnova AI-Gate"
          >
            <img
              src="/logo_eixo_icon_2.svg"
              alt="Isotipo EixoInnova"
              className="h-9 w-9 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight leading-none">
                <span className="text-eixo-blue">Eixo</span>
                <span className="text-eixo-green-dark">Innova</span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-eixo-gray-text mt-0.5">
                AI-GATE // GOBERNANZA
              </span>
            </div>
          </a>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-eixo-blue rounded ${
                    isActive ? 'text-eixo-blue' : 'text-eixo-gray-text hover:text-eixo-dark'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {isActive && (
                      <span className="w-1.5 h-1.5 bg-eixo-green inline-block" aria-hidden="true" />
                    )}
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="eixo-nav-underline"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-0.5 bg-eixo-green"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Button
              variant={emergencyBypass ? 'secondary' : 'outline'}
              size="sm"
              onClick={onToggleEmergency}
              aria-pressed={emergencyBypass}
            >
              <ShieldAlert className="w-4 h-4" />
              {emergencyBypass ? 'Bypass Urgente ACTIVO' : 'Activar Prioridad Urgente'}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-eixo-dark hover:bg-eixo-gray-light focus:outline-none focus-visible:ring-2 focus-visible:ring-eixo-blue"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white border-b border-gray-100 px-4 py-4 space-y-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-semibold text-eixo-dark hover:text-eixo-blue"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-gray-100">
              <Button
                variant={emergencyBypass ? 'secondary' : 'outline'}
                size="sm"
                className="w-full"
                onClick={() => {
                  onToggleEmergency();
                  setMobileOpen(false);
                }}
              >
                <ShieldAlert className="w-4 h-4" />
                {emergencyBypass ? 'Bypass Urgente ACTIVO' : 'Activar Prioridad Urgente'}
              </Button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
