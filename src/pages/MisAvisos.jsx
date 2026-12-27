import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Cabecera, Cargando, Tarjeta, Vacio } from '../ui/Piezas';

export default function MisAvisos() {
  const [lista, setLista] = useState(null);
  const [falla, setFalla] = useState('');
  const traer = useCallback(() => { setFalla(''); api.mios().then(setLista).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  return (
    <>
      <Cabecera titulo="Mis avisos" hasta="/perfil" />
      {falla ? <Vacio icono="otra" titulo="No pudimos cargar tus avisos" texto={falla}><button type="button" className="boton" onClick={traer}>Reintentar</button></Vacio>
        : !lista ? <Cargando />
        : lista.length ? <div className="rejilla" data-lista>{lista.map((m) => <Tarjeta key={m._id} m={m} />)}</div>
        : <Vacio icono="aviso" titulo="Aún no tienes avisos"><Link className="boton" to="/publicar">Publicar aviso</Link></Vacio>}
    </>
  );
}
