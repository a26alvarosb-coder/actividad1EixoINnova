import React, { useState, useRef } from 'react';
import { CalendarCheck, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { SectionTitle } from './SectionTitle';
import { Button } from './Button';

export function CourseBookingSection({ bookings, onAddBooking }) {
  const [creator, setCreator] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [day, setDay] = useState('Lunes');
  const [duration, setDuration] = useState('2 horas (08:00 - 10:00)');
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const creatorRef = useRef(null);
  const courseRef = useRef(null);
  const gdprRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (honeypot) return;

    const nextErrors = {};
    if (!creator.trim()) {
      nextErrors.creator = 'Indica tu nombre o departamento para asignar la clave temporal.';
    }
    if (!courseTitle.trim()) {
      nextErrors.courseTitle = 'Escribe el título del curso que vas a generar.';
    }
    if (!gdprAccepted) {
      nextErrors.gdpr = 'Debes aceptar la política de uso de recursos y privacidad.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.creator) creatorRef.current?.focus();
      else if (nextErrors.courseTitle) courseRef.current?.focus();
      else if (nextErrors.gdpr) gdprRef.current?.focus();
      return;
    }

    const hoursCount = duration.startsWith('1') ? 1 : duration.startsWith('4') ? 4 : duration.startsWith('3') ? 3 : 2;
    const record = {
      id: `bk-${Math.floor(100 + Math.random() * 900)}`,
      creator: creator.trim(),
      courseTitle: courseTitle.trim(),
      day,
      slot: duration,
      estimatedWh: hoursCount * 420,
      status: 'Confirmada',
    };

    onAddBooking(record);
    setSubmittedBooking(record);
    setCreator('');
    setCourseTitle('');
    setGdprAccepted(false);
    setErrors({});
  };

  return (
    <section id="reservas" className="py-20 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="PLATAFORMA DE CURSOS // CITA PREVIA IA"
          title="Reserva de ventana para generación de cursos"
          subtitle="Para evitar saturar la infraestructura, cada autor reserva su franja antes de lanzar la IA. La API solo acepta sus peticiones durante la cita confirmada."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Formulario siguiendo reglas estrictas de DESIGN_SYSTEM_2 */}
          <div className="lg:col-span-6 bg-eixo-gray-light rounded-2xl p-6 md:p-8 border border-gray-200/70">
            {submittedBooking ? (
              <div className="bg-white rounded-xl p-6 border border-eixo-green/50 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-eixo-green/20 text-eixo-green-dark flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-eixo-dark">Cita de cómputo confirmada</h3>
                <p className="text-sm text-eixo-gray-text">
                  Token temporal vinculado a <strong>{submittedBooking.creator}</strong> para el{' '}
                  <strong>{submittedBooking.day}</strong> ({submittedBooking.slot}).
                </p>
                <div className="font-mono text-xs bg-eixo-gray-light p-3 rounded-lg text-eixo-blue">
                  ID RESERVA: {submittedBooking.id} · PRESUPUESTO ENERGÉTICO:{' '}
                  {submittedBooking.estimatedWh} Wh
                </div>
                <Button variant="primary" size="sm" onClick={() => setSubmittedBooking(null)}>
                  Reservar otra franja
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot anti-spam */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website-field">No rellenar</label>
                  <input
                    id="website-field"
                    type="text"
                    tabIndex="-1"
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-creator"
                    className="block text-sm font-semibold text-eixo-dark mb-1.5"
                  >
                    Autor / Docente responsable
                  </label>
                  <input
                    ref={creatorRef}
                    id="booking-creator"
                    type="text"
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    placeholder="Ej. Ana García (Área Técnica)"
                    aria-invalid={Boolean(errors.creator)}
                    aria-describedby={errors.creator ? 'err-creator' : undefined}
                    className={`w-full px-4 py-2.5 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 ${
                      errors.creator
                        ? 'border-red-400 bg-red-50/60 focus:ring-red-200'
                        : 'border-gray-200 focus:border-eixo-blue focus:ring-eixo-blue/20'
                    }`}
                  />
                  {errors.creator && (
                    <p
                      id="err-creator"
                      className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5 font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {errors.creator}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-course"
                    className="block text-sm font-semibold text-eixo-dark mb-1.5"
                  >
                    Título del curso a generar
                  </label>
                  <input
                    ref={courseRef}
                    id="booking-course"
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="Ej. Eficiencia Energética en Industria 4.0"
                    aria-invalid={Boolean(errors.courseTitle)}
                    aria-describedby={errors.courseTitle ? 'err-course' : undefined}
                    className={`w-full px-4 py-2.5 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 ${
                      errors.courseTitle
                        ? 'border-red-400 bg-red-50/60 focus:ring-red-200'
                        : 'border-gray-200 focus:border-eixo-blue focus:ring-eixo-blue/20'
                    }`}
                  />
                  {errors.courseTitle && (
                    <p
                      id="err-course"
                      className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5 font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {errors.courseTitle}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-day"
                      className="block text-sm font-semibold text-eixo-dark mb-1.5"
                    >
                      ¿Qué día necesitas?
                    </label>
                    <select
                      id="booking-day"
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-eixo-blue focus:ring-2 focus:ring-eixo-blue/20"
                    >
                      <option value="Lunes">Lunes (Franja Valle)</option>
                      <option value="Martes">Martes (Franja Valle)</option>
                      <option value="Miércoles">Miércoles (Franja Valle)</option>
                      <option value="Jueves">Jueves (Franja Valle)</option>
                      <option value="Viernes">Viernes (Franja Valle)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-duration"
                      className="block text-sm font-semibold text-eixo-dark mb-1.5"
                    >
                      ¿Cuánto tiempo necesitas?
                    </label>
                    <select
                      id="booking-duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:border-eixo-blue focus:ring-2 focus:ring-eixo-blue/20"
                    >
                      <option value="1 hora (08:00 - 09:00)">1 hora (08:00 - 09:00)</option>
                      <option value="2 horas (08:00 - 10:00)">2 horas (08:00 - 10:00)</option>
                      <option value="3 horas (10:00 - 13:00)">3 horas (10:00 - 13:00)</option>
                      <option value="4 horas (14:00 - 18:00)">4 horas (14:00 - 18:00)</option>
                      <option value="2 horas (18:00 - 20:00)">2 horas (18:00 - 20:00)</option>
                      <option value="2 horas (20:00 - 22:00)">2 horas (20:00 - 22:00)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="flex items-start gap-2.5 text-xs text-eixo-gray-text cursor-pointer">
                    <input
                      ref={gdprRef}
                      type="checkbox"
                      checked={gdprAccepted}
                      onChange={(e) => setGdprAccepted(e.target.checked)}
                      aria-invalid={Boolean(errors.gdpr)}
                      aria-describedby={errors.gdpr ? 'err-gdpr' : undefined}
                      className="mt-0.5 rounded border-gray-300 text-eixo-blue focus:ring-eixo-blue"
                    />
                    <span>
                      Acepto que el acceso a la API de generación solo estará abierto durante la
                      cita reservada y conforme a la{' '}
                      <a href="#privacidad" className="text-eixo-blue underline font-medium">
                        política de privacidad y gobernanza RGPD
                      </a>
                      .
                    </span>
                  </label>
                  {errors.gdpr && (
                    <p
                      id="err-gdpr"
                      className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5 font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {errors.gdpr}
                    </p>
                  )}
                </div>

                <Button type="submit" variant="secondary" size="lg" className="w-full">
                  <CalendarCheck className="w-5 h-5" />
                  Reservar cita de generación
                </Button>
              </form>
            )}
          </div>

          {/* Listado de citas activas */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-eixo-dark flex items-center gap-2">
                <Clock className="w-5 h-5 text-eixo-blue" />
                Cola de citas confirmadas esta semana
              </h3>
              <span className="font-mono text-xs text-eixo-blue font-semibold">
                {bookings.length} ACTIVAS
              </span>
            </div>

            {bookings.map((bk) => (
              <div
                key={bk.id}
                className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-eixo-blue mb-1">
                    <span className="w-2 h-2 bg-eixo-green inline-block" />
                    <span>{bk.id}</span>
                    <span>·</span>
                    <span>{bk.day.toUpperCase()}</span>
                  </div>
                  <h4 className="font-bold text-eixo-dark">{bk.courseTitle}</h4>
                  <p className="text-xs text-eixo-gray-text mt-0.5">
                    Solicitante: <strong className="text-eixo-dark">{bk.creator}</strong> ·{' '}
                    {bk.slot}
                  </p>
                </div>

                <div className="text-left sm:text-right font-mono text-xs shrink-0">
                  <span className="inline-block bg-eixo-green text-eixo-dark font-bold px-2.5 py-1 rounded">
                    {bk.status}
                  </span>
                  <div className="text-eixo-gray-text mt-1.5">Est. {bk.estimatedWh} Wh</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
