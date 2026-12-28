import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { useAncho } from '../lib/ancho';
import { plano, ubicarme, iconoTipo } from '../lib/util';
import { Cargando, Estado, Foto, Opciones, Tarjeta, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono, Logo } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));
const RAPIDOS = [['', 'Todas'], ['perdido', 'Perdidas'], ['avistado', 'Encontradas'], ['encontrado', 'En casa']];
const ANIMALES = [['', 'Todos'], ['perro', 'Perros'], ['gato', 'Gatos'], ['otra', 'Otros']];
const DISTANCIAS = [[0, 'Todo el país'], [1, '1 km'], [5, '5 km'], [10, '10 km'], [20, '20 km']];
const SIN = { estado: '', tipo: '', km: 0 };

const Filtros = ({ inicial, aplicar, cerrar }) => {
  const [f, setF] = useState(inicial);
  const cambia = (k) => (v) => setF({ ...f, [k]: v });
  return (
    <Hoja titulo="Filtros" cerrar={cerrar}>
      <Opciones titulo="Estado" nombre="estado" valor={f.estado} alCambiar={cambia('estado')} opciones={RAPIDOS} />
      <Opciones titulo="Animal" nombre="tipo" valor={f.tipo} alCambiar={cambia('tipo')} opciones={ANIMALES} />
      <Opciones titulo="Distancia" nombre="km" valor={f.km} alCambiar={cambia('km')} opciones={DISTANCIAS} />
      <button type="button" className="boton" onClick={() => aplicar(f)}>Ver avisos</button>
      <button type="button" className="boton suave" onClick={() => aplicar(SIN)}>Quitar filtros</button>
    </Hoja>
  );
};

export default function Inicio() {
  const { avisar } = useApp();
  const [avisos, setAvisos] = useState(null);
  const [falla, setFalla] = useState('');
  const [texto, setTexto] = useState('');
  const [filtros, setFiltros] = useState(SIN);
  const [yo, setYo] = useState(null);
  const amplio = useAncho(1000);
  const [verMapa, setMapa] = useState(false);
  const mapa = verMapa && !amplio; // en pantalla amplia se ven juntos la lista y el mapa
  const [abierta, setAbierta] = useState(false);
  const [elegido, setElegido] = useState(null);

  const traer = useCallback((punto, km) => {
    setFalla(''); setAvisos(null);
    return (km ? api.cerca(...punto, km) : api.avisos()).then(setAvisos).catch((e) => setFalla(e.message));
  }, []);
  useEffect(() => { traer(); }, [traer]);

  const aplicar = async (f) => {
    setAbierta(false); setElegido(null);
    if (f.km === filtros.km) return setFiltros(f);
    if (!f.km) { setYo(null); setFiltros(f); return traer(); }
    try { const p = yo || await ubicarme(); setYo(p); setFiltros(f); await traer(p, f.km); } catch (e) { setFiltros({ ...f, km: filtros.km }); avisar(e.message, true); }
  };

  // Todo menos el estado: sirve para contar cuántas hay en cada botón rápido.
  const base = useMemo(() => {
    const q = plano(texto).split(/\s+/).filter(Boolean);
    return (avisos || []).filter((m) => (!filtros.tipo || iconoTipo(m.tipo) === filtros.tipo)
      && q.every((p) => plano(`${m.nombre} ${m.tipo} ${m.raza || ''} ${m.ciudad} ${m.descripcion || ''}`).includes(p)));
  }, [avisos, texto, filtros.tipo]);
  const lista = useMemo(() => base.filter((m) => !filtros.estado || m.estado === filtros.estado), [base, filtros.estado]);
  const enCasa = (avisos || []).filter((m) => m.estado === 'encontrado').length;
  const puestos = [filtros.estado, filtros.tipo, filtros.km].filter(Boolean).length;

  return (
    <div className={mapa ? 'inicio en-mapa' : 'inicio'}>
      <div className="portada">
        {!mapa && <div className="titular"><Link className="marca" to="/" aria-label="Petway, ir al inicio" onClick={() => { setTexto(''); aplicar(SIN); window.scrollTo(0, 0); }}><Logo t={44} /></Link><h1>Ayúdalos a volver a casa</h1></div>}
        <div className="buscador">
          <label className="caja-buscar"><Icono n="buscar" t={22} /><input type="search" aria-label="Buscar mascotas" placeholder="Raza o ciudad" value={texto} onChange={(e) => { setTexto(e.target.value); setElegido(null); }} /></label>
          <button type="button" className={puestos ? 'redondo con-texto puesto' : 'redondo con-texto'} aria-label={puestos ? `Filtros, ${puestos} puestos` : 'Filtros'} onClick={() => setAbierta(true)}><Icono n="filtros" /><span>Filtros</span></button>
          <button type="button" className="redondo con-texto lleno" aria-label={mapa ? 'Ver lista' : 'Ver mapa'} onClick={() => { setMapa(!mapa); setElegido(null); }}><Icono n={mapa ? 'lista' : 'mapa'} /><span>{mapa ? 'Ver lista' : 'Ver mapa'}</span></button>
          <label className="elegir"><span>Animal</span><select value={filtros.tipo} onChange={(e) => aplicar({ ...filtros, tipo: e.target.value })}>{ANIMALES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          <label className="elegir"><span>Distancia</span><select value={filtros.km} onChange={(e) => aplicar({ ...filtros, km: Number(e.target.value) })}>{DISTANCIAS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        </div>
        <fieldset className="opciones rapidos"><legend className="oculto">Estado</legend><div>{RAPIDOS.map(([v, t]) => (
          <label key={v}><input type="radio" name="rapido" checked={filtros.estado === v} onChange={() => aplicar({ ...filtros, estado: v })} /><span>{t} <b>{avisos ? base.filter((m) => !v || m.estado === v).length : ''}</b></span></label>
        ))}</div></fieldset>
      </div>

      {!mapa && enCasa > 0 && <Link className="fila finales" to="/finales-felices"><Icono n="feliz" />{enCasa === 1 ? '1 ya volvió a casa' : `${enCasa} ya volvieron a casa`}<Icono n="seguir" /></Link>}

      {falla ? <Vacio icono="otra" titulo="No pudimos cargar los avisos" texto={falla}><button type="button" className="boton" onClick={() => traer(yo, filtros.km)}>Reintentar</button></Vacio>
        : !avisos ? <Cargando />
        : <div className={amplio ? 'doble' : 'contenido'}>
          {!mapa && (lista.length ? <div className="rejilla" data-lista>{lista.map((m) => <Tarjeta key={m._id} m={m} />)}</div>
            : <Vacio icono="buscar" titulo="Sin resultados" texto={avisos.length ? 'Prueba con otra palabra o menos filtros.' : 'Todavía no hay avisos aquí.'} />)}
          {(mapa || amplio) && (
            <div className="mapa-grande">
              <Suspense fallback={<Cargando />}><Mapa avisos={lista} ubicacion={yo} elegido={elegido?._id} alElegir={setElegido} /></Suspense>
              {!lista.length && <p className="mapa-aviso">Sin avisos con esa búsqueda</p>}
              {elegido && <Link className="ficha" data-carta to={`/mascota/${elegido._id}`}><Foto m={elegido} t={40} /><span><strong>{elegido.nombre}</strong><Estado e={elegido.estado} /></span><Icono n="seguir" /></Link>}
            </div>
          )}
        </div>}

      {abierta && <Filtros inicial={filtros} aplicar={aplicar} cerrar={() => setAbierta(false)} />}
    </div>
  );
}
