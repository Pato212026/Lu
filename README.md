# Sistema de Gestión Freelance para Lucía

**Caso 04 — "Freelance en Apuros"**
Proyecto: Desarrollo de Soluciones Tecnológicas Asistidas por IA
ECIEM — Sistemas de Información

---

## ¿Qué resuelve?

Lucía es diseñadora gráfica freelance. Antes manejaba su negocio entre Word, notas
del celular y un Excel desactualizado, sin poder saber cuánto le debían ni cuál era
su rentabilidad real. Este sistema centraliza clientes, proyectos, horas trabajadas
y pagos, y entrega un **panel financiero** que responde tres preguntas clave:

1. ¿Cuánto he facturado este mes y cuánto me deben aún?
2. ¿Qué cliente me genera más ingresos y cuál me consume más horas?
3. ¿Cuál es mi tarifa efectiva por hora real?

Incluye además un **cronómetro** para registrar las horas trabajadas por cliente.

---

## Arquitectura

El proyecto sigue una arquitectura de tres capas, como exige el proyecto:

```
/frontend   React (Vite)          → la interfaz que usa Lucía
/backend    Node.js + Express     → la lógica y la API REST
/db         SQLite (SQL relacional) → donde se guardan los datos
```

El frontend pide datos al backend mediante una API REST (rutas `/api/...`),
y el backend lee y escribe en la base de datos SQLite.

### Modelo de datos

```
clientes (1) ──< proyectos (1) ──< registros_horas
                          │
                          └──< pagos
```

Un cliente tiene muchos proyectos; cada proyecto tiene muchos registros de horas
y muchos pagos. Las relaciones usan claves foráneas reales (FOREIGN KEY).

---

## Cómo ejecutarlo

### 1. Base de datos + Backend

```bash
cd backend
npm install
npm run init-db     # crea la base de datos con datos de prueba
npm start           # arranca el servidor en http://localhost:3001
```

### 2. Frontend (en otra terminal)

```bash
cd frontend
npm install
npm run dev         # arranca la interfaz en http://localhost:5173
```

Abre http://localhost:5173 en el navegador.

---

## Stack tecnológico y justificación

- **Frontend: React + Vite.** React es el estándar moderno para interfaces; Vite
  da un entorno de desarrollo rápido y simple.
- **Backend: Node.js + Express.** Mismo lenguaje (JavaScript) que el frontend, lo
  que simplifica el desarrollo. Express es minimalista y suficiente para esta API.
- **Base de datos: SQLite.** Es una base de datos SQL relacional completa, pero
  contenida en un solo archivo, sin necesidad de instalar ni administrar un
  servidor de base de datos aparte. Ideal para un proyecto de este alcance y
  fácilmente migrable a PostgreSQL/MySQL si el negocio creciera.
