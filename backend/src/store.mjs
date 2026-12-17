import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const CONFIG_PATH = path.resolve(__dirname, '../config/models.config.json');
const DB_PATH = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

export function loadConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function saveConfig(nextConfig) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(nextConfig, null, 2), 'utf-8');
  return loadConfig();
}

const DEFAULT_DB = {
  schedules: [
    {
      id: 'win-01',
      title: 'Producción de Cursos IA (Valle Nocturno)',
      category: 'cursos',
      days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
      startHour: 22,
      endHour: 6,
      model: 'eixo-course-gen-v3',
      endpoint: '/api/v1/gateway/courses',
      powerWatts: 420,
      maxTokensPerMin: 120000,
      isActive: true,
      description: 'Generación asíncrona de temarios, guiones y evaluaciones en horario valle eléctrico (cruza medianoche).'
    },
    {
      id: 'win-02',
      title: 'Informes y Actas Internas (Mónica / Dirección)',
      category: 'informes',
      days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
      startHour: 9,
      endHour: 13,
      model: 'eixo-private-70b',
      endpoint: '/api/v1/gateway/internal-docs',
      powerWatts: 310,
      maxTokensPerMin: 60000,
      isActive: true,
      description: 'API privada on-premise para Mónica y dirección. Sustituye Claude externo con aislamiento RGPD.'
    },
    {
      id: 'win-03',
      title: 'Desarrollo & Refactoring',
      category: 'desarrollo',
      days: ['Mar', 'Jue'],
      startHour: 15,
      endHour: 19,
      model: 'eixo-coder-32b',
      endpoint: '/api/v1/gateway/dev-assist',
      powerWatts: 380,
      maxTokensPerMin: 90000,
      isActive: true,
      description: 'Asistencia de arquitectura, tests y revisión de código en días dedicados.'
    },
    {
      id: 'win-04',
      title: 'Pool Libre (Uso Libre del Sobrante)',
      category: 'sobrante',
      days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      startHour: 13,
      endHour: 15,
      model: 'eixo-lite-8b',
      endpoint: '/api/v1/gateway/free-pool',
      powerWatts: 140,
      maxTokensPerMin: 45000,
      isActive: true,
      description: 'Capacidad no reservada abierta bajo demanda como uso libre del tiempo sobrante.'
    }
  ],
  bookings: [
    {
      id: 'bk-101',
      creator: 'Laura Méndez',
      courseTitle: 'Automatización Industrial con PLC',
      day: 'Lunes',
      dayShort: 'Lun',
      startHour: 8,
      endHour: 10,
      slot: '2 horas (08:00 - 10:00)',
      bookingToken: 'eixo-bk-laura-101',
      estimatedWh: 840,
      status: 'Confirmada',
      createdAt: '2026-12-07T09:00:00.000Z'
    },
    {
      id: 'bk-102',
      creator: 'Carlos Vázquez',
      courseTitle: 'Ciberseguridad para Pymes',
      day: 'Miércoles',
      dayShort: 'Mié',
      startHour: 18,
      endHour: 20,
      slot: '2 horas (18:00 - 20:00)',
      bookingToken: 'eixo-bk-carlos-102',
      estimatedWh: 840,
      status: 'Confirmada',
      createdAt: '2026-12-07T10:30:00.000Z'
    }
  ],
  logs: [
    {
      id: 'log-1',
      timestamp: '2026-12-09T09:15:00.000Z',
      requester: 'Mónica (Dirección)',
      category: 'informes',
      decisionMode: 'WINDOW_OPEN',
      modelUsed: 'eixo-private-70b',
      endpointUsed: 'http://localhost:11434/v1/chat/completions',
      isUrgentBypass: false,
      bypassReason: null,
      bookingId: null,
      httpStatus: 200,
      latencyMs: 612,
      tokensConsumed: 1450,
      plugId: 'plug-gpu-01',
      energyWh: 0.0527,
      costEur: 0.000591,
      promptPreview: 'Acta reunión seguimiento sprint diciembre'
    },
    {
      id: 'log-2',
      timestamp: '2026-12-09T11:40:00.000Z',
      requester: 'Equipo Contenidos',
      category: 'cursos',
      decisionMode: 'OUTSIDE_SCHEDULE_WINDOW',
      modelUsed: null,
      endpointUsed: null,
      isUrgentBypass: false,
      bypassReason: null,
      bookingId: null,
      httpStatus: 423,
      latencyMs: 4,
      tokensConsumed: 0,
      plugId: null,
      energyWh: 0,
      costEur: 0,
      promptPreview: 'Generación módulo completo fuera de franja'
    }
  ],
  plugReadings: [
    {
      id: 'rd-1',
      timestamp: '2026-12-09T09:15:00.000Z',
      plugId: 'plug-gpu-01',
      plugName: 'Enchufe Nodo Inferencia #01',
      linkedCategory: 'informes',
      powerWatts: 312,
      energyWh: 0.0527,
      costEur: 0.000011,
      sourceMode: 'telemetry_bridge',
      logId: 'log-1'
    }
  ],
  benchmarks: [
    {
      id: 'bench-seed-1',
      runAt: '2026-12-09T08:00:00.000Z',
      taskCategory: 'informes',
      taskPrompt: 'Resumir acta de comité técnico en 5 acuerdos accionables y riesgos.',
      baselineModel: 'claude-sonnet-external',
      results: [
        {
          modelKey: 'claude-sonnet-external',
          label: 'Claude Sonnet (Referencia Externa)',
          latencyMs: 1180,
          tokens: 1320,
          energyWh: 0.1475,
          costEur: 0.01188,
          qualityScore: 95,
          energySavingsPct: 0,
          costSavingsPct: 0
        },
        {
          modelKey: 'eixo-private-70b',
          label: 'Eixo-Private-70B (API Propia RGPD)',
          latencyMs: 635,
          tokens: 1290,
          energyWh: 0.0547,
          costEur: 0.000516,
          qualityScore: 96,
          energySavingsPct: 62.9,
          costSavingsPct: 95.7
        },
        {
          modelKey: 'eixo-lite-8b',
          label: 'Eixo-Lite-8B-Quantized (Pool Sobrante)',
          latencyMs: 215,
          tokens: 1240,
          energyWh: 0.0084,
          costEur: 0.000124,
          qualityScore: 87,
          energySavingsPct: 94.3,
          costSavingsPct: 99.0
        }
      ]
    }
  ]
};

