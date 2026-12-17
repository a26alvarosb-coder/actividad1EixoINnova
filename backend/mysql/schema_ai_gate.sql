-- ============================================================================
-- EixoInnova — Eixo AI-Gate (MySQL 8.0+ / MariaDB 10.6+)
-- Esquema relacional completo: ventanas horarias (incluye nocturnas),
-- reservas de cursos sin solapamiento, logs de ejecución, enchufes y benchmarks.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS eixo_ai_gate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eixo_ai_gate;

CREATE TABLE IF NOT EXISTS schedule_windows (
  id VARCHAR(40) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  task_category ENUM('cursos', 'informes', 'desarrollo', 'sobrante') NOT NULL,
  days_json JSON NOT NULL COMMENT 'Ej: ["Lun","Mar","Mié","Jue","Vie"]',
  start_hour TINYINT UNSIGNED NOT NULL COMMENT '0..23',
  end_hour TINYINT UNSIGNED NOT NULL COMMENT '0..23 (si start_hour > end_hour, cruza medianoche)',
  assigned_model VARCHAR(80) NOT NULL,
  endpoint_path VARCHAR(120) NOT NULL,
  power_watts INT UNSIGNED NOT NULL DEFAULT 300,
  max_tokens_per_min INT UNSIGNED NOT NULL DEFAULT 60000,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_bookings (
  id VARCHAR(40) PRIMARY KEY,
  creator_name VARCHAR(100) NOT NULL,
  course_title VARCHAR(180) NOT NULL,
  day_name VARCHAR(20) NOT NULL COMMENT 'Lunes..Domingo',
  day_short VARCHAR(10) NOT NULL COMMENT 'Lun..Dom',
  start_hour TINYINT UNSIGNED NOT NULL,
  end_hour TINYINT UNSIGNED NOT NULL,
  slot_label VARCHAR(60) NOT NULL,
  booking_token VARCHAR(64) UNIQUE NOT NULL,
  estimated_wh INT UNSIGNED NOT NULL DEFAULT 840,
  status ENUM('confirmada', 'en_curso', 'completada', 'expirada') NOT NULL DEFAULT 'confirmada',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_booking_day_hours (day_short, start_hour, end_hour, status)
);

CREATE TABLE IF NOT EXISTS api_execution_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  requester VARCHAR(100) NOT NULL DEFAULT 'sistema',
  task_category VARCHAR(40) NOT NULL,
  decision_mode VARCHAR(40) NOT NULL COMMENT 'WINDOW_OPEN, FREE_POOL_SURPLUS, URGENT_BYPASS, BOOKING_TOKEN, BLOCKED',
  model_used VARCHAR(80) NULL,
  endpoint_used VARCHAR(160) NULL,
  is_urgent_bypass TINYINT(1) NOT NULL DEFAULT 0,
  bypass_reason VARCHAR(255) NULL,
  booking_id VARCHAR(40) NULL,
  http_status SMALLINT UNSIGNED NOT NULL COMMENT '200=Permitido, 403=Reserva fuera de hora, 423=Fuera de franja',
  latency_ms INT UNSIGNED NOT NULL DEFAULT 0,
  tokens_consumed INT UNSIGNED NOT NULL DEFAULT 0,
  smart_plug_id VARCHAR(40) NULL,
  energy_wh DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
  cost_eur DECIMAL(10,6) NOT NULL DEFAULT 0.000000,
  prompt_preview VARCHAR(200) NULL
);

CREATE TABLE IF NOT EXISTS smart_plug_readings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  plug_id VARCHAR(40) NOT NULL,
  plug_name VARCHAR(120) NOT NULL,
  linked_category VARCHAR(40) NOT NULL,
  power_watts DECIMAL(8,2) NOT NULL,
  energy_delta_wh DECIMAL(10,4) NOT NULL,
  cost_delta_eur DECIMAL(10,6) NOT NULL,
  source_mode ENUM('live_http', 'telemetry_bridge') NOT NULL DEFAULT 'telemetry_bridge',
  related_log_id BIGINT NULL
);

CREATE TABLE IF NOT EXISTS model_benchmark_runs (
  id VARCHAR(40) PRIMARY KEY,
  run_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  task_category VARCHAR(40) NOT NULL,
  task_prompt VARCHAR(255) NOT NULL,
  baseline_model VARCHAR(80) NOT NULL,
  results_json JSON NOT NULL COMMENT 'Array con métricas reales por modelo: latencia, tokens, Wh, coste, calidad y % ahorro medido'
);

-- Datos iniciales idempotentes
INSERT IGNORE INTO schedule_windows (id, title, task_category, days_json, start_hour, end_hour, assigned_model, endpoint_path, power_watts, description) VALUES
('win-01', 'Producción de Cursos IA (Valle Nocturno)', 'cursos', '["Lun","Mar","Mié","Jue","Vie"]', 22, 6, 'eixo-course-gen-v3', '/api/v1/gateway/courses', 420, 'Generación asíncrona de temarios y evaluaciones en horario valle (cruza medianoche).'),
('win-02', 'Informes y Actas Internas (Mónica / Dirección)', 'informes', '["Lun","Mar","Mié","Jue","Vie"]', 9, 13, 'eixo-private-70b', '/api/v1/gateway/internal-docs', 310, 'API privada on-premise RGPD para informes y actas.'),
('win-03', 'Desarrollo & Refactoring', 'desarrollo', '["Mar","Jue"]', 15, 19, 'eixo-coder-32b', '/api/v1/gateway/dev-assist', 380, 'Asistencia de código y tests en días asignados.'),
('win-04', 'Pool Libre (Uso Libre del Sobrante)', 'sobrante', '["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"]', 13, 15, 'eixo-lite-8b', '/api/v1/gateway/free-pool', 140, 'Tiempo sobrante abierto bajo demanda.');
