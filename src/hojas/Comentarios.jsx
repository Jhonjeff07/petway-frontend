import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { hace } from '../lib/util';
import { Campo } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

export default function Comentarios({ m, lista, setLista, cerrar }) {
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
}
