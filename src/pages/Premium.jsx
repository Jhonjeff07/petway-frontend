import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { pesos } from '../lib/util';
import { Cabecera } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

const INCLUYE = ['Tu aviso sale de primero en la lista', 'Tu marcador resalta en el mapa', 'Comentas en otros avisos', 'Te respondemos antes'];

export default function Premium() {
  const { usuario } = useApp();
  const [precio, setPrecio] = useState(5000);
  useEffect(() => { api.pagoConfig().then((c) => setPrecio(c.precio)).catch(() => {}); }, []);
  const activo = usuario?.premium, hasta = usuario?.premiumHasta;
  return (
    <>
      <Cabecera titulo="Premium" hasta="/perfil" />
      <div className="premium">
        <Icono n="premium" t={56} />
        <h2>{activo ? 'Tu Premium está activo' : 'Que más gente lo vea'}</h2>
        {activo ? <p>{hasta ? `Hasta el ${new Date(hasta).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Sin fecha de vencimiento.'}</p> : <p className="precio">{pesos(precio)} <small>al mes</small></p>}
        <ul>{INCLUYE.map((t) => <li key={t}><Icono n="listo" t={22} />{t}</li>)}</ul>
        {(!activo || hasta) && <Link className="boton" to="/premium/pago">{activo ? 'Pagar otro mes' : `Pagar ${pesos(precio)}`}</Link>}
      </div>
    </>
  );
}
