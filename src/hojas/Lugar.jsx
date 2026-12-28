import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { copiar, hace, ubicarme } from '../lib/util';
import { Campo, Cargando, Error, Opciones } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));
const HORAS = [['0', 'Ahora'], ['1', 'Hace 1 hora'], ['3', 'Hace 3 horas'], ['otra', 'Otro momento']];
const local = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const Marcar = ({ m, listo, cancelar, cerrar }) => {
  const { avisar } = useApp();
  const [punto, setPunto] = useState(null), [hora, setHora] = useState('0'), [fecha, setFecha] = useState(() => local(new Date())), [nota, setNota] = useState('');
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const marca = useMemo(() => [{ ...m, ...(punto && { ubicacion: { coordinates: [punto[1], punto[0]] } }) }], [m, punto]);
  const guardar = async (e) => {
    e.preventDefault();
    if (!punto) return setError('Toca el mapa donde la viste');
    setOcupado(true); setError('');
    try {
      const visto = hora === 'otra' ? new Date(fecha) : new Date(Date.now() - Number(hora) * 36e5);
      listo(await api.laVi(m._id, { lat: punto[0], lng: punto[1], visto: visto.toISOString(), nota })); avisar('Gracias. El dueño ya puede verlo');
    } catch (x) { setError(x.message); setOcupado(false); }
  };
  return (
    <Hoja titulo="¿Dónde la viste?" cerrar={cerrar} clase="alta">
      <form onSubmit={guardar}>
        <div className="mapa-hoja"><Suspense fallback={<Cargando />}><Mapa avisos={marca} alTocar={(p) => { setPunto(p); setError(''); }} /></Suspense></div>
        <button type="button" className="boton suave" onClick={async () => { try { setPunto(await ubicarme()); setError(''); } catch (x) { setError(x.message); } }}><Icono n="aqui" />Estoy en el lugar</button>
        <Opciones titulo="¿Cuándo?" nombre="hora" valor={hora} alCambiar={setHora} opciones={HORAS} />
        {hora === 'otra' && <Campo nombre="Fecha y hora" type="datetime-local" required max={local(new Date())} value={fecha} onChange={(e) => setFecha(e.target.value)} />}
        <Campo nombre="Detalle (opcional)" maxLength={200} placeholder="Iba hacia el parque" value={nota} onChange={(e) => setNota(e.target.value)} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" className="boton suave" onClick={cancelar}>Volver al mapa</button>
      </form>
    </Hoja>
  );
};

export default function Lugar({ m, vistas, setVistas, cerrar }) {
  const { avisar, usuario } = useApp();
  const [marcando, setMarcando] = useState(false);
  const [lng, lat] = m.ubicacion.coordinates, mio = usuario?._id === m.usuario?._id;
  const ultima = vistas.at(-1), [dlng, dlat] = ultima ? ultima.coordenadas : [lng, lat];
  const borrar = async (id) => { try { await api.borrarVista(m._id, id); setVistas(vistas.filter((v) => v._id !== id)); avisar('Marca borrada'); } catch (e) { avisar(e.message, true); } };
  const orden = (l) => [...l].sort((a, b) => new Date(a.visto) - new Date(b.visto));

  if (marcando) return <Marcar key="marcar" m={m} cerrar={cerrar} cancelar={() => setMarcando(false)} listo={(v) => { setVistas(orden([...vistas, v])); setMarcando(false); }} />;
  return (
    <Hoja key="ver" titulo={vistas.length ? 'Su recorrido' : `${m.ciudad}, zona del aviso`} cerrar={cerrar} clase="alta">
      <div className="mapa-hoja"><Suspense fallback={<Cargando />}><Mapa avisos={[m]} recorrido={vistas} /></Suspense></div>
      {m.estado === 'perdido' && !mio && (usuario ? <button type="button" className="boton" onClick={() => setMarcando(true)}><Icono n="visto" />La vi aquí</button> : <Link className="boton" to="/login" state={{ volver: `/mascota/${m._id}` }}><Icono n="visto" />Entrar para marcar dónde la viste</Link>)}
      {vistas.length > 0 && <ol className="vistas" data-lista>{vistas.map((v, i) => (
        <li key={v._id} data-fila><span className="paso">{i + 1}</span><p>{v.nota || 'La vieron aquí.'}<small>{v.nombre}, {hace(v.visto)}</small></p>
          {v.puedeBorrar && <button type="button" className="redondo" aria-label="Borrar marca" onClick={() => borrar(v._id)}><Icono n="borrar" t={20} /></button>}</li>
      ))}</ol>}
      {!mio && <p className="tenue">Los puntos son aproximados, para cuidar a la gente.</p>}
      <a className={mio || m.estado !== 'perdido' ? 'boton' : 'boton suave'} href={`https://www.google.com/maps/dir/?api=1&destination=${dlat},${dlng}`} target="_blank" rel="noreferrer">{ultima ? 'Ir a la última vista' : 'Cómo llegar'}</a>
      <button type="button" className="boton suave" onClick={async () => avisar(await copiar(`${dlat},${dlng}`) ? 'Coordenadas copiadas' : `${dlat},${dlng}`)}>Copiar coordenadas</button>
    </Hoja>
  );
}
