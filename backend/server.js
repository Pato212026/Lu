// ============================================================
//  server.js
//  Backend (Node.js + Express) del sistema de gestion de Lucia
//  Conecta con la base de datos SQLite y expone una API REST.
// ============================================================

import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());            // Permite que el frontend se conecte
app.use(express.json());    // Permite leer JSON en las peticiones

// Conexion a la base de datos
const db = new Database(path.join(__dirname, 'lucia.db'));
db.pragma('foreign_keys = ON');

// ============================================================
//  RUTAS: CLIENTES
// ============================================================

// Listar todos los clientes
app.get('/api/clientes', (req, res) => {
  const clientes = db.prepare('SELECT * FROM clientes ORDER BY nombre').all();
  res.json(clientes);
});

// Crear un cliente nuevo
app.post('/api/clientes', (req, res) => {
  const { nombre, email, telefono, tipo } = req.body;
  const stmt = db.prepare(
    'INSERT INTO clientes (nombre, email, telefono, tipo) VALUES (?, ?, ?, ?)'
  );
  const info = stmt.run(nombre, email, telefono, tipo || 'esporadico');
  res.json({ id: info.lastInsertRowid, nombre, email, telefono, tipo });
});

// Detalle de un cliente con sus proyectos (la "trazabilidad")
app.get('/api/clientes/:id', (req, res) => {
  const cliente = db.prepare('SELECT * FROM clientes WHERE id = ?').get(req.params.id);
  if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
  const proyectos = db.prepare('SELECT * FROM proyectos WHERE cliente_id = ?').all(req.params.id);
  res.json({ ...cliente, proyectos });
});

// ============================================================
//  RUTAS: PROYECTOS
// ============================================================

// Listar todos los proyectos (con el nombre del cliente)
app.get('/api/proyectos', (req, res) => {
  const proyectos = db.prepare(`
    SELECT pr.*, c.nombre AS cliente_nombre
    FROM proyectos pr
    JOIN clientes c ON c.id = pr.cliente_id
    ORDER BY pr.fecha_inicio DESC
  `).all();
  res.json(proyectos);
});

// Crear un proyecto nuevo
app.post('/api/proyectos', (req, res) => {
  const { cliente_id, nombre, descripcion, modalidad_cobro,
          precio_proyecto, tarifa_hora, monto_suscripcion } = req.body;
  const stmt = db.prepare(`
    INSERT INTO proyectos
      (cliente_id, nombre, descripcion, modalidad_cobro, precio_proyecto, tarifa_hora, monto_suscripcion)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    cliente_id, nombre, descripcion, modalidad_cobro,
    precio_proyecto || 0, tarifa_hora || 0, monto_suscripcion || 0
  );
  res.json({ id: info.lastInsertRowid, ...req.body });
});

// ============================================================
//  RUTAS: REGISTROS DE HORAS (cronometro)
// ============================================================

// Listar registros de horas
app.get('/api/horas', (req, res) => {
  const horas = db.prepare(`
    SELECT rh.*, pr.nombre AS proyecto_nombre, c.nombre AS cliente_nombre
    FROM registros_horas rh
    JOIN proyectos pr ON pr.id = rh.proyecto_id
    JOIN clientes c ON c.id = pr.cliente_id
    ORDER BY rh.fecha DESC
  `).all();
  res.json(horas);
});

// Guardar una sesion de cronometro
app.post('/api/horas', (req, res) => {
  const { proyecto_id, fecha, hora_inicio, hora_fin, minutos, descripcion } = req.body;
  const stmt = db.prepare(`
    INSERT INTO registros_horas (proyecto_id, fecha, hora_inicio, hora_fin, minutos, descripcion)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    proyecto_id,
    fecha || new Date().toISOString().slice(0, 10),
    hora_inicio, hora_fin, minutos, descripcion
  );
  res.json({ id: info.lastInsertRowid, ...req.body });
});

// ============================================================
//  RUTAS: PAGOS
// ============================================================

// Listar pagos
app.get('/api/pagos', (req, res) => {
  const pagos = db.prepare(`
    SELECT p.*, pr.nombre AS proyecto_nombre, c.nombre AS cliente_nombre
    FROM pagos p
    JOIN proyectos pr ON pr.id = p.proyecto_id
    JOIN clientes c ON c.id = pr.cliente_id
    ORDER BY p.fecha_emision DESC
  `).all();
  res.json(pagos);
});

// Marcar un pago como pagado
app.put('/api/pagos/:id/pagar', (req, res) => {
  const stmt = db.prepare(`
    UPDATE pagos SET estado = 'pagado', fecha_pago = date('now') WHERE id = ?
  `);
  stmt.run(req.params.id);
  res.json({ ok: true });
});

// ============================================================
//  RUTA: DASHBOARD  (responde las 3 preguntas del Caso 04)
// ============================================================

app.get('/api/dashboard', (req, res) => {
  const mesActual = new Date().toISOString().slice(0, 7); // 'YYYY-MM'

  // --- Pregunta 1: facturado este mes y cuanto le deben ---
  const facturadoMes = db.prepare(`
    SELECT COALESCE(SUM(monto), 0) AS total
    FROM pagos WHERE strftime('%Y-%m', fecha_emision) = ?
  `).get(mesActual).total;

  const totalAdeudado = db.prepare(`
    SELECT COALESCE(SUM(monto), 0) AS total FROM pagos WHERE estado = 'pendiente'
  `).get().total;

  // --- Pregunta 2: ranking de clientes (ingresos y horas) ---
  const rankingIngresos = db.prepare(`
    SELECT c.nombre, COALESCE(SUM(p.monto), 0) AS ingresos
    FROM clientes c
    JOIN proyectos pr ON pr.cliente_id = c.id
    JOIN pagos p ON p.proyecto_id = pr.id
    GROUP BY c.id ORDER BY ingresos DESC
  `).all();

  const rankingHoras = db.prepare(`
    SELECT c.nombre, ROUND(COALESCE(SUM(rh.minutos), 0) / 60.0, 1) AS horas
    FROM clientes c
    JOIN proyectos pr ON pr.cliente_id = c.id
    JOIN registros_horas rh ON rh.proyecto_id = pr.id
    GROUP BY c.id ORDER BY horas DESC
  `).all();

  // --- Pregunta 3: tarifa efectiva por hora real ---
  const ingresosTotales = db.prepare('SELECT COALESCE(SUM(monto),0) AS t FROM pagos').get().t;
  const horasTotales = db.prepare('SELECT COALESCE(SUM(minutos),0)/60.0 AS h FROM registros_horas').get().h;
  const tarifaEfectiva = horasTotales > 0 ? Math.round(ingresosTotales / horasTotales) : 0;

  res.json({
    facturadoMes,
    totalAdeudado,
    rankingIngresos,
    rankingHoras,
    tarifaEfectiva,
    ingresosTotales,
    horasTotales: Math.round(horasTotales * 10) / 10
  });
});

// ============================================================
//  INICIAR SERVIDOR
// ============================================================

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend de Lucia corriendo en http://localhost:${PORT}`);
});
