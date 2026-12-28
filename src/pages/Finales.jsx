import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { hace } from '../lib/util';
import { Cabecera, Cargando, Foto, Vacio } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

export default function Finales() {
  const [d, setD] = useState(null), [falla, setFalla] = useState('');
  const traer = useCallback(() => { setFalla(''); api.finales().then(setD).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  return (
    <>
      <Cabecera titulo="Finales felices" />
      {falla ? <Vacio icono="otra" titulo="No pudimos cargar las historias" texto={falla}><button type="button" className="boton" onClick={traer}>Reintentar</button></Vacio>
        : !d ? <Cargando />
        : !d.total ? <Vacio icono="feliz" titulo="Aquí irán las buenas noticias" texto="Cuando una mascota vuelva a casa, la verás aquí." />
        : <>
          <div className="marcador"><Icono n="feliz" t={44} /><p><strong>{d.total}</strong> {d.total === 1 ? 'volvió a casa' : 'volvieron a casa'}</p><p className="tenue">{d.buscando === 1 ? '1 sigue' : `${d.buscando} siguen`} en búsqueda.</p></div>
          <div className="historias" data-lista>{d.lista.map((m) => (
            <Link className="historia" to={`/mascota/${m._id}`} key={m._id}><Foto m={m} t={48} /><div><h2>{m.nombre}</h2><p className="tenue">{m.ciudad}{m.reunidaEn && `, volvió ${hace(m.reunidaEn)}`}</p>{m.historia && <p>{m.historia}</p>}</div></Link>
          ))}</div>
        </>}
    </>
  );
}
