import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { hace } from '../lib/util';
import { Cabecera, Cargando, Foto, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

const MOTIVOS = { falso: 'Es falso', venta: 'Vende animales', repetido: 'Está repetido', ofensivo: 'Es ofensivo' };

export default function ReportesAdmin() {
  const { avisar } = useApp();
  const [lista, setLista] = useState(null), [falla, setFalla] = useState(''), [uno, setUno] = useState(null);
  const traer = useCallback(() => { setFalla(''); api.reportes().then(setLista).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  const decidir = async (accion) => { try { await api.decidirReporte(uno.mascota._id, accion); avisar(accion === 'ocultar' ? 'Aviso oculto' : 'El aviso sigue público'); } catch (e) { avisar(e.message, true); } setUno(null); traer(); };
  const veces = (n) => (n === 1 ? '1 reporte' : `${n} reportes`);
  return (
    <>
      <Cabecera titulo="Avisos reportados" hasta="/perfil" />
      {falla ? <Vacio icono="candado" titulo="No disponible" texto={falla} /> : !lista ? <Cargando /> : !lista.length ? <Vacio icono="reportar" titulo="Todo al día" texto="No hay avisos reportados." />
        : <div className="filas" data-lista>{lista.map((g) => <button type="button" className="fila parecida" data-fila key={g.mascota._id} onClick={() => setUno(g)}><Foto m={g.mascota} t={36} /><span>{g.mascota.nombre}<small>{veces(g.reportes.length)}, {MOTIVOS[g.reportes[0].motivo].toLowerCase()}</small></span><Icono n="seguir" /></button>)}</div>}
      {uno && <Hoja titulo={uno.mascota.nombre} cerrar={() => setUno(null)}>
        <ul className="comentarios" data-lista>{uno.reportes.map((r) => <li key={r.createdAt}><p><strong>{MOTIVOS[r.motivo]}.</strong> {r.detalle}</p><small>{hace(r.createdAt)}</small></li>)}</ul>
        <Link className="boton suave" to={`/mascota/${uno.mascota._id}`}>Ver el aviso</Link>
        <button type="button" className="boton" onClick={() => decidir('mostrar')}>Está bien, dejarlo</button>
        <button type="button" className="boton peligro" onClick={() => decidir('ocultar')}>Ocultar aviso</button>
      </Hoja>}
    </>
  );
}
