import React, { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  Lock,
  Siren,
  Plus,
  Terminal,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { DAYS_OF_WEEK } from '../data/aiGateData';
import { SectionTitle } from './SectionTitle';
import { Button } from './Button';
import { Badge } from './Badge';

const CATEGORY_LABELS = {
  cursos: { label: 'Producción Cursos', badge: 'bg-eixo-blue text-white' },
  informes: { label: 'Informes y Actas (API Propia)', badge: 'bg-eixo-green text-eixo-dark' },
  desarrollo: { label: 'Desarrollo & Código', badge: 'bg-eixo-blue/15 text-eixo-blue' },
  sobrante: { label: 'Uso Libre Sobrante', badge: 'bg-eixo-gray-light text-eixo-dark' },
};

function isHourInWindow(hour, startHour, endHour) {
  if (startHour < endHour) {
    return hour >= startHour && hour < endHour;
  }
  // Nocturno (ej. 22:00 a 06:00)
  return hour >= startHour || hour < endHour;
}

export function ScheduleGateway({
  schedules,
  onAddSchedule,
  emergencyBypass,
  onToggleEmergency,
}) {
  const reduce = useReducedMotion();
  const [selectedDay, setSelectedDay] = useState('Lun');
  const [simulatedHour, setSimulatedHour] = useState(10);
  const [testTaskCategory, setTestTaskCategory] = useState('informes');

  // Formulario para nueva franja
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('cursos');
  const [newStart, setNewStart] = useState(20);
  const [newEnd, setNewEnd] = useState(23);
  const [newModel, setNewModel] = useState('eixo-course-gen-v3');
  const [formMsg, setFormMsg] = useState('');

  const gatewayDecision = useMemo(() => {
    if (emergencyBypass) {
      return {
        allowed: true,
        code: '200 OK // PRIORITY_BYPASS',
        reason:
          'Prioridad urgente activa: se omite la restricción horaria del calendario y se asigna canal directo con registro de auditoría.',
        activeWindow: {
          model: 'eixo-private-llm-70b (Prioritario)',
          endpoint: '/api/v1/gateway/urgent-lane',
          powerWatts: 410,
        },
      };
    }

    const matchingWindows = schedules.filter(
      (w) =>
        w.days.includes(selectedDay) &&
        isHourInWindow(simulatedHour, w.startHour, w.endHour)
    );

    const exactMatch = matchingWindows.find((w) => w.category === testTaskCategory);
    if (exactMatch) {
      return {
        allowed: true,
        code: '200 OK // WINDOW_OPEN',
        reason: `Franja habilitada para "${exactMatch.title}" (${String(
          exactMatch.startHour
        ).padStart(2, '0')}:00–${String(exactMatch.endHour).padStart(2, '0')}:00).`,
        activeWindow: exactMatch,
      };
    }

    const freePool = matchingWindows.find((w) => w.category === 'sobrante');
    if (freePool) {
      return {
        allowed: true,
        code: '200 OK // FREE_POOL_SURPLUS',
        reason:
          'No hay reserva exclusiva para esta tarea, pero la franja está abierta como Uso Libre del Sobrante.',
        activeWindow: freePool,
      };
    }

    const blockedByOther = matchingWindows[0];
    return {
      allowed: false,
      code: '423 LOCKED // OUTSIDE_SCHEDULE_WINDOW',
      reason: blockedByOther
        ? `Acceso denegado: a las ${String(simulatedHour).padStart(
            2,
            '0'
          )}:00 el recurso está reservado exclusivamente para "${blockedByOther.title}".`
        : `Acceso denegado: no existe ninguna ventana de API abierta el ${selectedDay} a las ${String(
            simulatedHour
          ).padStart(2, '0')}:00.`,
      activeWindow: null,
    };
  }, [schedules, selectedDay, simulatedHour, testTaskCategory, emergencyBypass]);

  const handleCreateWindow = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddSchedule({
      id: `win-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      days: [selectedDay],
      startHour: Number(newStart),
      endHour: Number(newEnd),
      model: newModel,
      endpoint: `/api/v1/gateway/${newCategory}`,
      powerWatts: newCategory === 'cursos' ? 420 : 290,
      kwhPerTask: 0.65,
      costPerKwh: 0.16,
      maxTokensPerMin: 80000,
      status: 'scheduled',
      description: 'Franja personalizada añadida desde el planificador semanal AI-Gate.',
    });
    setNewTitle('');
    setFormMsg('Franja añadida al calendario del gateway.');
    setTimeout(() => setFormMsg(''), 3500);
  };

  return (
    <section id="agenda" className="py-20 md:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="AGENDA DE CÓMPUTO & API GATE"
          title="Planificador semanal y simulador de apertura de API"
          subtitle="Configura qué cargas de IA se ejecutan cada día y comprueba en tiempo real si la pasarela API concede o bloquea el acceso según el reloj."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Columna izquierda: Calendario de ventanas */}
          <motion.div
            initial={reduce ? false : { opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7 bg-eixo-gray-light rounded-2xl p-6 border border-gray-200/70"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-eixo-blue" />
                <h3 className="text-lg font-bold text-eixo-dark">
                  Ventanas Programadas ({selectedDay})
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Días de la semana">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={selectedDay === day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-eixo-blue ${
                      selectedDay === day
                        ? 'bg-eixo-blue text-white'
                        : 'bg-white text-eixo-gray-text hover:text-eixo-dark'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {schedules.map((win) => {
                const appliesToday = win.days.includes(selectedDay);
                const isOpenNow =
                  appliesToday && isHourInWindow(simulatedHour, win.startHour, win.endHour);
                const catStyle = CATEGORY_LABELS[win.category] || CATEGORY_LABELS.sobrante;

                return (
                  <div
                    key={win.id}
                    className={`bg-white rounded-xl p-5 border transition-all ${
                      isOpenNow
                        ? 'border-eixo-green ring-2 ring-eixo-green/30 shadow-md'
                        : 'border-gray-100 shadow-sm opacity-90'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold ${catStyle.badge}`}
                          >
                            {catStyle.label}
                          </span>
                          <span className="font-mono text-xs font-bold text-eixo-blue">
                            {String(win.startHour).padStart(2, '0')}:00 —{' '}
                            {String(win.endHour).padStart(2, '0')}:00
                          </span>
                          {isOpenNow && (
                            <Badge variant="outline" dotColor="bg-eixo-green">
                              API ABIERTA AHORA
                            </Badge>
                          )}
                        </div>
                        <h4 className="text-base font-bold text-eixo-dark">{win.title}</h4>
                        <p className="text-sm text-eixo-gray-text mt-1">{win.description}</p>
                      </div>

                      <div className="text-right font-mono text-xs bg-eixo-gray-light px-3 py-2 rounded-lg shrink-0">
                        <div className="text-eixo-dark font-semibold">{win.model}</div>
                        <div className="text-eixo-blue mt-0.5 flex items-center justify-end gap-1">
                          <Zap className="w-3.5 h-3.5 text-eixo-green-dark" />
                          {win.powerWatts} W · {win.kwhPerTask} kWh
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-eixo-gray-text">
                      <span>ENDPOINT: {win.endpoint}</span>
                      <span>DÍAS: {win.days.join(', ')}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Formulario rápido para añadir franja */}
            <form
              onSubmit={handleCreateWindow}
              className="mt-6 bg-white rounded-xl p-5 border border-gray-200/80"
            >
              <h4 className="font-mono text-xs uppercase tracking-wider text-eixo-blue font-bold mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4 text-eixo-green-dark" />
                Añadir franja al {selectedDay}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Auditoría nocturna"
                  aria-label="Nombre de la tarea"
                  className="px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-eixo-blue focus:ring-2 focus:ring-eixo-blue/20"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  aria-label="Tipo de carga"
                  className="px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-eixo-blue focus:ring-2 focus:ring-eixo-blue/20"
                >
                  <option value="cursos">Cursos</option>
                  <option value="informes">Informes / Actas</option>
                  <option value="desarrollo">Desarrollo</option>
                  <option value="sobrante">Pool Sobrante</option>
                </select>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    aria-label="Hora inicio"
                    className="w-full px-2.5 py-2 font-mono text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-eixo-blue"
                  />
                  <span className="font-mono text-xs text-eixo-gray-text">a</span>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    aria-label="Hora fin"
                    className="w-full px-2.5 py-2 font-mono text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-eixo-blue"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Programar
                </Button>
              </div>
              {formMsg && (
                <p className="mt-2 font-mono text-xs text-eixo-blue font-medium" role="status">
                  ✓ {formMsg}
                </p>
              )}
            </form>
          </motion.div>

          {/* Columna derecha: Simulador en vivo del API Gate */}
          <motion.div
            initial={reduce ? false : { opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-5 bg-eixo-dark text-white rounded-2xl p-6 md:p-7 shadow-xl border border-white/10"
          >
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-eixo-green" />
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-eixo-green">
                  SIMULADOR DE GATEWAY API
                </span>
              </div>
              <span className="font-mono text-xs bg-white/10 px-2.5 py-1 rounded">
                {selectedDay} · {String(simulatedHour).padStart(2, '0')}:00h
              </span>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="sim-hour-slider"
                    className="text-sm font-semibold text-gray-200"
                  >
                    Hora simulada del sistema
                  </label>
                  <span className="font-mono text-base font-bold text-eixo-green">
                    {String(simulatedHour).padStart(2, '0')}:00
                  </span>
                </div>
                <input
                  id="sim-hour-slider"
                  type="range"
                  min="0"
                  max="23"
                  value={simulatedHour}
                  onChange={(e) => setSimulatedHour(Number(e.target.value))}
                  className="w-full accent-eixo-green cursor-pointer"
                />
                <div className="flex justify-between font-mono text-[11px] text-gray-400 mt-1">
                  <span>00:00 (Valle)</span>
                  <span>09:00 (Oficina)</span>
                  <span>15:00 (Tarde)</span>
                  <span>23:00 (Batch)</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sim-task-select"
                  className="block text-sm font-semibold text-gray-200 mb-2"
                >
                  Petición entrante (Tipo de tarea)
                </label>
                <select
                  id="sim-task-select"
                  value={testTaskCategory}
                  onChange={(e) => setTestTaskCategory(e.target.value)}
                  className="w-full bg-white/10 border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-eixo-green"
                >
                  <option value="informes" className="text-eixo-dark">
                    Generar Acta / Informe Interno (Mónica / Dirección)
                  </option>
                  <option value="cursos" className="text-eixo-dark">
                    Producir Temario Completo de Curso IA
                  </option>
                  <option value="desarrollo" className="text-eixo-dark">
                    Asistente de Código y Tests (Dev)
                  </option>
                </select>
              </div>

              {/* Resultado del Gateway */}
              <div
                className={`rounded-xl p-5 border ${
                  gatewayDecision.allowed
                    ? 'bg-eixo-green/15 border-eixo-green/50'
                    : 'bg-red-500/15 border-red-400/40'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  {gatewayDecision.allowed ? (
                    <CheckCircle2 className="w-5 h-5 text-eixo-green shrink-0" />
                  ) : (
                    <Lock className="w-5 h-5 text-red-300 shrink-0" />
                  )}
                  <span
                    className={`font-mono text-xs font-bold tracking-wider ${
                      gatewayDecision.allowed ? 'text-eixo-green' : 'text-red-300'
                    }`}
                  >
                    {gatewayDecision.code}
                  </span>
                </div>
                <p className="text-sm text-gray-100 leading-relaxed">{gatewayDecision.reason}</p>

                {gatewayDecision.activeWindow && (
                  <div className="mt-4 pt-3 border-t border-white/10 font-mono text-xs space-y-1 text-gray-300">
                    <div>MODELO ASIGNADO: {gatewayDecision.activeWindow.model}</div>
                    <div>RUTA: {gatewayDecision.activeWindow.endpoint}</div>
                    <div>POTENCIA ESTIMADA: {gatewayDecision.activeWindow.powerWatts} W</div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <ShieldCheck className="w-4 h-4 text-eixo-green shrink-0" />
                  <span>¿Entrega crítica fuera de ventana?</span>
                </div>
                <Button
                  variant={emergencyBypass ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={onToggleEmergency}
                  className="w-full sm:w-auto"
                >
                  <Siren className="w-4 h-4" />
                  {emergencyBypass ? 'Desactivar Urgencia' : 'Forzar Bypass Urgente'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