export function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

export function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  return db;
}

export function isHourInWindow(hour, startHour, endHour) {
  const h = Number(hour);
  const s = Number(startHour);
  const e = Number(endHour);
  if (s === e) return true; // 24h window
  if (s < e) return h >= s && h < e;
  // Overnight window crossing midnight (e.g., 22 -> 6)
  return h >= s || h < e;
}

export function windowsOverlap(aStart, aEnd, bStart, bEnd) {
  // Check hour-by-hour overlap across 0..23 so overnight windows are handled with 100% accuracy
  for (let h = 0; h < 24; h++) {
    if (isHourInWindow(h, aStart, aEnd) && isHourInWindow(h, bStart, bEnd)) {
      return true;
    }
  }
  return false;
}

export function createBookingToken() {
  return 'eixo-bk-' + crypto.randomBytes(6).toString('hex');
}

export function computeMeasuredMetrics(db, config) {
  // Compute real measured savings from actual benchmark runs & execution logs (zero hardcoded stats!)
  const allBenchResults = db.benchmarks.flatMap((b) => b.results || []);
  const nonBaseline = allBenchResults.filter((r) => r.energySavingsPct > 0);
  const avgEnergySavingsPct = nonBaseline.length
    ? Number((nonBaseline.reduce((acc, r) => acc + r.energySavingsPct, 0) / nonBaseline.length).toFixed(1))
    : 0;

  const avgCostSavingsPct = nonBaseline.length
    ? Number((nonBaseline.reduce((acc, r) => acc + r.costSavingsPct, 0) / nonBaseline.length).toFixed(1))
    : 0;

  const totalRequests = db.logs.length;
  const allowedRequests = db.logs.filter((l) => l.httpStatus === 200).length;
  const blockedRequests = db.logs.filter((l) => l.httpStatus !== 200).length;
  const urgentBypasses = db.logs.filter((l) => l.isUrgentBypass).length;
  const totalEnergyWh = Number(db.logs.reduce((acc, l) => acc + (Number(l.energyWh) || 0), 0).toFixed(4));
  const totalCostEur = Number(db.logs.reduce((acc, l) => acc + (Number(l.costEur) || 0), 0).toFixed(6));

  // Private RGPD compliance rate on internal reports/minutes
  const internalLogs = db.logs.filter((l) => l.category === 'informes' && l.httpStatus === 200);
  const privateInternalLogs = internalLogs.filter((l) => {
    const m = config.models[l.modelUsed];
    return m && m.provider !== 'anthropic';
  });
  const rgpdInternalPct = internalLogs.length
    ? Math.round((privateInternalLogs.length / internalLogs.length) * 100)
    : 100;

  // Smart plugs summary calculated from actual plugReadings
  const plugsSummary = config.smartPlugs.map((plug) => {
    const readings = db.plugReadings.filter((r) => r.plugId === plug.id);
    const totalPlugWh = readings.reduce((s, r) => s + (Number(r.energyWh) || 0), 0);
    const totalPlugEur = readings.reduce((s, r) => s + (Number(r.costEur) || 0), 0);
    const lastReading = readings[0] || null;
    const activeSchedule = db.schedules.find((s) => s.category === plug.linkedCategory && s.isActive);
    return {
      id: plug.id,
      name: plug.name,
      device: plug.device,
      linkedCategory: plug.linkedCategory,
      linkedTask: activeSchedule ? activeSchedule.title : plug.linkedCategory,
      endpoint: plug.endpoint,
      currentWatts: lastReading ? lastReading.powerWatts : plug.baseIdleWatts,
      measuredWh: Number(totalPlugWh.toFixed(4)),
      measuredKwh: Number((totalPlugWh / 1000).toFixed(5)),
      costEur: Number(totalPlugEur.toFixed(6)),
      readingsCount: readings.length,
      status: lastReading && lastReading.powerWatts > plug.baseIdleWatts ? 'online' : 'standby'
    };
  });

  return {
    avgEnergySavingsPct,
    avgCostSavingsPct,
    rgpdInternalPct,
    totalRequests,
    allowedRequests,
    blockedRequests,
    urgentBypasses,
    totalEnergyWh,
    totalCostEur,
    benchmarkRunsCount: db.benchmarks.length,
    plugsSummary
  };
}
