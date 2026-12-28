import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { api } from '../lib/api';
import { bajarPDF } from '../lib/cartel';
import { dibujarPlaca, TAMANOS, vistaPlaca } from '../lib/placa';
import { Cabecera, Cargando, Error, Opciones, Vacio } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

export default function Placa() {
  const { id } = useParams(), navegar = useNavigate();
  const [p, setP] = useState(null), [falla, setFalla] = useState(''), [mm, setMm] = useState(32), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const lienzo = useRef(), qr = useRef();
  const traer = useCallback(() => { setFalla(''); api.placa(id).then(setP).catch((e) => setFalla(e.message)); }, [id]);
  useEffect(() => { traer(); }, [traer]);
  useEffect(() => { if (p) vistaPlaca(lienzo.current, p, qr.current).catch(() => {}); }, [p]);
  const bajar = async () => {
    setOcupado(true); setError('');
    try { const hoja = document.createElement('canvas'); await dibujarPlaca(hoja, p, qr.current, mm); await bajarPDF(hoja, `placa ${p.nombre}`); } catch { setError('No pudimos crear el PDF'); } finally { setOcupado(false); }
  };
  if (falla) return <><Cabecera titulo="Placa" hasta="/placas" /><Vacio icono="placa" titulo="No pudimos abrir la placa" texto={falla}><button type="button" className="boton" onClick={traer}>Reintentar</button></Vacio></>;
  if (!p) return <><Cabecera titulo="Placa" hasta="/placas" /><Cargando /></>;
  return (
    <>
      <Cabecera titulo={`Placa de ${p.nombre}`} hasta="/placas"><button type="button" className="redondo" aria-label="Editar placa" onClick={() => navegar(`/placas/${id}/editar`)}><Icono n="editar" /></button></Cabecera>
      <div className="formulario">
        <canvas ref={lienzo} className="placa-vista" role="img" aria-label={`Frente y reverso de la placa de ${p.nombre}`} />
        <div hidden><QRCodeCanvas ref={qr} value={`${window.location.origin}/p/${p.codigo}`} size={1000} level="M" marginSize={0} fgColor="#2A1408" /></div>
        <Opciones titulo="Tamaño" nombre="mm" valor={mm} alCambiar={setMm} opciones={TAMANOS.map(([n, t]) => [n, `${t}, ${n / 10} cm`.replace('.', ',')])} />
        <Error>{error}</Error>
        <button type="button" className="boton" disabled={ocupado} onClick={bajar}>{ocupado ? 'Armando la placa…' : 'Descargar PDF'}</button>
        <Link className="boton suave" to={`/p/${p.codigo}`}>Ver lo que verán al escanear</Link>
        <p className="tenue centro">Si cambias de número, edítalo aquí. La placa impresa sigue sirviendo.</p>
      </div>
    </>
  );
}
