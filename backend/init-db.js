// ============================================================
//  init-db.js
//  Crea la base de datos SQLite ejecutando el script schema.sql
//  Ejecutar con: npm run init-db
// ============================================================

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ruta a la base de datos (se crea dentro de /backend)
const dbPath = path.join(__dirname, 'lucia.db');

// Ruta al script SQL (esta en la carpeta /db del proyecto)
const sqlPath = path.join(__dirname, '..', 'db', 'schema.sql');

// Borrar base anterior si existe (para empezar limpio)
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('Base de datos anterior eliminada.');
}

// Leer y ejecutar el script SQL
const schema = fs.readFileSync(sqlPath, 'utf-8');
const db = new Database(dbPath);
db.exec(schema);

console.log('Base de datos creada correctamente en:', dbPath);
console.log('Tablas y datos de prueba cargados.');

db.close();
