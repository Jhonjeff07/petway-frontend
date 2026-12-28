import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { hace, whatsapp } from '../lib/util';
import { Cabecera, Campo, Cargando, Error, Estado, Foto, Vacio } from '../ui/Piezas';
import { Fotos } from '../ui/Fotos';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';
import Compartir from '../hojas/Compartir';
import Lugar from '../hojas/Lugar';
import Comentarios from '../hojas/Comentarios';

const EnCasa = ({ m, listo, cerrar }) => {
  const [historia, setHistoria] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const guardar = async (e) => { e.preventDefault(); setOcupado(true); try { listo(await api.estado(m._id, 'encontrado', historia)); } catch (x) { setError(x.message); setOcupado(false); } };
  return (
    <Hoja titulo="¡Qué alegría!" cerrar={cerrar}>
      <form onSubmit={guardar}>
        <Campo as="textarea" nombre="¿Cómo volvió? (opcional)" rows={3} maxLength={300} ayuda="Se muestra en Finales felices." value={historia} onChange={(e) => setHistoria(e.target.value)} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Confirmar que está en casa'}</button>
      </form>
    </Hoja>
  );
};

const Coincidencias = ({ m, lista, cerrar }) => (
  <Hoja titulo="Posibles coincidencias" cerrar={cerrar}>
    <p>{m.estado === 'perdido' ? `Mascotas encontradas que podrían ser ${m.nombre}.` : 'Familias que buscan una mascota parecida.'} Mira bien las fotos.</p>
    <div className="filas" data-lista>{lista.map((x) => (
      <Link className="fila parecida" key={x._id} to={`/mascota/${x._id}`} onClick={cerrar}><Foto m={x} t={36} /><span>{x.nombre}<small>{x.razones.join(' · ')}</small></span><Icono n="seguir" /></Link>
    ))}</div>
  </Hoja>
);

