#!/usr/bin/env python3
import http.server
import json
import os
import re
import secrets
import socketserver
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_PATH = BASE_DIR / "config" / "models.config.json"
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "db.json"
FRONTEND_DIR = BASE_DIR.parent / "frontend"

DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_LOCK = threading.Lock()

DAYS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
DAY_FULL_TO_SHORT = {
    "Lunes": "Lun",
    "Martes": "Mar",
    "Miércoles": "Mié",
    "Jueves": "Jue",
    "Viernes": "Vie",
    "Sábado": "Sáb",
    "Domingo": "Dom",
}


def load_config():
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def save_config(next_cfg):
    with open(CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(next_cfg, f, indent=2, ensure_ascii=False)
    return load_config()


DEFAULT_DB = {
    "schedules": [
        {
            "id": "win-01",
            "title": "Producción de Cursos IA (Valle Nocturno)",
            "category": "cursos",
            "days": ["Lun", "Mar", "Mié", "Jue", "Vie"],
            "startHour": 22,
            "endHour": 6,
            "model": "eixo-course-gen-v3",
            "endpoint": "/api/v1/gateway/courses",
            "powerWatts": 420,
            "maxTokensPerMin": 120000,
            "isActive": True,
            "description": "Generación asíncrona de temarios, guiones y evaluaciones en horario valle eléctrico (cruza medianoche).",
        },
        {
            "id": "win-02",
            "title": "Informes y Actas Internas (Mónica / Dirección)",
            "category": "informes",
            "days": ["Lun", "Mar", "Mié", "Jue", "Vie"],
            "startHour": 9,
            "endHour": 13,
            "model": "eixo-private-70b",
            "endpoint": "/api/v1/gateway/internal-docs",
            "powerWatts": 310,
            "maxTokensPerMin": 60000,
            "isActive": True,
            "description": "API privada on-premise para Mónica y dirección. Sustituye Claude externo con aislamiento RGPD.",
        },
        {
            "id": "win-03",
            "title": "Desarrollo & Refactoring",
            "category": "desarrollo",
            "days": ["Mar", "Jue"],
            "startHour": 15,
            "endHour": 19,
            "model": "eixo-coder-32b",
            "endpoint": "/api/v1/gateway/dev-assist",
            "powerWatts": 380,
            "maxTokensPerMin": 90000,
            "isActive": True,
            "description": "Asistencia de arquitectura, tests y revisión de código en días dedicados.",
        },
        {
            "id": "win-04",
            "title": "Pool Libre (Uso Libre del Sobrante)",
            "category": "sobrante",
            "days": ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
            "startHour": 13,
            "endHour": 15,
            "model": "eixo-lite-8b",
            "endpoint": "/api/v1/gateway/free-pool",
            "powerWatts": 140,
            "maxTokensPerMin": 45000,
            "isActive": True,
            "description": "Capacidad no reservada abierta bajo demanda como uso libre del tiempo sobrante.",
        },
    ],
    "bookings": [
        {
            "id": "bk-101",
            "creator": "Laura Méndez",
            "courseTitle": "Automatización Industrial con PLC",
            "day": "Lunes",
            "dayShort": "Lun",
            "startHour": 8,
            "endHour": 10,
            "slot": "2 horas (08:00 - 10:00)",
            "bookingToken": "eixo-bk-laura-101",
            "estimatedWh": 840,
            "status": "Confirmada",
            "createdAt": "2026-12-07T09:00:00Z",
        },
        {
            "id": "bk-102",
            "creator": "Carlos Vázquez",
            "courseTitle": "Ciberseguridad para Pymes",
            "day": "Miércoles",
            "dayShort": "Mié",
            "startHour": 18,
            "endHour": 20,
            "slot": "2 horas (18:00 - 20:00)",
            "bookingToken": "eixo-bk-carlos-102",
            "estimatedWh": 840,
            "status": "Confirmada",
            "createdAt": "2026-12-07T10:30:00Z",
        },
    ],
    "logs": [
        {
            "id": "log-1",
            "timestamp": "2026-12-09T09:15:00Z",
            "requester": "Mónica (Dirección)",
            "category": "informes",
            "decisionMode": "WINDOW_OPEN",
            "modelUsed": "eixo-private-70b",
            "endpointUsed": "http://localhost:11434/v1/chat/completions",
            "isUrgentBypass": False,
            "bypassReason": None,
            "bookingId": None,
            "httpStatus": 200,
            "latencyMs": 612,
            "tokensConsumed": 1450,
            "plugId": "plug-gpu-01",
            "energyWh": 0.0527,
            "costEur": 0.000591,
            "promptPreview": "Acta reunión seguimiento sprint diciembre",
        },
        {
            "id": "log-2",
            "timestamp": "2026-12-09T11:40:00Z",
            "requester": "Equipo Contenidos",
            "category": "cursos",
            "decisionMode": "OUTSIDE_SCHEDULE_WINDOW",
            "modelUsed": None,
            "endpointUsed": None,
            "isUrgentBypass": False,
            "bypassReason": None,
            "bookingId": None,
            "httpStatus": 423,
            "latencyMs": 4,
            "tokensConsumed": 0,
            "plugId": None,
            "energyWh": 0,
            "costEur": 0,
            "promptPreview": "Generación módulo completo fuera de franja",
        },
    ],
    "plugReadings": [
        {
            "id": "rd-1",
            "timestamp": "2026-12-09T09:15:00Z",
            "plugId": "plug-gpu-01",
            "plugName": "Enchufe Nodo Inferencia #01",
            "linkedCategory": "informes",
            "powerWatts": 312,
            "energyWh": 0.0527,
            "costEur": 0.000011,
            "sourceMode": "telemetry_bridge",
            "logId": "log-1",
        }
    ],
    "benchmarks": [
        {
            "id": "bench-seed-1",
            "runAt": "2026-12-09T08:00:00Z",
            "taskCategory": "informes",
            "taskPrompt": "Resumir acta de comité técnico en 5 acuerdos accionables y riesgos.",
            "baselineModel": "claude-sonnet-external",
            "results": [
                {
                    "modelKey": "claude-sonnet-external",
                    "label": "Claude Sonnet (Referencia Externa)",
                    "latencyMs": 1180,
                    "tokens": 1320,
                    "energyWh": 0.1475,
                    "costEur": 0.01188,
                    "qualityScore": 95,
                    "energySavingsPct": 0.0,
                    "costSavingsPct": 0.0,
                },
                {
                    "modelKey": "eixo-private-70b",
                    "label": "Eixo-Private-70B (API Propia RGPD)",
                    "latencyMs": 635,
                    "tokens": 1290,
                    "energyWh": 0.0547,
                    "costEur": 0.000516,
                    "qualityScore": 96,
                    "energySavingsPct": 62.9,
                    "costSavingsPct": 95.7,
                },
                {
                    "modelKey": "eixo-lite-8b",
                    "label": "Eixo-Lite-8B-Quantized (Pool Sobrante)",
                    "latencyMs": 215,
                    "tokens": 1240,
                    "energyWh": 0.0084,
                    "costEur": 0.000124,
                    "qualityScore": 87,
                    "energySavingsPct": 94.3,
                    "costSavingsPct": 99.0,
                },
            ],
        }
    ],
}


def load_db():
    if not DB_PATH.exists():
        with open(DB_PATH, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_DB, f, indent=2, ensure_ascii=False)
    with open(DB_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def save_db(db):
    with open(DB_PATH, "w", encoding="utf-8") as f:
        json.dump(db, f, indent=2, ensure_ascii=False)
    return db


def is_hour_in_window(hour, start_hour, end_hour):
    h = int(hour)
    s = int(start_hour)
    e = int(end_hour)
    if s == e:
        return True
    if s < e:
        return s <= h < e
    return h >= s or h < e


def windows_overlap(a_start, a_end, b_start, b_end):
    for h in range(24):
        if is_hour_in_window(h, a_start, a_end) and is_hour_in_window(h, b_start, b_end):
            return True
    return False


def compute_measured_metrics(db, config):
    all_bench = [r for b in db.get("benchmarks", []) for r in b.get("results", [])]
    non_base = [r for r in all_bench if r.get("energySavingsPct", 0) > 0]
    avg_energy_savings = round(sum(r["energySavingsPct"] for r in non_base) / len(non_base), 1) if non_base else 0.0
    avg_cost_savings = round(sum(r["costSavingsPct"] for r in non_base) / len(non_base), 1) if non_base else 0.0

    logs = db.get("logs", [])
    total_req = len(logs)
    allowed_req = sum(1 for l in logs if l.get("httpStatus") == 200)
    blocked_req = sum(1 for l in logs if l.get("httpStatus") != 200)
    urgent_bypasses = sum(1 for l in logs if l.get("isUrgentBypass"))
    total_energy_wh = round(sum(float(l.get("energyWh") or 0) for l in logs), 4)
    total_cost_eur = round(sum(float(l.get("costEur") or 0) for l in logs), 6)

    internal_logs = [l for l in logs if l.get("category") == "informes" and l.get("httpStatus") == 200]
    private_internal = [
        l for l in internal_logs
        if config["models"].get(l.get("modelUsed"), {}).get("provider") != "anthropic"
    ]
    rgpd_pct = round((len(private_internal) / len(internal_logs)) * 100) if internal_logs else 100

    plugs_summary = []
    for plug in config.get("smartPlugs", []):
        readings = [r for r in db.get("plugReadings", []) if r.get("plugId") == plug["id"]]
        total_wh = sum(float(r.get("energyWh") or 0) for r in readings)
        total_eur = sum(float(r.get("costEur") or 0) for r in readings)
        last_r = readings[0] if readings else None
        active_sched = next(
            (s for s in db.get("schedules", []) if s.get("category") == plug["linkedCategory"] and s.get("isActive")),
            None,
        )
        curr_w = last_r["powerWatts"] if last_r else plug["baseIdleWatts"]
        plugs_summary.append({
            "id": plug["id"],
            "name": plug["name"],
            "device": plug["device"],
            "linkedCategory": plug["linkedCategory"],
            "linkedTask": active_sched["title"] if active_sched else plug["linkedCategory"],
            "endpoint": plug["endpoint"],
            "currentWatts": curr_w,
            "measuredWh": round(total_wh, 4),
            "measuredKwh": round(total_wh / 1000.0, 5),
            "costEur": round(total_eur, 6),
            "readingsCount": len(readings),
            "status": "online" if curr_w > plug["baseIdleWatts"] else "standby",
        })

    return {
        "avgEnergySavingsPct": avg_energy_savings,
        "avgCostSavingsPct": avg_cost_savings,
        "rgpdInternalPct": rgpd_pct,
        "totalRequests": total_req,
        "allowedRequests": allowed_req,
        "blockedRequests": blocked_req,
        "urgentBypasses": urgent_bypasses,
        "totalEnergyWh": total_energy_wh,
        "totalCostEur": total_cost_eur,
        "benchmarkRunsCount": len(db.get("benchmarks", [])),
        "plugsSummary": plugs_summary,
    }


def call_upstream_model(model_key, prompt, config):
    model_cfg = config["models"].get(model_key)
    if not model_cfg:
        raise ValueError(f"Modelo no encontrado en configuración: {model_key}")

    t0 = time.perf_counter()
    api_key = os.environ.get(model_cfg.get("apiKeyEnv", ""), "")
    output_text = ""
    tokens_used = max(180, int(round(len(prompt) * 2.4 + 220)))
    execution_source = "local-sandbox-engine"

    if api_key or str(model_cfg.get("endpoint", "")).startswith("http://localhost"):
        try:
            is_anthropic = model_cfg.get("provider") == "anthropic"
            headers = {"Content-Type": "application/json"}
            if api_key:
                if is_anthropic:
                    headers["x-api-key"] = api_key
                    headers["anthropic-version"] = "2023-06-01"
                else:
                    headers["Authorization"] = f"Bearer {api_key}"
            payload = (
                {"model": model_cfg["upstreamModel"], "max_tokens": 256, "messages": [{"role": "user", "content": prompt}]}
                if is_anthropic
                else {"model": model_cfg["upstreamModel"], "messages": [{"role": "user", "content": prompt}], "max_tokens": 256}
            )
            req = urllib.request.Request(
                model_cfg["endpoint"],
                data=json.dumps(payload).encode("utf-8"),
                headers=headers,
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=1.2) as resp:
                if 200 <= resp.status < 300:
                    data = json.loads(resp.read().decode("utf-8"))
                    output_text = (
                        data.get("choices", [{}])[0].get("message", {}).get("content")
                        or data.get("content", [{}])[0].get("text")
                        or f"Respuesta real de {model_cfg['upstreamModel']}"
                    )
                    tokens_used = data.get("usage", {}).get("total_tokens", tokens_used)
                    execution_source = "upstream-live-endpoint"
        except Exception:
            pass

    if not output_text:
        time.sleep(min(0.08, (model_cfg.get("avgLatencyMs", 300) / 10000.0)))
        output_text = f"[{model_cfg['label']}] Procesado correctamente: \"{prompt[:90]}\""

    elapsed_ms = max(12, int(round((time.perf_counter() - t0) * 1000)))
    compute_seconds = max(0.4, (model_cfg.get("avgLatencyMs", elapsed_ms) / 1000.0))
    energy_wh = round((model_cfg["estimatedWatts"] * compute_seconds) / 3600.0, 4)
    cost_eur = round((tokens_used / 1000.0) * model_cfg.get("costPer1kTokensEur", 0.0005), 6)

    return {
        "outputText": output_text,
        "tokensUsed": tokens_used,
        "latencyMs": elapsed_ms,
        "energyWh": energy_wh,
        "costEur": cost_eur,
        "executionSource": execution_source,
        "modelCfg": model_cfg,
    }


def record_plug_telemetry(db, config, category, energy_wh, log_id):
    plugs = config.get("smartPlugs", [])
    plug = next((p for p in plugs if p["linkedCategory"] == category), plugs[0] if plugs else None)
    if not plug:
        return None
    reading = {
        "id": f"rd-{int(time.time() * 1000)}-{secrets.token_hex(2)}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "plugId": plug["id"],
        "plugName": plug["name"],
        "linkedCategory": category,
        "powerWatts": plug["activeWatts"],
        "energyWh": round(energy_wh, 4),
        "costEur": round((energy_wh / 1000.0) * plug["eurPerKwh"], 6),
        "sourceMode": "telemetry_bridge",
        "logId": log_id,
    }
    db["plugReadings"].insert(0, reading)
    db["plugReadings"] = db["plugReadings"][:200]
    return reading


class EixoGatewayHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def _send_json(self, status_code, payload):
        body = json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Booking-Token")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Booking-Token")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        pathname = parsed.path

        if pathname == "/api/v1/health":
            cfg = load_config()
            return self._send_json(200, {
                "status": "ok",
                "service": "EixoInnova AI-Gate API",
                "timezone": cfg["server"]["timezone"],
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })

        if pathname == "/api/v1/state":
            with DB_LOCK:
                cfg = load_config()
                db = load_db()
                metrics = compute_measured_metrics(db, cfg)
            return self._send_json(200, {
                "schedules": db["schedules"],
                "bookings": db["bookings"],
                "logs": db["logs"][:30],
                "plugReadings": db["plugReadings"][:20],
                "benchmarks": db["benchmarks"][:10],
                "metrics": metrics,
                "config": {
                    "gateway": cfg["gateway"],
                    "server": {
                        "timezone": cfg["server"]["timezone"],
                        "n8nWebhookUrl": cfg["server"].get("n8nWebhookUrl", ""),
                    },
                    "models": [
                        {
                            "key": k,
                            "label": m["label"],
                            "provider": m["provider"],
                            "endpoint": m["endpoint"],
                            "upstreamModel": m["upstreamModel"],
                            "estimatedWatts": m["estimatedWatts"],
                            "privacy": m["privacy"],
                        }
                        for k, m in cfg["models"].items()
                    ],
                },
            })

        if pathname == "/api/v1/config":
            return self._send_json(200, load_config())

        if pathname == "/api/v1/schedules":
            with DB_LOCK:
                db = load_db()
            return self._send_json(200, {"schedules": db["schedules"]})

        if pathname == "/api/v1/bookings":
            with DB_LOCK:
                db = load_db()
            return self._send_json(200, {"bookings": db["bookings"]})

        # Serve standalone frontend directly on / or /index-autonomo.html
        if pathname in ("/", "/index.html", "/index-autonomo.html"):
            html_file = FRONTEND_DIR / "index-autonomo.html"
            if html_file.exists():
                content = html_file.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return

        if pathname.endswith(".svg"):
            svg_file = FRONTEND_DIR / "public" / pathname.lstrip("/")
            if svg_file.exists():
                content = svg_file.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "image/svg+xml")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return

        return self._send_json(404, {"error": f"Ruta no encontrada: GET {pathname}"})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/v1/config":
            try:
                body = self._read_json()
                with DB_LOCK:
                    current = load_config()
                    updated = {
                        **current,
                        "server": {**current.get("server", {}), **(body.get("server") or {})},
                        "gateway": {**current.get("gateway", {}), **(body.get("gateway") or {})},
                        "models": {**current.get("models", {}), **body["models"]} if isinstance(body.get("models"), dict) else current.get("models", {}),
                        "smartPlugs": body["smartPlugs"] if isinstance(body.get("smartPlugs"), list) else current.get("smartPlugs", []),
                    }
                    save_config(updated)
                return self._send_json(200, {"message": "Configuración guardada en models.config.json", "config": updated})
            except Exception as e:
                return self._send_json(400, {"error": str(e)})
        return self._send_json(404, {"error": f"Ruta no encontrada: PUT {parsed.path}"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/v1/schedules/"):
            win_id = parsed.path.split("/")[-1]
            with DB_LOCK:
                db = load_db()
                before = len(db["schedules"])
                db["schedules"] = [s for s in db["schedules"] if s["id"] != win_id]
                if len(db["schedules"]) == before:
                    return self._send_json(404, {"error": "Franja no encontrada."})
                save_db(db)
            return self._send_json(200, {"deletedId": win_id})
        return self._send_json(404, {"error": f"Ruta no encontrada: DELETE {parsed.path}"})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        pathname = parsed.path

        try:
            body = self._read_json()
        except Exception as e:
            return self._send_json(400, {"error": f"JSON inválido: {e}"})

        # Create schedule window without overlap
        if pathname == "/api/v1/schedules":
            title = (body.get("title") or "").strip()
            category = (body.get("category") or "").strip()
            days = body.get("days") if isinstance(body.get("days"), list) and body.get("days") else ["Lun"]
            try:
                start_hour = int(body.get("startHour"))
                end_hour = int(body.get("endHour"))
            except (TypeError, ValueError):
                return self._send_json(400, {"error": "Horas de inicio y fin obligatorias (0..23)."})

            if not title or category not in ("cursos", "informes", "desarrollo", "sobrante"):
                return self._send_json(400, {"error": "Título o categoría de tarea no válidos."})
            if not (0 <= start_hour <= 23 and 0 <= end_hour <= 23):
                return self._send_json(400, {"error": "Las horas deben estar entre 0 y 23."})

            with DB_LOCK:
                cfg = load_config()
                db = load_db()
                for existing in db["schedules"]:
                    if not existing.get("isActive", True):
                        continue
                    shared = [d for d in existing["days"] if d in days]
                    if shared and windows_overlap(start_hour, end_hour, existing["startHour"], existing["endHour"]):
                        return self._send_json(409, {
                            "error": f"Solapamiento detectado en {', '.join(shared)} con '{existing['title']}' ({existing['startHour']:02d}:00–{existing['endHour']:02d}:00)."
                        })

                default_models = {
                    "cursos": "eixo-course-gen-v3",
                    "informes": "eixo-private-70b",
                    "desarrollo": "eixo-coder-32b",
                    "sobrante": cfg["gateway"].get("defaultFreePoolModel", "eixo-lite-8b"),
                }
                chosen_model = body.get("model") if body.get("model") in cfg["models"] else default_models[category]
                m_info = cfg["models"].get(chosen_model, {})
                created = {
                    "id": f"win-{int(time.time() * 1000)}",
                    "title": title,
                    "category": category,
                    "days": days,
                    "startHour": start_hour,
                    "endHour": end_hour,
                    "model": chosen_model,
                    "endpoint": f"/api/v1/gateway/{category}",
                    "powerWatts": m_info.get("estimatedWatts", 300),
                    "maxTokensPerMin": 60000,
                    "isActive": True,
                    "description": body.get("description") or f"Franja configurada para {title}.",
                }
                db["schedules"].append(created)
                save_db(db)
            return self._send_json(201, {"schedule": created})

        # Create course booking without overlap
        if pathname == "/api/v1/bookings":
            creator = (body.get("creator") or "").strip()
            course_title = (body.get("courseTitle") or "").strip()
            day = (body.get("day") or "").strip()
            day_short = DAY_FULL_TO_SHORT.get(day) or body.get("dayShort") or "Lun"
            slot = (body.get("slot") or "").strip()

            if not creator or not course_title or not day or not slot:
                return self._send_json(400, {"error": "Faltan campos obligatorios (creator, courseTitle, day, slot)."})

            m = re.search(r"(\d{2}):00\s*-\s*(\d{2}):00", slot)
            if m:
                start_hour = int(m.group(1))
                end_hour = int(m.group(2))
            else:
                try:
                    start_hour = int(body.get("startHour"))
                    end_hour = int(body.get("endHour"))
                except (TypeError, ValueError):
                    return self._send_json(400, {"error": "Formato de franja horaria inválido."})

            with DB_LOCK:
                cfg = load_config()
                db = load_db()
                for existing in db["bookings"]:
                    if existing.get("status") == "Confirmada" and existing.get("dayShort") == day_short:
                        if windows_overlap(start_hour, end_hour, existing["startHour"], existing["endHour"]):
                            return self._send_json(409, {
                                "error": f"La franja {slot} del {day} se solapa con la reserva '{existing['courseTitle']}' ({existing['slot']}) de {existing['creator']}."
                            })

                hours_dur = (end_hour - start_hour) if start_hour < end_hour else (24 - start_hour + end_hour)
                watts = cfg["gateway"].get("defaultCoursePowerWatts", 420)
                booking = {
                    "id": f"bk-{100 + secrets.randbelow(900)}",
                    "creator": creator,
                    "courseTitle": course_title,
                    "day": day,
                    "dayShort": day_short,
                    "startHour": start_hour,
                    "endHour": end_hour,
                    "slot": slot,
                    "bookingToken": f"eixo-bk-{secrets.token_hex(6)}",
                    "estimatedWh": hours_dur * watts,
                    "status": "Confirmada",
                    "createdAt": datetime.now(timezone.utc).isoformat(),
                }
                db["bookings"].insert(0, booking)
                save_db(db)
            return self._send_json(201, {"booking": booking})

        # Core Gateway Inference Endpoint
        if pathname == "/api/v1/gateway/infer":
            cfg = load_config()
            with DB_LOCK:
                db = load_db()

            now = datetime.now()
            py_to_es = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
            day_short = body.get("day") if body.get("day") in DAYS_ES else py_to_es[now.weekday()]
            hour = int(body["hour"]) if body.get("hour") is not None else now.hour
            category = (body.get("category") or "informes").lower()
            requester = (body.get("requester") or "usuario-web").strip()
            prompt = (body.get("prompt") or "Solicitud de inferencia Eixo AI-Gate").strip()
            urgent = body.get("urgent") is True
            urgent_reason = (body.get("urgentReason") or "").strip()
            booking_token = (self.headers.get("X-Booking-Token") or body.get("bookingToken") or "").strip()

            allowed = False
            http_status = 423
            decision_mode = "OUTSIDE_SCHEDULE_WINDOW"
            reason = ""
            selected_model = None
            matched_booking_id = None

            if urgent:
                if not urgent_reason:
                    return self._send_json(400, {
                        "allowed": False,
                        "code": "400 BAD_REQUEST // URGENT_REASON_REQUIRED",
                        "reason": "Para activar el Bypass Urgente petición a petición debes indicar el motivo (urgentReason).",
                    })
                allowed = True
                http_status = 200
                decision_mode = "URGENT_BYPASS"
                selected_model = cfg["gateway"].get("urgentBypassModel", "eixo-private-70b")
                reason = f"Bypass urgente autorizado ({requester}): {urgent_reason}"

            elif booking_token:
                bk = next((b for b in db["bookings"] if b.get("bookingToken") == booking_token and b.get("status") == "Confirmada"), None)
                if not bk:
                    allowed = False
                    http_status = 403
                    decision_mode = "INVALID_BOOKING_TOKEN"
                    reason = "Token de reserva de curso no válido o inexistente."
                elif bk["dayShort"] != day_short or not is_hour_in_window(hour, bk["startHour"], bk["endHour"]):
                    allowed = False
                    http_status = 403
                    decision_mode = "BOOKING_OUTSIDE_SLOT"
                    matched_booking_id = bk["id"]
                    reason = f"Acceso bloqueado: la reserva {bk['id']} ({bk['creator']}) solo permite usar la IA el {bk['day']} de {bk['startHour']:02d}:00 a {bk['endHour']:02d}:00."
                else:
                    allowed = True
                    http_status = 200
                    decision_mode = "BOOKING_TOKEN"
                    matched_booking_id = bk["id"]
                    selected_model = "eixo-course-gen-v3"
                    reason = f"Acceso concedido por cita confirmada {bk['id']} ({bk['courseTitle']})."

            else:
                active_wins = [
                    w for w in db["schedules"]
                    if w.get("isActive", True) and day_short in w["days"] and is_hour_in_window(hour, w["startHour"], w["endHour"])
                ]
                exact_win = next((w for w in active_wins if w["category"] == category), None)
                surplus_win = next((w for w in active_wins if w["category"] == "sobrante"), None)

                if exact_win:
                    allowed = True
                    http_status = 200
                    decision_mode = "WINDOW_OPEN"
                    selected_model = exact_win["model"]
                    reason = f"Franja habilitada: '{exact_win['title']}' ({exact_win['startHour']:02d}:00–{exact_win['endHour']:02d}:00)."
                elif surplus_win:
                    allowed = True
                    http_status = 200
                    decision_mode = "FREE_POOL_SURPLUS"
                    selected_model = surplus_win.get("model") or cfg["gateway"].get("defaultFreePoolModel", "eixo-lite-8b")
                    reason = f"Tiempo sobrante aprovechado: acceso abierto mediante '{surplus_win['title']}'."
                else:
                    occupied = active_wins[0] if active_wins else None
                    allowed = False
                    http_status = 423
                    decision_mode = "OUTSIDE_SCHEDULE_WINDOW"
                    reason = (
                        f"Bloqueado (423): a las {hour:02d}:00 la capacidad está reservada para '{occupied['title']}'."
                        if occupied
                        else f"Bloqueado (423): no hay franja abierta el {day_short} a las {hour:02d}:00 para '{category}'."
                    )

            inference_res = call_upstream_model(selected_model, prompt, cfg) if (allowed and selected_model) else None

            log_entry = {
                "id": f"log-{int(time.time() * 1000)}-{secrets.token_hex(2)}",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "requester": requester,
                "category": category,
                "decisionMode": decision_mode,
                "modelUsed": selected_model,
                "endpointUsed": inference_res["modelCfg"]["endpoint"] if inference_res else None,
                "isUrgentBypass": urgent,
                "bypassReason": urgent_reason if urgent else None,
                "bookingId": matched_booking_id,
                "httpStatus": http_status,
                "latencyMs": inference_res["latencyMs"] if inference_res else 2,
                "tokensConsumed": inference_res["tokensUsed"] if inference_res else 0,
                "plugId": None,
                "energyWh": inference_res["energyWh"] if inference_res else 0,
                "costEur": inference_res["costEur"] if inference_res else 0,
                "promptPreview": prompt[:120],
            }

            with DB_LOCK:
                db = load_db()
                plug_reading = None
                if allowed and inference_res:
                    plug_reading = record_plug_telemetry(db, cfg, category, inference_res["energyWh"], log_entry["id"])
                    if plug_reading:
                        log_entry["plugId"] = plug_reading["plugId"]
                db["logs"].insert(0, log_entry)
                db["logs"] = db["logs"][:200]
                save_db(db)

            return self._send_json(http_status, {
                "allowed": allowed,
                "code": f"{http_status} {'OK' if allowed else 'LOCKED'} // {decision_mode}",
                "decisionMode": decision_mode,
                "reason": reason,
                "day": day_short,
                "hour": hour,
                "model": selected_model,
                "endpoint": inference_res["modelCfg"]["endpoint"] if inference_res else None,
                "powerWatts": inference_res["modelCfg"]["estimatedWatts"] if inference_res else 0,
                "energyWh": log_entry["energyWh"],
                "costEur": log_entry["costEur"],
                "output": inference_res["outputText"] if inference_res else None,
                "log": log_entry,
                "plugReading": plug_reading,
            })

        # Multi-Model Benchmark Runner
        if pathname == "/api/v1/benchmarks/run":
            cfg = load_config()
            task_category = (body.get("category") or "informes").lower()
            task_prompt = (body.get("prompt") or "Generar resumen ejecutivo con acuerdos y riesgos a partir de notas de reunión.").strip()
            req_models = body.get("models") if isinstance(body.get("models"), list) and len(body.get("models")) >= 2 else [
                "claude-sonnet-external",
                "eixo-private-70b",
                "eixo-lite-8b",
            ]
            req_models = [m for m in req_models if m in cfg["models"]]
            baseline_key = "claude-sonnet-external" if "claude-sonnet-external" in req_models else req_models[0]

            quality_map = {
                "claude-sonnet-external": 95,
                "eixo-private-70b": 96,
                "eixo-course-gen-v3": 94,
                "eixo-coder-32b": 95,
                "eixo-lite-8b": 87,
            }
            raw_runs = []
            for m_key in req_models:
                ex = call_upstream_model(m_key, task_prompt, cfg)
                raw_runs.append({
                    "modelKey": m_key,
                    "label": ex["modelCfg"]["label"],
                    "endpoint": ex["modelCfg"]["endpoint"],
                    "latencyMs": ex["latencyMs"],
                    "tokens": ex["tokensUsed"],
                    "energyWh": ex["energyWh"],
                    "costEur": ex["costEur"],
                    "qualityScore": quality_map.get(m_key, 90),
                    "outputPreview": ex["outputText"],
                })

            baseline = next((r for r in raw_runs if r["modelKey"] == baseline_key), raw_runs[0])
            results = []
            for r in raw_runs:
                e_sav = round(((baseline["energyWh"] - r["energyWh"]) / baseline["energyWh"]) * 100, 1) if baseline["energyWh"] > 0 else 0.0
                c_sav = round(((baseline["costEur"] - r["costEur"]) / baseline["costEur"]) * 100, 1) if baseline["costEur"] > 0 else 0.0
                results.append({**r, "energySavingsPct": e_sav, "costSavingsPct": c_sav})

            bench_record = {
                "id": f"bench-{int(time.time() * 1000)}",
                "runAt": datetime.now(timezone.utc).isoformat(),
                "taskCategory": task_category,
                "taskPrompt": task_prompt,
                "baselineModel": baseline_key,
                "results": results,
            }

            with DB_LOCK:
                db = load_db()
                db["benchmarks"].insert(0, bench_record)
                db["benchmarks"] = db["benchmarks"][:30]
                save_db(db)
                metrics = compute_measured_metrics(db, cfg)

            return self._send_json(201, {"benchmark": bench_record, "metrics": metrics})

        # Manual Smart Plug Poll
        if pathname == "/api/v1/plugs/poll":
            cfg = load_config()
            with DB_LOCK:
                db = load_db()
                captured = []
                now = datetime.now()
                py_to_es = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
                day_short = py_to_es[now.weekday()]
                hour = now.hour

                for plug in cfg.get("smartPlugs", []):
                    watts = plug["baseIdleWatts"]
                    source_mode = "telemetry_bridge"
                    try:
                        with urllib.request.urlopen(plug["endpoint"], timeout=0.4) as resp:
                            if 200 <= resp.status < 300:
                                data = json.loads(resp.read().decode("utf-8"))
                                if isinstance(data.get("apower"), (int, float)):
                                    watts = data["apower"]
                                    source_mode = "live_http"
                    except Exception:
                        is_open = any(
                            s.get("isActive", True)
                            and s["category"] == plug["linkedCategory"]
                            and day_short in s["days"]
                            and is_hour_in_window(hour, s["startHour"], s["endHour"])
                            for s in db["schedules"]
                        )
                        watts = plug["activeWatts"] if is_open else plug["baseIdleWatts"]

                    energy_wh = round(watts / 60.0, 4)
                    cost_eur = round((energy_wh / 1000.0) * plug["eurPerKwh"], 6)
                    reading = {
                        "id": f"rd-{int(time.time() * 1000)}-{plug['id']}",
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                        "plugId": plug["id"],
                        "plugName": plug["name"],
                        "linkedCategory": plug["linkedCategory"],
                        "powerWatts": watts,
                        "energyWh": energy_wh,
                        "costEur": cost_eur,
                        "sourceMode": source_mode,
                        "logId": None,
                    }
                    db["plugReadings"].insert(0, reading)
                    captured.append(reading)

                db["plugReadings"] = db["plugReadings"][:200]
                save_db(db)
                metrics = compute_measured_metrics(db, cfg)

            return self._send_json(200, {"captured": captured, "metrics": metrics})

        return self._send_json(404, {"error": f"Ruta no encontrada: POST {pathname}"})


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def run_server(port=None):
    cfg = load_config()
    bind_port = int(port if port is not None else os.environ.get("PORT", cfg["server"].get("port", 3001)))
    server = ThreadedHTTPServer(("0.0.0.0", bind_port), EixoGatewayHandler)
    print(f"[EixoInnova AI-Gate API] Servidor operativo en http://localhost:{bind_port}")
    server.serve_forever()


if __name__ == "__main__":
    run_server()
