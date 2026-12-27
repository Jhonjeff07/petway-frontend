import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { hace, pesos } from '../lib/util';
import { Cabecera, Cargando, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

export default function PagosAdmin() {
  const { avisar } = useApp();
  const [lista, setLista] = useState(null), [falla, setFalla] = useState(''), [uno, setUno] = useState(null);
  const traer = useCallback(() => { setFalla(''); api.pagosPendientes().then(setLista).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  const decidir = async (accion) => { try { await api.revisarPago(uno._id, accion); avisar(accion === 'aprobar' ? 'Premium activado' : 'Pago rechazado'); } catch (e) { avisar(e.message, true); } setUno(null); traer(); };
  return (
    <>
      <Cabecera titulo="Pagos por revisar" hasta="/perfil" />
      {falla ? <Vacio icono="candado" titulo="No disponible" texto={falla} /> : !lista ? <Cargando /> : !lista.length ? <Vacio icono="pago" titulo="Todo al día" texto="No hay pagos por revisar." />
        : <div className="filas" data-lista>{lista.map((p) => <button type="button" className="fila" data-fila key={p._id} onClick={() => setUno(p)}><Icono n="pago" /><span>{p.usuario?.nombre}<small>{p.comprobante}, {hace(p.createdAt)}</small></span><Icono n="seguir" /></button>)}</div>}
      {uno && <Hoja titulo={uno.usuario?.nombre || 'Pago'} cerrar={() => setUno(null)}>
        <p>Busca en tu banco {pesos(uno.monto)} con el comprobante <strong>{uno.comprobante}</strong>. Cuenta: {uno.usuario?.email}.</p>
        <button type="button" className="boton" onClick={() => decidir('aprobar')}>Llegó, activar Premium</button>
        <button type="button" className="boton peligro" onClick={() => decidir('rechazar')}>No llegó</button>
      </Hoja>}
    </>
  );
}