export default function Aviso() {
  const { id } = useParams(), navegar = useNavigate();
  const { usuario, avisar } = useApp();
  const [m, setM] = useState(null);
  const [falla, setFalla] = useState(null);
  const [comentarios, setComentarios] = useState([]), [vistas, setVistas] = useState([]), [parecidas, setParecidas] = useState([]);
  const [hoja, setHoja] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const uid = usuario?._id;

  const traer = useCallback(() => {
    setFalla(null); setM(null); setParecidas([]); setVistas([]); setComentarios([]);
    api.aviso(id).then(setM).catch(setFalla);
    // Lo demás es complemento: si falla, el aviso se ve igual.
    api.comentarios(id).then(setComentarios).catch(() => {});
    api.avistamientos(id).then(setVistas).catch(() => {});
    api.coincidencias(id).then(setParecidas).catch(() => {});
  }, [id]);
  useEffect(() => { traer(); }, [traer, uid]);

  if (falla) return <><Cabecera titulo="Aviso" /><Vacio icono="otra" titulo={falla.estado === 404 ? 'Este aviso ya no existe' : 'No pudimos abrir el aviso'} texto={falla.estado === 404 ? '' : falla.message}>{falla.estado !== 404 && <button type="button" className="boton" onClick={traer}>Reintentar</button>}</Vacio></>;
  if (!m) return <><Cabecera titulo="Aviso" /><Cargando /></>;

  const mio = Boolean(uid && uid === m.usuario?._id), enCasa = m.estado === 'encontrado', busca = m.estado === 'perdido';
  const buscarOtraVez = async () => { setOcupado(true); try { const r = await api.estado(m._id, 'perdido'); setM({ ...m, estado: r.estado, historia: undefined }); avisar('El aviso vuelve a estar activo'); } catch (e) { avisar(e.message, true); } finally { setOcupado(false); } };
  const mostrar = async () => { setOcupado(true); try { await api.decidirReporte(m._id, 'mostrar'); setM({ ...m, oculta: false }); avisar('El aviso vuelve a ser público'); } catch (e) { avisar(e.message, true); } finally { setOcupado(false); } };
  const datos = [m.tipo, m.raza, m.edad && (/^\d+$/.test(m.edad) ? `${m.edad} ${m.edad === '1' ? 'año' : 'años'}` : m.edad)].filter(Boolean).join(', ');
  const hayMapa = m.ubicacion?.coordinates?.length === 2;
  const textoMapa = vistas.length ? `La vieron ${vistas.length} ${vistas.length === 1 ? 'vez' : 'veces'}, ver recorrido` : busca && !mio ? '¿La viste? Márcalo en el mapa' : `${m.ciudad}, ver en el mapa`;
  const cerrar = () => setHoja('');

  return (
    <>
      <Cabecera titulo="Aviso">
        {mio && <button type="button" className="redondo" aria-label="Editar aviso" onClick={() => navegar(`/mascota/${m._id}/editar`)}><Icono n="editar" /></button>}
        <button type="button" className="redondo" aria-label="Compartir y más" onClick={() => setHoja('compartir')}><Icono n="compartir" /></button>
      </Cabecera>
      {m.oculta && <p className="cinta">{usuario?.admin ? 'Aviso oculto por reportes' : 'Tu aviso está oculto porque lo reportaron. Solo tú lo ves.'}</p>}
      <article className="cartel">
        <div className="cartel-foto"><Fotos key={m._id} m={m} /><Estado e={m.estado} /></div>
        <div className="cartel-texto">
          <h2>{m.nombre}</h2>
          <p className="cartel-datos">{datos}</p>
          {m.descripcion && <p>{m.descripcion}</p>}
          {enCasa && m.historia && <blockquote>{m.historia}</blockquote>}
          <p className="tenue">Publicó {m.usuario?.nombre || 'un usuario'}, {hace(m.createdAt)}</p>
          <div className="acciones">
            {m.oculta && usuario?.admin ? <button type="button" className="boton" disabled={ocupado} onClick={mostrar}>Volver a mostrar</button>
              : mio ? <button type="button" className="boton" disabled={ocupado} onClick={enCasa ? buscarOtraVez : () => setHoja('casa')}>{enCasa ? 'Volver a buscar' : 'Ya está en casa'}</button>
              : enCasa ? <p className="feliz"><Icono n="casa" />Ya volvió con su familia.</p>
              : m.telefono ? <a className="boton" href={whatsapp(m.telefono, `Hola, vi tu aviso de ${m.nombre} en Petway. ¿Podemos hablar?`)} target="_blank" rel="noreferrer"><Icono n="mensaje" />Escribir por WhatsApp</a>
              : m.tieneTelefono && !usuario ? <Link className="boton" to="/login" state={{ volver: `/mascota/${m._id}` }}><Icono n="mensaje" />Entrar para escribir</Link>
              : <p className="tenue">No dejó teléfono. Escríbele en los comentarios.</p>}
            {parecidas.length > 0 && <button type="button" className="fila resalta" onClick={() => setHoja('parecidas')}><Icono n="coincide" />{parecidas.length === 1 ? '1 posible coincidencia' : `${parecidas.length} posibles coincidencias`}<Icono n="seguir" /></button>}
            {hayMapa && <button type="button" className="fila" onClick={() => setHoja('lugar')}><Icono n={busca ? 'visto' : 'mapa'} />{textoMapa}<Icono n="seguir" /></button>}
            <button type="button" className="fila" onClick={() => setHoja('comentarios')}><Icono n="mensaje" />Comentarios ({comentarios.length})<Icono n="seguir" /></button>
          </div>
        </div>
      </article>
      {hoja === 'compartir' && <Compartir m={m} mio={mio} cerrar={cerrar} alCambiar={(x) => setM((y) => ({ ...y, ...x }))} />}
      {hoja === 'lugar' && <Lugar m={m} vistas={vistas} setVistas={setVistas} cerrar={cerrar} />}
      {hoja === 'comentarios' && <Comentarios m={m} lista={comentarios} setLista={setComentarios} cerrar={cerrar} />}
      {hoja === 'parecidas' && <Coincidencias m={m} lista={parecidas} cerrar={cerrar} />}
      {hoja === 'casa' && <EnCasa m={m} cerrar={cerrar} listo={(r) => { setM({ ...m, estado: r.estado, historia: r.historia }); cerrar(); avisar(`${m.nombre} está en casa`); }} />}
    </>
  );
}
