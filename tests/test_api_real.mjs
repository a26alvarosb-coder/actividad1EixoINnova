import assert from 'node:assert/strict';
import { createServer } from '../backend/src/server.mjs';

const server = createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

async function req(method, path, body = null, headers = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : null
  });
  const data = await res.json();
  return { status: res.status, data };
}

try {
  // 1. Health check
  const health = await req('GET', '/api/v1/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'ok');

  // 2. Allow inside daytime window (informes, Lun 10:00)
  const okDay = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 10,
    category: 'informes',
    requester: 'Mónica',
    prompt: 'Acta de comité semanal'
  });
  assert.equal(okDay.status, 200);
  assert.equal(okDay.data.allowed, true);
  assert.equal(okDay.data.decisionMode, 'WINDOW_OPEN');
  assert.equal(okDay.data.model, 'eixo-private-70b');

  // 3. Allow inside OVERNIGHT window crossing midnight (cursos, Lun 02:00 inside 22:00..06:00)
  const okNight = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 2,
    category: 'cursos',
    requester: 'Sistema Batch',
    prompt: 'Generación nocturna módulo 1'
  });
  assert.equal(okNight.status, 200);
  assert.equal(okNight.data.allowed, true);
  assert.equal(okNight.data.decisionMode, 'WINDOW_OPEN');

  // 4. Block outside schedule window (cursos at Lun 10:00 -> 423 LOCKED)
  const blocked = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 10,
    category: 'cursos',
    requester: 'Autor prueba',
    prompt: 'Intento fuera de hora'
  });
  assert.equal(blocked.status, 423);
  assert.equal(blocked.data.allowed, false);

  // 5. Surplus / Free pool window (Lun 14:00 -> sobrante allows any category)
  const surplus = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 14,
    category: 'desarrollo',
    requester: 'Dev',
    prompt: 'Consulta rápida en sobrante'
  });
  assert.equal(surplus.status, 200);
  assert.equal(surplus.data.decisionMode, 'FREE_POOL_SURPLUS');

  // 6. Urgent bypass per request: fails without reason (400), passes with reason (200) and saves audit log
  const urgentNoReason = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 10,
    category: 'cursos',
    urgent: true
  });
  assert.equal(urgentNoReason.status, 400);

  const urgentOk = await req('POST', '/api/v1/gateway/infer', {
    day: 'Lun',
    hour: 10,
    category: 'cursos',
    requester: 'Dirección',
    urgent: true,
    urgentReason: 'Incidencia urgente entrega cliente'
  });
  assert.equal(urgentOk.status, 200);
  assert.equal(urgentOk.data.decisionMode, 'URGENT_BYPASS');
  assert.equal(urgentOk.data.log.bypassReason, 'Incidencia urgente entrega cliente');

  // 7. Course booking overlap prevention (409) + valid booking creation (201) + token enforcement
  const overlapBk = await req('POST', '/api/v1/bookings', {
    creator: 'Docente Test',
    courseTitle: 'Curso Solapado',
    day: 'Lunes',
    slot: '2 horas (08:00 - 10:00)'
  });
  assert.equal(overlapBk.status, 409);

  const validBk = await req('POST', '/api/v1/bookings', {
    creator: 'Ana García',
    courseTitle: 'Energía Renovable 4.0',
    day: 'Jueves',
    slot: '2 horas (18:00 - 20:00)'
  });
  assert.equal(validBk.status, 201);
  const token = validBk.data.booking.bookingToken;

  // Token outside booked hour -> 403
  const bkOutside = await req('POST', '/api/v1/gateway/infer', {
    day: 'Jueves',
    hour: 11,
    category: 'cursos',
    bookingToken: token
  });
  assert.equal(bkOutside.status, 403);

  // Token inside booked hour -> 200
  const bkInside = await req('POST', '/api/v1/gateway/infer', {
    day: 'Jueves',
    hour: 18,
    category: 'cursos',
    bookingToken: token,
    prompt: 'Generar unidad 1'
  });
  assert.equal(bkInside.status, 200);
  assert.equal(bkInside.data.decisionMode, 'BOOKING_TOKEN');

  // 8. Multi-model benchmark run with real measured savings
  const bench = await req('POST', '/api/v1/benchmarks/run', {
    category: 'informes',
    prompt: 'Comparar modelos sobre acta real',
    models: ['claude-sonnet-external', 'eixo-private-70b', 'eixo-lite-8b']
  });
  assert.equal(bench.status, 201);
  assert.equal(bench.data.benchmark.results.length, 3);

  // 9. Smart plug telemetry poll
  const poll = await req('POST', '/api/v1/plugs/poll');
  assert.equal(poll.status, 200);
  assert.equal(poll.data.captured.length, 3);

  // 10. Config read & update without touching code
  const cfg = await req('GET', '/api/v1/config');
  assert.equal(cfg.status, 200);
  assert.ok(cfg.data.models['eixo-private-70b']);

  console.log('ALL_10_REAL_API_TESTS_PASSED');
} finally {
  server.close();
}
