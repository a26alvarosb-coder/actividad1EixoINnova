import json
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))
import server as srv

httpd = srv.ThreadedHTTPServer(("127.0.0.1", 0), srv.EixoGatewayHandler)
port = httpd.server_address[1]
t = threading.Thread(target=httpd.serve_forever, daemon=True)
t.start()
base = f"http://127.0.0.1:{port}"


def call(method, path, body=None, headers=None):
    hdrs = {"Content-Type": "application/json", **(headers or {})}
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(f"{base}{path}", data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode("utf-8"))


try:
    st, data = call("GET", "/api/v1/health")
    assert st == 200 and data["status"] == "ok"

    # 1. Permitido durante el día
    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 10, "category": "informes", "requester": "Mónica", "prompt": "Acta semanal"})
    assert st == 200 and data["allowed"] is True and data["decisionMode"] == "WINDOW_OPEN"

    # 2. Se permite un intervalo nocturno que abarca la medianoche (22:00–06:00; verificado a las 02:00)
    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 2, "category": "cursos", "requester": "Batch", "prompt": "Curso nocturno"})
    assert st == 200 and data["allowed"] is True and data["decisionMode"] == "WINDOW_OPEN"

    # 3. Fuera de horario (bloqueado) (423)
    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 10, "category": "cursos", "requester": "Autor", "prompt": "Fuera de hora"})
    assert st == 423 and data["allowed"] is False

    # 4. Se permite el excedente en el fondo común (lun. 14:00)
    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 14, "category": "desarrollo", "requester": "Dev", "prompt": "Consulta sobrante"})
    assert st == 200 and data["decisionMode"] == "FREE_POOL_SURPLUS"

    # 5. Omisión urgente por solicitud: requiere un motivo (400), se completa correctamente con un motivo (200) y guarda un registro de auditoría
    st, _ = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 10, "category": "cursos", "urgent": True})
    assert st == 400
    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Lun", "hour": 10, "category": "cursos", "requester": "Dirección", "urgent": True, "urgentReason": "Entrega urgente comité"})
    assert st == 200 and data["decisionMode"] == "URGENT_BYPASS" and data["log"]["bypassReason"] == "Entrega urgente comité"

    # 6. Solapamiento de programación rechazado (409)
    st, _ = call("POST", "/api/v1/schedules", {"title": "Solape", "category": "desarrollo", "days": ["Lun"], "startHour": 10, "endHour": 12})
    assert st == 409

    # 7. Solapamiento de reservas rechazado (409), reserva válida creada (201) + token requerido (403 si es externo, 200 si es interno)
    st, _ = call("POST", "/api/v1/bookings", {"creator": "Test", "courseTitle": "Solape", "day": "Lunes", "slot": "2 horas (08:00 - 10:00)"})
    assert st == 409

    st, bk_res = call("POST", "/api/v1/bookings", {"creator": "Ana García", "courseTitle": "Energía Solar", "day": "Jueves", "slot": "2 horas (18:00 - 20:00)"})
    assert st == 201
    token = bk_res["booking"]["bookingToken"]

    st, _ = call("POST", "/api/v1/gateway/infer", {"day": "Jueves", "hour": 11, "category": "cursos", "bookingToken": token})
    assert st == 403

    st, data = call("POST", "/api/v1/gateway/infer", {"day": "Jueves", "hour": 18, "category": "cursos", "bookingToken": token, "prompt": "Unidad 1"})
    assert st == 200 and data["decisionMode"] == "BOOKING_TOKEN"

    # 8. Ejecución real de una evaluación comparativa (benchmark) con múltiples modelos
    st, bench = call("POST", "/api/v1/benchmarks/run", {"category": "informes", "prompt": "Benchmark real", "models": ["claude-sonnet-external", "eixo-private-70b", "eixo-lite-8b"]})
    assert st == 201 and len(bench["benchmark"]["results"]) == 3

    # 9. Encuesta sobre enchufes inteligentes
    st, poll = call("POST", "/api/v1/plugs/poll")
    assert st == 200 and len(poll["captured"]) == 3

    # 10. Lectura/actualización de la configuración
    st, cfg = call("GET", "/api/v1/config")
    assert st == 200 and "eixo-private-70b" in cfg["models"]

    print("ALL_10_REAL_API_INTEGRATION_TESTS_PASSED_OK")
finally:
    httpd.shutdown()
