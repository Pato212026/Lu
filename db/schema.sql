-- ============================================================
--  PROYECTO: Sistema de Gestión Freelance para Lucía
--  Caso 04 - "Freelance en Apuros"
--  Motor: SQLite (SQL relacional)
--  Contenido: DDL (estructura) + DML (datos de prueba)
-- ============================================================

-- Activar el control de claves foráneas (importante en SQLite)
PRAGMA foreign_keys = ON;

-- ============================================================
--  DDL: CREACIÓN DE TABLAS
-- ============================================================

-- Limpieza previa (por si se vuelve a ejecutar el script)
DROP TABLE IF EXISTS pagos;
DROP TABLE IF EXISTS registros_horas;
DROP TABLE IF EXISTS proyectos;
DROP TABLE IF EXISTS clientes;

-- ------------------------------------------------------------
-- Tabla: clientes
-- Lucía tiene 6 clientes fijos y varios esporádicos.
-- ------------------------------------------------------------
CREATE TABLE clientes (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT    NOT NULL,
    email           TEXT,
    telefono        TEXT,
    tipo            TEXT    NOT NULL DEFAULT 'esporadico'
                            CHECK (tipo IN ('fijo', 'esporadico')),
    fecha_registro  TEXT    NOT NULL DEFAULT (date('now'))
);

-- ------------------------------------------------------------
-- Tabla: proyectos
-- Cada proyecto pertenece a un cliente.
-- Modalidad de cobro: por proyecto (precio fijo), por hora,
-- o suscripción mensual.
-- ------------------------------------------------------------
CREATE TABLE proyectos (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id         INTEGER NOT NULL,
    nombre             TEXT    NOT NULL,
    descripcion        TEXT,
    modalidad_cobro    TEXT    NOT NULL
                               CHECK (modalidad_cobro IN ('proyecto', 'hora', 'suscripcion')),
    -- Precio fijo si la modalidad es 'proyecto'
    precio_proyecto    REAL    DEFAULT 0,
    -- Tarifa por hora si la modalidad es 'hora'
    tarifa_hora        REAL    DEFAULT 0,
    -- Monto mensual si la modalidad es 'suscripcion'
    monto_suscripcion  REAL    DEFAULT 0,
    estado             TEXT    NOT NULL DEFAULT 'activo'
                               CHECK (estado IN ('activo', 'finalizado', 'pausado')),
    fecha_inicio       TEXT    NOT NULL DEFAULT (date('now')),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Tabla: registros_horas
-- Cada registro es una sesión de trabajo cronometrada
-- asociada a un proyecto (y por lo tanto a un cliente).
-- ------------------------------------------------------------
CREATE TABLE registros_horas (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    proyecto_id     INTEGER NOT NULL,
    fecha           TEXT    NOT NULL DEFAULT (date('now')),
    hora_inicio     TEXT    NOT NULL,
    hora_fin        TEXT,
    -- Minutos trabajados en la sesión (lo calcula la app al detener el cronómetro)
    minutos         INTEGER NOT NULL DEFAULT 0,
    descripcion     TEXT,
    FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Tabla: pagos
-- Registra lo facturado y su estado (pagado / pendiente).
-- Permite responder "cuánto me deben aún".
-- ------------------------------------------------------------
CREATE TABLE pagos (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    proyecto_id     INTEGER NOT NULL,
    monto           REAL    NOT NULL,
    estado          TEXT    NOT NULL DEFAULT 'pendiente'
                            CHECK (estado IN ('pagado', 'pendiente')),
    fecha_emision   TEXT    NOT NULL DEFAULT (date('now')),
    fecha_pago      TEXT,
    FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

-- ============================================================
--  DML: DATOS DE PRUEBA
-- ============================================================

-- ---- CLIENTES (6 fijos + 2 esporádicos) ----
INSERT INTO clientes (nombre, email, telefono, tipo) VALUES
('Café Aroma',            'contacto@cafearoma.cl',      '+56 9 1111 1111', 'fijo'),
('Boutique Lila',         'hola@boutiquelila.cl',       '+56 9 2222 2222', 'fijo'),
('Gimnasio PowerFit',     'admin@powerfit.cl',          '+56 9 3333 3333', 'fijo'),
('Estudio Dental Norte',  'recepcion@dentalnorte.cl',   '+56 9 4444 4444', 'fijo'),
('Veterinaria Patitas',   'info@patitas.cl',            '+56 9 5555 5555', 'fijo'),
('Editorial Andes',       'editorial@andes.cl',         '+56 9 6666 6666', 'fijo'),
('Food Truck El Wey',     'elwey@gmail.com',            '+56 9 7777 7777', 'esporadico'),
('Tienda Vintage 90s',    'vintage90s@gmail.com',       '+56 9 8888 8888', 'esporadico');

-- ---- PROYECTOS (mezclando las 3 modalidades de cobro) ----
-- Cliente 1: Café Aroma (suscripción mensual)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, monto_suscripcion, estado) VALUES
(1, 'Gestión RRSS mensual', 'Diseño de posts para redes sociales', 'suscripcion', 180000, 'activo');

-- Cliente 2: Boutique Lila (por proyecto)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, precio_proyecto, estado) VALUES
(2, 'Rediseño de logo', 'Identidad visual nueva', 'proyecto', 350000, 'finalizado');

-- Cliente 3: Gimnasio PowerFit (por hora)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, tarifa_hora, estado) VALUES
(3, 'Campaña verano', 'Piezas gráficas para campaña', 'hora', 15000, 'activo');

