import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { copiar, hace, whatsapp } from '../lib/util';
import { Cabecera, Campo, Cargando, Estado, Foto, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));

const Compartir = ({ m, cerrar }) => {
  const { avisar } = useApp();
  const enlace = `${window.location.origin}/mascota/${m._id}`;
  const enviar = async () => {
    if (navigator.share) return navigator.share({ title: `Petway: ${m.nombre}`, url: enlace }).catch(() => {});
    window.open(`https://wa.me/?text=${encodeURIComponent(`Ayúdame a compartir: ${m.nombre}, ${m.ciudad}. ${enlace}`)}`, '_blank', 'noopener');
  };
  return (
    <Hoja titulo="Compartir aviso" cerrar={cerrar}>
      <div className="qr"><QRCodeSVG value={enlace} size={184} level="M" bgColor="#FFFFFF" fgColor="#2A1408" title={`Código QR de ${m.nombre}`} /></div>
      <p className="centro">Imprímelo en tus carteles.</p>
      <button type="button" className="boton" onClick={enviar}>Enviar enlace</button>
      <button type="button" className="boton suave" onClick={async () => avisar(await copiar(enlace) ? 'Enlace copiado' : enlace)}>Copiar enlace</button>
    </Hoja>
  );
};

const Lugar = ({ m, cerrar }) => {
  const { avisar, usuario } = useApp();
  const [lng, lat] = m.ubicacion.coordinates;
  return (
    <Hoja titulo={`${m.ciudad}, zona del aviso`} cerrar={cerrar} clase="alta">
      <div className="mapa-hoja"><Suspense fallback={<Cargando />}><Mapa avisos={[m]} /></Suspense></div>
      {usuario?._id !== m.usuario?._id && <p>Punto aproximado, para cuidar a quien publica.</p>}
      <a className="boton" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`} target="_blank" rel="noreferrer">Cómo llegar</a>
      <button type="button" className="boton suave" onClick={async () => avisar(await copiar(`${lat},${lng}`) ? 'Coordenadas copiadas' : `${lat},${lng}`)}>Copiar coordenadas</button>
    </Hoja>
  );
};

const Comentarios = ({ m, lista, setLista, cerrar }) => {
  const { usuario, avisar } = useApp();
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e) => {
    e.preventDefault(); setEnviando(true);
    try { const c = await api.comentar(m._id, texto); setLista([c, ...lista]); setTexto(''); } catch (x) { avisar(x.message, true); } finally { setEnviando(false); }
  };
  const borrar = async (id) => { try { await api.borrarComentario(m._id, id); setLista(lista.filter((c) => c._id !== id)); avisar('Comentario borrado'); } catch (x) { avisar(x.message, true); } };
  return (
    <Hoja titulo="Comentarios" cerrar={cerrar}>
      {usuario?.premium ? (
        <form onSubmit={enviar}>
          <Campo as="textarea" nombre="Tu comentario" rows={3} maxLength={500} required value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button className="boton" disabled={enviando || !texto.trim()}>{enviando ? 'Enviando…' : 'Comentar'}</button>
        </form>
      ) : usuario ? <Link className="boton" to="/premium">Comentar con Premium</Link> : <Link className="boton" to="/login" state={{ volver: `/mascota/${m._id}` }}>Entrar para comentar</Link>}
      {lista.length ? <ul className="comentarios" data-lista>{lista.map((c) => (
        <li key={c._id} data-fila><p>{c.texto}</p><small>{c.usuario?.nombre || 'Usuario'}, {hace(c.createdAt)}</small>
          {usuario && c.usuario?._id === usuario._id && <button type="button" className="redondo" aria-label="Borrar comentario" onClick={() => borrar(c._id)}><Icono n="borrar" t={20} /></button>}</li>
      ))}</ul> : <p className="centro">Nadie ha comentado todavía.</p>}
    </Hoja>
  );
};

export default function Aviso() {
  const { id } = useParams(), navegar = useNavigate();
  const { usuario, avisar } = useApp();
  const [m, setM] = useState(null);
  const [falla, setFalla] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [hoja, setHoja] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const uid = usuario?._id;

  const traer = useCallback(() => {
    setFalla(null);
    api.aviso(id).then(setM).catch(setFalla);
    api.comentarios(id).then(setComentarios).catch(() => {});
  }, [id]);
  useEffect(() => { traer(); }, [traer, uid]);

  if (falla) return <><Cabecera titulo="Aviso" /><Vacio icono="otra" titulo={falla.estado === 404 ? 'Este aviso ya no existe' : 'No pudimos abrir el aviso'} texto={falla.estado === 404 ? '' : falla.message}>{falla.estado !== 404 && <button type="button" className="boton" onClick={traer}>Reintentar</button>}</Vacio></>;
  if (!m) return <><Cabecera titulo="Aviso" /><Cargando /></>;

  const mio = uid && uid === m.usuario?._id, enCasa = m.estado === 'encontrado';
  const cambiar = async () => {
    setOcupado(true);
    try { const r = await api.estado(m._id, enCasa ? 'perdido' : 'encontrado'); setM({ ...m, estado: r.estado }); avisar(enCasa ? 'El aviso vuelve a estar activo' : `¡Qué alegría! ${m.nombre} está en casa`); } catch (e) { avisar(e.message, true); } finally { setOcupado(false); }
  };
  const datos = [m.tipo, m.raza, m.edad && (/^\d+$/.test(m.edad) ? `${m.edad} ${m.edad === '1' ? 'año' : 'años'}` : m.edad)].filter(Boolean).join(', ');
  const hayMapa = m.ubicacion?.coordinates?.length === 2;

  return (
    <>
      <Cabecera titulo="Aviso">
        {mio && <button type="button" className="redondo" aria-label="Editar aviso" onClick={() => navegar(`/mascota/${m._id}/editar`)}><Icono n="editar" /></button>}
        <button type="button" className="redondo" aria-label="Compartir aviso" onClick={() => setHoja('compartir')}><Icono n="compartir" /></button>
      </Cabecera>
      <article className="cartel">
        <div className="cartel-foto"><Foto m={m} t={120} /><Estado e={m.estado} /></div>
        <div className="cartel-texto">
          <h2>{m.nombre}</h2>
          <p className="cartel-datos">{datos}</p>
          {m.descripcion && <p>{m.descripcion}</p>}
          <p className="tenue">Publicó {m.usuario?.nombre || 'un usuario'}, {hace(m.createdAt)}</p>
          <div className="acciones">
            {mio ? <button type="button" className="boton" disabled={ocupado} onClick={cambiar}>{enCasa ? 'Volver a buscar' : 'Ya está en casa'}</button>
              : enCasa ? <p className="feliz"><Icono n="casa" />Ya volvió con su familia.</p>
              : m.telefono ? <a className="boton" href={whatsapp(m.telefono, `Hola, vi tu aviso de ${m.nombre} en Petway. ¿Podemos hablar?`)} target="_blank" rel="noreferrer"><Icono n="mensaje" />Escribir por WhatsApp</a>
              : m.tieneTelefono && !usuario ? <Link className="boton" to="/login" state={{ volver: `/mascota/${m._id}` }}><Icono n="mensaje" />Entrar para escribir</Link>
              : <p className="tenue">No dejó teléfono. Escríbele en los comentarios.</p>}
            <button type="button" className="fila" onClick={() => setHoja('comentarios')}><Icono n="mensaje" />Comentarios ({comentarios.length})<Icono n="seguir" /></button>
            {hayMapa && <button type="button" className="fila" onClick={() => setHoja('lugar')}><Icono n="mapa" />{m.ciudad}, ver en el mapa<Icono n="seguir" /></button>}
          </div>
        </div>
      </article>
      {hoja === 'compartir' && <Compartir m={m} cerrar={() => setHoja('')} />}
      {hoja === 'lugar' && <Lugar m={m} cerrar={() => setHoja('')} />}
      {hoja === 'comentarios' && <Comentarios m={m} lista={comentarios} setLista={setComentarios} cerrar={() => setHoja('')} />}
    </>
  );
}
