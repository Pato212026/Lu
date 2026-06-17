import { useState, useEffect, useRef } from 'react';

// ============================================================
//  App.jsx - Aplicacion principal
//  Cada vista pide sus datos al backend a traves de /api/...
// ============================================================

// Formatea numeros como pesos chilenos: 180000 -> $180.000
const clp = (n) => '$' + Math.round(n || 0).toLocaleString('es-CL');

export default function App() {
  const [vista, setVista] = useState('dashboard');

  const menu = [
    { id: 'dashboard', icono: '◧', texto: 'Panel' },
    { id: 'clientes', icono: '◍', texto: 'Clientes' },
    { id: 'proyectos', icono: '◎', texto: 'Proyectos' },
    { id: 'cronometro', icono: '◷', texto: 'Cronómetro' },
    { id: 'pagos', icono: '◰', texto: 'Pagos' },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="marca">Lucí<span>·</span>a</div>
        {menu.map((m) => (
          <button
            key={m.id}
            className={'nav-item' + (vista === m.id ? ' activo' : '')}
            onClick={() => setVista(m.id)}
          >
            <span>{m.icono}</span> {m.texto}
          </button>
        ))}
      </aside>

      <main className="contenido">
        {vista === 'dashboard' && <Dashboard />}
        {vista === 'clientes' && <Clientes />}
        {vista === 'proyectos' && <Proyectos />}
        {vista === 'cronometro' && <Cronometro />}
        {vista === 'pagos' && <Pagos />}
      </main>
    </div>
  );
}

