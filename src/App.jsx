import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Activity } from 'lucide-react';
import {
  INITIAL_SCHEDULES,
  INITIAL_COURSE_BOOKINGS,
} from './data/aiGateData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { InteractiveGrid } from './components/InteractiveGrid';
import { Badge } from './components/Badge';
import { Button } from './components/Button';
import { Stat } from './components/Stat';
import { ProcessFlow } from './components/ProcessFlow';
import { ScheduleGateway } from './components/ScheduleGateway';
import { ExtensionsPanel } from './components/ExtensionsPanel';
import { CourseBookingSection } from './components/CourseBookingSection';

export default function App() {
  const reduce = useReducedMotion();
  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [bookings, setBookings] = useState(INITIAL_COURSE_BOOKINGS);
  const [emergencyBypass, setEmergencyBypass] = useState(false);
  const [activeSection, setActiveSection] = useState('flujo');

  useEffect(() => {
    const sections = ['flujo', 'agenda', 'extensiones', 'reservas'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 180;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos && el.offsetTop + el.offsetHeight > scrollPos) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAddSchedule = (newWindow) => {
    setSchedules((prev) => [...prev, newWindow]);
  };

  const handleAddBooking = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-eixo-dark">
      <Header
        activeSection={activeSection}
        emergencyBypass={emergencyBypass}
        onToggleEmergency={() => setEmergencyBypass((prev) => !prev)}
      />

      <main id="contenido-principal" className="flex-1">
        <section className="relative py-20 md:py-24 bg-white overflow-hidden border-b border-gray-100">
          <InteractiveGrid variant="green" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="lg:col-span-7"
              >
                <Badge variant="outline" dotColor="bg-eixo-green">
                  EIXO AI-GATE // GESTIÓN DE ACTIVOS IA
                </Badge>

                <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-eixo-dark tracking-tight leading-[1.08]">
                  La IA no es un grifo abierto: es un{' '}
                  <span className="text-eixo-blue">activo planificado</span>.
                </h1>

                <p className="mt-5 text-lg text-eixo-gray-text leading-relaxed max-w-2xl">
                  Organiza cuándo y cuánta capacidad de IA se habilita por tipo de tarea, cierra
                  APIs fuera de horario, prioriza urgencias con trazabilidad y vincula cada
                  ejecución al consumo eléctrico real.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a href="#agenda">
                    <Button variant="primary" size="lg">
                      Abrir planificador y simulador API
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </a>
                  <a href="#reservas">
                    <Button variant="secondary" size="lg">
                      Reservar cita para cursos
                    </Button>
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={reduce ? false : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
                className="lg:col-span-5 bg-white/95 backdrop-blur rounded-2xl border border-gray-200/80 p-6 md:p-8 shadow-xl"
              >
                <div className="flex items-center justify-between pb-5 border-b border-gray-100">
                  <img
                    src="/logo_eixo_2.svg"
                    alt="Logo corporativo EixoInnova"
                    className="h-20 w-auto object-contain"
                  />
                  <div className="text-right font-mono text-xs">
                    <span className="inline-flex items-center gap-1.5 text-eixo-blue font-bold">
                      <Activity className="w-4 h-4 text-eixo-green-dark" />
                      GATEWAY ACTIVO
                    </span>
                    <p className="text-eixo-gray-text mt-1">
                      {emergencyBypass ? 'MODO: BYPASS URGENTE' : 'MODO: AGENDA ESTRICTA'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <Stat
                    value={64}
                    suffix="%"
                    label="Ahorro energético"
                    monoNote="Desplazamiento a valle"
                  />
                  <Stat
                    value={100}
                    suffix="%"
                    label="Control RGPD actas"
                    monoNote="API propia Eixo-70B"
                  />
                </div>

                <div className="mt-5 p-3.5 rounded-xl bg-eixo-gray-light flex items-center gap-3 text-xs text-eixo-dark">
                  <ShieldCheck className="w-5 h-5 text-eixo-blue shrink-0" />
                  <span>
                    Sustituye llamadas dispersas a APIs externas por franjas auditadas y
                    medición directa en vatios.
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <ProcessFlow />

        <ScheduleGateway
          schedules={schedules}
          onAddSchedule={handleAddSchedule}
          emergencyBypass={emergencyBypass}
          onToggleEmergency={() => setEmergencyBypass((prev) => !prev)}
        />

        <ExtensionsPanel />

        <CourseBookingSection bookings={bookings} onAddBooking={handleAddBooking} />

        <section className="py-20 md:py-24 bg-eixo-blue text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-eixo-green mb-3">
                <span className="w-2.5 h-2.5 bg-eixo-green inline-block" />
                DESPLIEGUE EN PRODUCCIÓN
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                Conecta este panel con n8n, MySQL y tus enchufes MQTT
              </h2>
              <p className="mt-3 text-base text-blue-100 leading-relaxed">
                El paquete incluye el esquema SQL relacional y el flujo JSON de n8n para
                validar franjas horarias antes de enrutar cada petición al LLM local o externo.
              </p>
            </div>
            <div className="shrink-0">
              <a href="#agenda">
                <Button variant="secondary" size="lg">
                  Probar ventana horaria ahora
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