-- Cliente 4: Estudio Dental Norte (por proyecto)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, precio_proyecto, estado) VALUES
(4, 'Folletería clínica', 'Diseño de folletos informativos', 'proyecto', 220000, 'finalizado');

-- Cliente 5: Veterinaria Patitas (suscripción mensual)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, monto_suscripcion, estado) VALUES
(5, 'Contenido mensual', 'Diseño de contenido para web y RRSS', 'suscripcion', 150000, 'activo');

-- Cliente 6: Editorial Andes (por hora)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, tarifa_hora, estado) VALUES
(6, 'Maquetación libro', 'Diagramación de libro de 120 páginas', 'hora', 18000, 'activo');

-- Cliente 7: Food Truck El Wey (por proyecto, esporádico)
INSERT INTO proyectos (cliente_id, nombre, descripcion, modalidad_cobro, precio_proyecto, estado) VALUES
(7, 'Menú y carta', 'Diseño de carta para food truck', 'proyecto', 120000, 'finalizado');

-- ---- REGISTROS DE HORAS (para proyectos por hora) ----
-- Proyecto 3 (PowerFit, tarifa 15000/h): ~12 horas
INSERT INTO registros_horas (proyecto_id, fecha, hora_inicio, hora_fin, minutos, descripcion) VALUES
(3, '2026-06-02', '09:00', '12:00', 180, 'Bocetos campaña'),
(3, '2026-06-04', '14:00', '17:30', 210, 'Diseño piezas redes'),
(3, '2026-06-09', '10:00', '13:00', 180, 'Ajustes y export'),
(3, '2026-06-11', '15:00', '17:00', 120, 'Revisión final');

-- Proyecto 6 (Editorial Andes, tarifa 18000/h): ~20 horas
INSERT INTO registros_horas (proyecto_id, fecha, hora_inicio, hora_fin, minutos, descripcion) VALUES
(6, '2026-06-01', '09:00', '13:00', 240, 'Maquetación capítulos 1-3'),
(6, '2026-06-03', '09:00', '14:00', 300, 'Maquetación capítulos 4-7'),
(6, '2026-06-05', '10:00', '15:00', 300, 'Maquetación capítulos 8-10'),
(6, '2026-06-08', '09:00', '12:00', 180, 'Correcciones'),
(6, '2026-06-10', '14:00', '17:00', 180, 'Portada e índice');

-- ---- PAGOS ----
-- Suscripciones del mes (Café Aroma y Veterinaria): facturadas
INSERT INTO pagos (proyecto_id, monto, estado, fecha_emision, fecha_pago) VALUES
(1, 180000, 'pagado',    '2026-06-01', '2026-06-05'),   -- Café Aroma pagó
(5, 150000, 'pendiente', '2026-06-01', NULL);            -- Veterinaria aún debe

-- Proyectos por precio fijo
INSERT INTO pagos (proyecto_id, monto, estado, fecha_emision, fecha_pago) VALUES
(2, 350000, 'pagado',    '2026-05-20', '2026-05-28'),   -- Boutique Lila pagó
(4, 220000, 'pendiente', '2026-06-10', NULL),            -- Dental Norte debe (¡el cliente moroso!)
(7, 120000, 'pendiente', '2026-06-12', NULL);            -- Food Truck debe

-- Proyectos por hora (monto = horas * tarifa)
-- PowerFit: 690 min = 11.5 h * 15000 = 172500
INSERT INTO pagos (proyecto_id, monto, estado, fecha_emision, fecha_pago) VALUES
(3, 172500, 'pendiente', '2026-06-12', NULL);
-- Editorial Andes: 1200 min = 20 h * 18000 = 360000
INSERT INTO pagos (proyecto_id, monto, estado, fecha_emision, fecha_pago) VALUES
(6, 360000, 'pagado',    '2026-06-12', '2026-06-15');

-- ============================================================
--  FIN DEL SCRIPT
-- ============================================================