// ============================================================
//  VISTA: DASHBOARD (responde las 3 preguntas del caso)
// ============================================================
function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) return <div className="cargando">Cargando panel…</div>;

  const maxIngreso = Math.max(...data.rankingIngresos.map((c) => c.ingresos), 1);
  const maxHoras = Math.max(...data.rankingHoras.map((c) => c.horas), 1);

  return (
    <>
      <div className="encabezado">
        <h1>Hola, Lucía</h1>
        <p>Este es el estado de tu negocio hoy.</p>
      </div>

      <div className="grid-metricas">
        <div className="metrica">
          <div className="label">Facturado este mes</div>
          <div className="valor">{clp(data.facturadoMes)}</div>
        </div>
        <div className="metrica">
          <div className="label">Pendiente de cobro</div>
          <div className="valor deuda">{clp(data.totalAdeudado)}</div>
        </div>
        <div className="metrica">
          <div className="label">Tarifa efectiva por hora real</div>
          <div className="valor">
            {clp(data.tarifaEfectiva)}<small> /h</small>
          </div>
        </div>
      </div>

      <div className="bloque">
        <h2>Clientes por ingresos generados</h2>
        {data.rankingIngresos.map((c) => (
          <div className="barra-fila" key={c.nombre}>
            <div className="barra-top">
              <span>{c.nombre}</span>
              <span className="monto">{clp(c.ingresos)}</span>
            </div>
            <div className="barra-pista">
              <div className="barra-llena" style={{ width: (c.ingresos / maxIngreso) * 100 + '%' }} />
            </div>
          </div>
        ))}
      </div>

      <div className="bloque">
        <h2>Clientes por horas consumidas</h2>
        {data.rankingHoras.map((c) => (
          <div className="barra-fila" key={c.nombre}>
            <div className="barra-top">
              <span>{c.nombre}</span>
              <span className="monto">{c.horas} h</span>
            </div>
            <div className="barra-pista">
              <div className="barra-llena horas" style={{ width: (c.horas / maxHoras) * 100 + '%' }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ============================================================
//  VISTA: CLIENTES
// ============================================================
function Clientes() {
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    fetch('/api/clientes').then((r) => r.json()).then(setClientes);
  }, []);

  return (
    <>
      <div className="encabezado">
        <h1>Clientes</h1>
        <p>Tus {clientes.length} clientes registrados.</p>
      </div>
      <div className="bloque">
        <table>
          <thead>
            <tr><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Tipo</th></tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.nombre}</strong></td>
                <td>{c.email}</td>
                <td>{c.telefono}</td>
                <td><span className={'tag ' + c.tipo}>{c.tipo}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ============================================================
//  VISTA: PROYECTOS (muestra las 3 modalidades de cobro)
// ============================================================
function Proyectos() {
  const [proyectos, setProyectos] = useState([]);

  useEffect(() => {
    fetch('/api/proyectos').then((r) => r.json()).then(setProyectos);
  }, []);

  const tarifa = (p) => {
    if (p.modalidad_cobro === 'proyecto') return clp(p.precio_proyecto);
    if (p.modalidad_cobro === 'hora') return clp(p.tarifa_hora) + ' /h';
    return clp(p.monto_suscripcion) + ' /mes';
  };

  return (
    <>
      <div className="encabezado">
        <h1>Proyectos</h1>
        <p>Trabajos por proyecto, por hora o suscripción.</p>
      </div>
      <div className="bloque">
        <table>
          <thead>
            <tr><th>Proyecto</th><th>Cliente</th><th>Modalidad</th><th>Tarifa</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {proyectos.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.nombre}</strong></td>
                <td>{p.cliente_nombre}</td>
                <td><span className={'tag ' + p.modalidad_cobro}>{p.modalidad_cobro}</span></td>
                <td>{tarifa(p)}</td>
                <td>{p.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ============================================================
//  VISTA: CRONOMETRO (inicia/detiene, calcula monto en vivo)
// ============================================================
function Cronometro() {
  const [proyectos, setProyectos] = useState([]);
  const [proyectoId, setProyectoId] = useState('');
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [mensaje, setMensaje] = useState('');
  const intervalo = useRef(null);

  useEffect(() => {
    fetch('/api/proyectos').then((r) => r.json()).then((p) => {
      setProyectos(p);
      if (p.length) setProyectoId(String(p[0].id));
    });
  }, []);

  const proyectoActual = proyectos.find((p) => String(p.id) === proyectoId);
  const tarifaHora =
    proyectoActual && proyectoActual.modalidad_cobro === 'hora'
      ? proyectoActual.tarifa_hora
      : 0;
  const montoVivo = (segundos / 3600) * tarifaHora;

  const iniciar = () => {
    setCorriendo(true);
    setMensaje('');
    intervalo.current = setInterval(() => setSegundos((s) => s + 1), 1000);
  };

  const detener = () => {
    setCorriendo(false);
    clearInterval(intervalo.current);
    const minutos = Math.round(segundos / 60);
    const ahora = new Date();
    const horaFin = ahora.toTimeString().slice(0, 5);
    const horaInicio = new Date(ahora - segundos * 1000).toTimeString().slice(0, 5);

    fetch('/api/horas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proyecto_id: Number(proyectoId),
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        minutos,
        descripcion: 'Sesión registrada con cronómetro',
      }),
    }).then(() => {
      setMensaje(`Guardado: ${minutos} min en "${proyectoActual?.nombre}".`);
      setSegundos(0);
    });
  };

  const fmt = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  return (
    <>
      <div className="encabezado">
        <h1>Cronómetro</h1>
        <p>Registra las horas que trabajas para cada cliente.</p>
      </div>
      <div className="bloque">
        <div className="campo">
          <label>Proyecto / cliente</label>
          <select value={proyectoId} onChange={(e) => setProyectoId(e.target.value)} disabled={corriendo}>
            {proyectos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.cliente_nombre} — {p.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="cronometro">
          <div className="crono-tiempo">{fmt(segundos)}</div>
          {tarifaHora > 0 && <div className="crono-monto">{clp(montoVivo)} generados</div>}
          <div className="crono-controles">
            {!corriendo ? (
              <button className="btn" onClick={iniciar}>Iniciar</button>
            ) : (
              <button className="btn" onClick={detener}>Detener y guardar</button>
            )}
          </div>
          {mensaje && <p style={{ marginTop: 18, color: 'var(--verde)' }}>{mensaje}</p>}
        </div>
      </div>
    </>
  );
}

// ============================================================
//  VISTA: PAGOS
// ============================================================
function Pagos() {
  const [pagos, setPagos] = useState([]);

  const cargar = () => fetch('/api/pagos').then((r) => r.json()).then(setPagos);
  useEffect(() => { cargar(); }, []);

  const marcarPagado = (id) => {
    fetch(`/api/pagos/${id}/pagar`, { method: 'PUT' }).then(cargar);
  };

  return (
    <>
      <div className="encabezado">
        <h1>Pagos</h1>
        <p>Lo que te han pagado y lo que aún te deben.</p>
      </div>
      <div className="bloque">
        <table>
          <thead>
            <tr><th>Cliente</th><th>Proyecto</th><th>Monto</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {pagos.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.cliente_nombre}</strong></td>
                <td>{p.proyecto_nombre}</td>
                <td>{clp(p.monto)}</td>
                <td><span className={'tag ' + p.estado}>{p.estado}</span></td>
                <td>
                  {p.estado === 'pendiente' && (
                    <button className="btn mini" onClick={() => marcarPagado(p.id)}>
                      Marcar pagado
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
