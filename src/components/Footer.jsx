import React from 'react';

export function Footer() {
  return (
    <footer className="bg-eixo-dark text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          <div>
            <img
              src="/logo_eixo_dark.svg"
              alt="EixoInnova"
              className="h-16 w-auto object-contain mb-4"
            />
            <p className="text-sm text-gray-300 leading-relaxed max-w-sm">
              Eixo AI-Gate trata la inteligencia artificial como un activo estratégico con
              planificación horaria, control de API y trazabilidad energética.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-eixo-green mb-4">
              Arquitectura del Sistema
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <a href="#flujo" className="hover:text-eixo-green transition-colors">
                  01–04 · Flujo de Gobernanza AI-Gate
                </a>
              </li>
              <li>
                <a href="#agenda" className="hover:text-eixo-green transition-colors">
                  Calendario de Ventanas & Simulador API
                </a>
              </li>
              <li>
                <a href="#extensiones" className="hover:text-eixo-green transition-colors">
                  Telemetría de Enchufes & Benchmarks
                </a>
              </li>
              <li>
                <a href="#reservas" className="hover:text-eixo-green transition-colors">
                  Reserva de Cita para Generación de Cursos
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-eixo-green mb-4">
              Stack & Cumplimiento
            </h3>
            <div className="font-mono text-xs text-gray-300 space-y-2 bg-white/5 p-4 rounded-xl border border-white/10">
              <p>ORQUESTADOR: n8n + MySQL 8.0</p>
              <p>LLM INTERNO: Eixo-Private-70B (RGPD)</p>
              <p>TELEMETRÍA: MQTT Smart Plugs (W / kWh)</p>
              <p className="text-eixo-green pt-1">ESTADO GATEWAY: OPERATIVO</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} EixoInnova. Sistema de Diseño v2 aplicado.</p>
          <p className="font-mono">DESIGN_SYSTEM_2.md // WCAG AA VERIFIED</p>
        </div>
      </div>
    </footer>
  );
}
