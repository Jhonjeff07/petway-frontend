import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { hace } from '../lib/util';
import { Cabecera, Cargando, Foto, Vacio } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

const uso = (p) => (p.escaneos ? `${p.escaneos === 1 ? '1 escaneo' : `${p.escaneos} escaneos`}, ${hace(p.ultimoEscaneo)}` : 'Sin escaneos');

export default function Placas() {
  const [lista, setLista] = useState(null), [falla, setFalla] = useState('');
  const traer = useCallback(() => { setFalla(''); api.placas().then(setLista).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  return (
    <>
      <Cabecera titulo="Placas para el collar" hasta="/perfil" />
      {falla ? <Vacio icono="otra" titulo="No pudimos cargar tus placas" texto={falla}><button type="button" className="boton" onClick={traer}>Reintentar</button></Vacio>
        : !lista ? <Cargando />
        : !lista.length ? <Vacio icono="placa" titulo="Que siempre pueda volver" texto="Quien la encuentre escanea la placa y te escribe por WhatsApp, sin crear cuenta."><Link className="boton" to="/placas/nueva">Crear una placa</Link></Vacio>
        : <div className="formulario">
          <div className="filas" data-lista>{lista.map((p) => <Link className="fila parecida" data-fila key={p._id} to={`/placas/${p._id}`}><Foto m={p} t={36} /><span>{p.nombre}<small>{uso(p)}</small></span><Icono n="seguir" /></Link>)}</div>
          <Link className="boton" to="/placas/nueva">Crear otra placa</Link>
        </div>}
    </>
  );
}
