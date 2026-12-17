import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plug, Cpu, Lock, CheckCircle } from 'lucide-react';
import { SMART_PLUGS, MODEL_BENCHMARKS } from '../data/aiGateData';
import { SectionTitle } from './SectionTitle';
import { Badge } from './Badge';

export function ExtensionsPanel() {
  const reduce = useReducedMotion();

  return (
    <section id="extensiones" className="py-20 md:py-24 bg-eixo-gray-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="EXTENSIONES DE CONTROL & SOBERANÍA"
          title="Telemetría eléctrica, selección de modelo y API privada"
          subtitle="Saber exactamente qué cuesta cada tarea en vatios, qué modelo rinde mejor sin sobredimensionar y mantener los datos internos bajo nuestra propia API."
        />

        {/* Bloque 1: Enchufes inteligentes vinculados a tareas */}
        <div className="mb-14">
          <div className="flex items-center gap-2.5 mb-5">
            <Plug className="w-5 h-5 text-eixo-blue" />
            <h3 className="text-xl font-bold text-eixo-dark">
              1. Medición de consumo energético por enchufe inteligente
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SMART_PLUGS.map((plug, idx) => (
              <motion.div
                key={plug.id}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.45, delay: reduce ? 0 : idx * 0.1 }}
                className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-eixo-blue uppercase">
                    {plug.id}
                  </span>
                  <Badge
                    variant="outline"
                    dotColor={plug.status === 'online' ? 'bg-eixo-green' : 'bg-eixo-blue'}
                  >
                    {plug.status === 'online' ? 'EN CARGA' : 'STANDBY VALLE'}
                  </Badge>
                </div>

                <h4 className="text-lg font-bold text-eixo-dark">{plug.name}</h4>
                <p className="text-xs text-eixo-gray-text mt-1">{plug.device}</p>

                <div className="mt-5 grid grid-cols-3 gap-2 bg-eixo-gray-light p-3.5 rounded-xl font-mono">
                  <div>
                    <div className="text-[11px] text-eixo-gray-text">POTENCIA</div>
                    <div className="text-base font-bold text-eixo-dark">{plug.currentWatts}W</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-eixo-gray-text">HOY</div>
                    <div className="text-base font-bold text-eixo-blue">{plug.dailyKwh} kWh</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-eixo-gray-text">COSTE</div>
                    <div className="text-base font-bold text-eixo-dark">
                      {plug.costTodayEur.toFixed(2)}€
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-eixo-gray-text">
                  Tarea vinculada:{' '}
                  <strong className="text-eixo-dark font-semibold">{plug.linkedTask}</strong>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bloque 2: Matriz de Pruebas de Modelos + Soberanía API Propia */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 p-6 md:p-7 shadow-sm">
            <div className="flex items-center gap-2.5 mb-5">
              <Cpu className="w-5 h-5 text-eixo-blue" />
              <h3 className="text-xl font-bold text-eixo-dark">
                2. Benchmark: asignación del modelo óptimo por tarea
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 font-mono text-xs uppercase text-eixo-gray-text">
                    <th className="py-3 pr-4">Tipo de Tarea</th>
                    <th className="py-3 px-3">Modelo Asignado</th>
                    <th className="py-3 px-3">Calidad</th>
                    <th className="py-3 px-3">Consumo</th>
                    <th className="py-3 pl-3">Ahorro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {MODEL_BENCHMARKS.map((row) => (
                    <tr key={row.taskType} className="hover:bg-eixo-gray-light/60">
                      <td className="py-3.5 pr-4 font-semibold text-eixo-dark">{row.taskType}</td>
                      <td className="py-3.5 px-3 font-mono text-xs text-eixo-blue font-semibold">
                        {row.recommendedModel}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-eixo-dark">
                        {row.qualityScore}/100
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-eixo-gray-text">
                        {row.whPerRequest} Wh/req
                      </td>
                      <td className="py-3.5 pl-3">
                        <span className="inline-block bg-eixo-green text-eixo-dark font-mono text-xs font-bold px-2.5 py-0.5 rounded">
                          -{row.savingsPct}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tarjeta destacada: API propia para Informes y Actas */}
          <div className="lg:col-span-4 bg-eixo-blue text-white rounded-2xl p-6 md:p-7 shadow-lg flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full font-mono text-xs text-eixo-green mb-4">
                <Lock className="w-3.5 h-3.5" />
                SOBERANÍA & RGPD
              </div>
              <h3 className="text-2xl font-extrabold tracking-tight">
                API propia para Informes y Actas
              </h3>
              <p className="mt-3 text-sm text-blue-100 leading-relaxed">
                Migración del flujo actual de Mónica y dirección desde Claude externo hacia nuestra
                propia API controlada (<code className="font-mono text-eixo-green">Eixo-Private-70B</code>).
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-white">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-eixo-green shrink-0 mt-0.5" />
                  <span>Cero fuga de actas confidenciales a terceros.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-eixo-green shrink-0 mt-0.5" />
                  <span>Ventana horaria dedicada (09:00–13:00) sin colas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-eixo-green shrink-0 mt-0.5" />
                  <span>Coste energético auditado por documento generado.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 font-mono text-xs text-blue-100">
              ENDPOINT: POST /api/v1/internal/minutes
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
