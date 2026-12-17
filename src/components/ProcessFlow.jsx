import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, KeyRound, Siren, BatteryCharging } from 'lucide-react';
import { SectionTitle } from './SectionTitle';

const STEPS = [
  {
    num: '01',
    title: 'Franjas horarias por tipo de tarea',
    icon: CalendarClock,
    badge: 'PLANIFICACIÓN SEMANAL',
    accent: 'border-t-eixo-green',
    description:
      'El calendario habilita ventanas exclusivas para cada carga: producción de cursos en horario nocturno valle, informes y actas por la mañana, y desarrollo en días concretos.',
    detail: '22:00–06:00 Cursos · 09:00–13:00 Informes · Mar/Jue Dev',
  },
  {
    num: '02',
    title: 'Acceso a la IA por API según franja',
    icon: KeyRound,
    badge: 'GATEWAY ESTRICTO',
    accent: 'border-t-eixo-blue',
    description:
      'La pasarela abre y cierra endpoints automáticamente según el reloj de planificación. Fuera de la franja asignada, las peticiones devuelven HTTP 423 (Ventana Cerrada).',
    detail: 'Control automático de tokens/min y aislamiento de modelos',
  },
  {
    num: '03',
    title: 'Prioridad inmediata para lo urgente',
    icon: Siren,
    badge: 'BYPASS AUDITADO',
    accent: 'border-t-eixo-green',
    description:
      'Ante una incidencia crítica o entrega urgente, el modo Bypass salta la cola planificada, abre el acceso al instante y registra motivo, usuario y consumo extra.',
    detail: 'SLA inmediato con trazabilidad en base de datos',
  },
  {
    num: '04',
    title: 'Uso libre del sobrante',
    icon: BatteryCharging,
    badge: 'POOL EFICIENTE',
    accent: 'border-t-eixo-blue',
    description:
      'Toda capacidad de cómputo o ventana horaria no reservada pasa automáticamente al Pool Libre para consultas rápidas sin desperdiciar infraestructura ociosa.',
    detail: '0% capacidad muerta · Reparto dinámico de cuota',
  },
];

export function ProcessFlow() {
  const reduce = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <section id="flujo" className="py-20 md:py-24 bg-eixo-gray-light relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="ARQUITECTURA DEL EIXO"
          title="Cómo funciona la gobernanza de recursos de IA"
          subtitle="Dejamos de tratar la inteligencia artificial como un grifo abierto. Cuatro reglas conectadas ordenan qué modelo se usa, cuándo se abre su API y cuánta energía consume."
        />

        <div className="relative">
          {/* Línea de flujo azul -> verde */}
          <div
            className="hidden lg:block absolute top-7 left-6 right-6 h-1 bg-gradient-to-r from-eixo-blue via-eixo-blue to-eixo-green rounded-full"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isDimmed = hoveredIdx !== null && hoveredIdx !== index;

              return (
                <motion.div
                  key={step.num}
                  initial={reduce ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    ease: 'easeOut',
                    delay: reduce ? 0 : index * 0.15,
                  }}
                  onMouseEnter={() => setHoveredIdx(index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`flex flex-col transition-all duration-300 ${
                    isDimmed ? 'opacity-40 scale-[0.97]' : 'opacity-100 scale-100'
                  }`}
                >
                  {/* Nodo circular numerado en mono */}
                  <div className="flex items-center gap-3 mb-4">
                    <motion.div
                      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: false, amount: 0.2 }}
                      transition={{
                        duration: 0.4,
                        ease: 'easeOut',
                        delay: reduce ? 0 : index * 0.15,
                      }}
                      className={`w-14 h-14 rounded-full flex items-center justify-center font-mono text-base font-bold shadow-md border-4 border-eixo-gray-light z-10 ${
                        index % 2 === 0
                          ? 'bg-eixo-blue text-white'
                          : 'bg-eixo-green text-eixo-dark'
                      }`}
                    >
                      {step.num}
                    </motion.div>
                    <span className="font-mono text-xs uppercase tracking-wider text-eixo-blue font-semibold">
                      {step.badge}
                    </span>
                  </div>

                  {/* Card canónica con borde superior alterno 4px */}
                  <div
                    className={`flex-1 bg-white rounded-2xl border border-gray-100 border-t-4 ${step.accent} p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-eixo-blue/10 text-eixo-blue flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-eixo-dark tracking-tight mb-2.5">
                        {step.title}
                      </h3>
                      <p className="text-sm text-eixo-gray-text leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <p className="font-mono text-xs text-eixo-blue bg-eixo-gray-light px-3 py-2 rounded-lg">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
