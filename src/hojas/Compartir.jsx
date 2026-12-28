import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { copiar } from '../lib/util';
import { aPDF, dibujarCartel } from '../lib/cartel';
import { Campo, Error, Opciones } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

const Cartel = ({ m, enlace, mio }) => {
  const lienzo = useRef(), qr = useRef();
  const [tel, setTel] = useState(Boolean(mio && m.telefono)), [listo, setListo] = useState(false), [error, setError] = useState('');
  useEffect(() => {
    let sigue = true; setListo(false);
    const nuevo = document.createElement('canvas');
    dibujarCartel(nuevo, m, qr.current, tel ? m.telefono : '').then(() => {
      if (!sigue || !lienzo.current) return;
      Object.assign(lienzo.current, { width: nuevo.width, height: nuevo.height }); lienzo.current.getContext('2d').drawImage(nuevo, 0, 0); setListo(true);
    }).catch(() => sigue && setError('No pudimos armar el cartel'));
    return () => { sigue = false; };
  }, [m, tel]);
  const bajar = async () => {
    try {
      const url = URL.createObjectURL(await aPDF(lienzo.current));
      Object.assign(document.createElement('a'), { href: url, download: `cartel-${m.nombre.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'petway'}.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { setError('No pudimos crear el PDF'); }
  };
  return (
    <>
      <canvas ref={lienzo} className="cartel-vista" role="img" aria-label={`Cartel de ${m.nombre}`} />
      <div hidden><QRCodeCanvas ref={qr} value={enlace} size={740} level="M" marginSize={0} fgColor="#2A1408" /></div>
      {mio && m.telefono && <label className="interruptor"><input type="checkbox" checked={tel} onChange={(e) => setTel(e.target.checked)} /><span>Poner mi teléfono</span></label>}
      <Error>{error}</Error>
      <button type="button" className="boton" disabled={!listo} onClick={bajar}>{listo ? 'Descargar PDF' : 'Armando el cartel…'}</button>
    </>
  );
};

const Reportar = ({ m, cerrar }) => {
  const { usuario, avisar } = useApp();
  const [motivo, setMotivo] = useState(''), [detalle, setDetalle] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  if (!usuario) return <><p>Para evitar abusos, hay que tener cuenta.</p><Link className="boton" to="/login" state={{ volver: `/mascota/${m._id}` }}>Entrar para reportar</Link></>;
  const enviar = async (e) => {
    e.preventDefault(); if (!motivo) return setError('Elige un motivo');
    setOcupado(true); setError('');
    try { avisar((await api.reportar({ mascota: m._id, motivo, detalle })).msg); cerrar(); } catch (x) { setError(x.message); setOcupado(false); }
  };
  return (
    <form onSubmit={enviar}>
      <Opciones titulo="¿Qué pasa con este aviso?" nombre="motivo" valor={motivo} alCambiar={setMotivo} opciones={[['falso', 'Es falso'], ['venta', 'Vende animales'], ['repetido', 'Está repetido'], ['ofensivo', 'Es ofensivo']]} />
      <Campo as="textarea" nombre="Cuéntanos más (opcional)" rows={2} maxLength={300} value={detalle} onChange={(e) => setDetalle(e.target.value)} />
      <Error>{error}</Error>
      <button className="boton" disabled={ocupado}>Enviar reporte</button>
    </form>
  );
};

export default function Compartir({ m, mio, cerrar }) {
  const { avisar } = useApp();
  const [vista, setVista] = useState('');
  const enlace = `${window.location.origin}/mascota/${m._id}`;
  const enviar = async () => {
    if (navigator.share) return navigator.share({ title: `Petway: ${m.nombre}`, url: enlace }).catch(() => {});
    window.open(`https://wa.me/?text=${encodeURIComponent(`Ayúdame a compartir: ${m.nombre}, ${m.ciudad}. ${enlace}`)}`, '_blank', 'noopener');
  };
  if (vista) return <Hoja key={vista} titulo={vista === 'cartel' ? 'Cartel para imprimir' : 'Reportar aviso'} cerrar={cerrar}>{vista === 'cartel' ? <Cartel m={m} enlace={enlace} mio={mio} /> : <Reportar m={m} cerrar={cerrar} />}</Hoja>;
  return (
    <Hoja titulo="Compartir y más" cerrar={cerrar}>
      <div className="qr"><QRCodeSVG value={enlace} size={150} level="M" bgColor="#FFFFFF" fgColor="#2A1408" title={`Código QR de ${m.nombre}`} /></div>
      <button type="button" className="boton" onClick={enviar}>Enviar enlace</button>
      <button type="button" className="boton suave" onClick={async () => avisar(await copiar(enlace) ? 'Enlace copiado' : enlace)}>Copiar enlace</button>
      {m.estado !== 'encontrado' && <button type="button" className="fila" onClick={() => setVista('cartel')}><Icono n="cartel" />Cartel para imprimir<Icono n="seguir" /></button>}
      {!mio && <button type="button" className="fila" onClick={() => setVista('reportar')}><Icono n="reportar" />Reportar este aviso<Icono n="seguir" /></button>}
    </Hoja>
  );
}
