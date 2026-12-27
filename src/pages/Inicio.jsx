import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { plano, ubicarme, iconoTipo } from '../lib/util';
import { Cargando, Estado, Foto, Opciones, Tarjeta, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono, Logo } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));
const SIN = { estado: '', tipo: '', km: 0 };

const Filtros = ({ inicial, aplicar, cerrar }) => {
  const [f, setF] = useState(inicial);
  const cambia = (k) => (v) => setF({ ...f, [k]: v });
  return (
    <Hoja titulo="Filtros" cerrar={cerrar}>
      <Opciones titulo="Estado" nombre="estado" valor={f.estado} alCambiar={cambia('estado')} opciones={[['', 'Todas'], ['perdido', 'Perdidas'], ['avistado', 'Encontradas'], ['encontrado', 'En casa']]} />
      <Opciones titulo="Animal" nombre="tipo" valor={f.tipo} alCambiar={cambia('tipo')} opciones={[['', 'Todos'], ['perro', 'Perros'], ['gato', 'Gatos'], ['otra', 'Otros']]} />
      <Opciones titulo="Distancia" nombre="km" valor={f.km} alCambiar={cambia('km')} opciones={[[0, 'Todo el país'], [1, '1 km'], [5, '5 km'], [10, '10 km'], [20, '20 km']]} />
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
  const [mapa, setMapa] = useState(false);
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

  const lista = useMemo(() => {
    const q = plano(texto).split(/\s+/).filter(Boolean);
    return (avisos || []).filter((m) => (!filtros.estado || m.estado === filtros.estado) && (!filtros.tipo || iconoTipo(m.tipo) === filtros.tipo)
      && q.every((p) => plano(`${m.nombre} ${m.tipo} ${m.raza || ''} ${m.ciudad} ${m.descripcion || ''}`).includes(p)));
  }, [avisos, texto, filtros]);
  const puestos = [filtros.estado, filtros.tipo, filtros.km].filter(Boolean).length;

  return (
    <div className={mapa ? 'inicio en-mapa' : 'inicio'}>
      <div className="portada">
        {!mapa && <h1><Logo t={44} />Ayúdalos a volver a casa</h1>}
        <div className="buscador">
          <label className="caja-buscar"><Icono n="buscar" t={22} /><input type="search" aria-label="Buscar mascotas" placeholder="Raza o ciudad" value={texto} onChange={(e) => { setTexto(e.target.value); setElegido(null); }} /></label>
          <button type="button" className={puestos ? 'redondo puesto' : 'redondo'} aria-label={puestos ? `Filtros, ${puestos} puestos` : 'Filtros'} onClick={() => setAbierta(true)}><Icono n="filtros" /></button>
          <button type="button" className="redondo lleno" aria-label={mapa ? 'Ver lista' : 'Ver mapa'} onClick={() => { setMapa(!mapa); setElegido(null); }}><Icono n={mapa ? 'lista' : 'mapa'} /></button>
        </div>
      </div>

      {falla ? <Vacio icono="otra" titulo="No pudimos cargar los avisos" texto={falla}><button type="button" className="boton" onClick={() => traer(yo, filtros.km)}>Reintentar</button></Vacio>
        : !avisos ? <Cargando />
        : mapa ? (
          <div className="mapa-grande">
            <Suspense fallback={<Cargando />}><Mapa avisos={lista} ubicacion={yo} elegido={elegido?._id} alElegir={setElegido} /></Suspense>
            {!lista.length && <p className="mapa-aviso">Sin avisos con esa búsqueda</p>}
            {elegido && <Link className="ficha" data-carta to={`/mascota/${elegido._id}`}><Foto m={elegido} t={40} /><span><strong>{elegido.nombre}</strong><Estado e={elegido.estado} /></span><Icono n="seguir" /></Link>}
          </div>
        ) : lista.length ? <div className="rejilla" data-lista>{lista.map((m) => <Tarjeta key={m._id} m={m} />)}</div>
        : <Vacio icono="buscar" titulo="Sin resultados" texto={avisos.length ? 'Prueba con otra palabra o menos filtros.' : 'Todavía no hay avisos aquí.'} />}

      {abierta && <Filtros inicial={filtros} aplicar={aplicar} cerrar={() => setAbierta(false)} />}
    </div>
  );
}
