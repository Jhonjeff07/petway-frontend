import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { copiar, pesos } from '../lib/util';
import { CORREO_SOPORTE, LLAVE_PAGO } from '../config';
import { Cabecera, Campo, Cargando, Error, Vacio } from '../ui/Piezas';

export default function Pago() {
  const { usuario, avisar, refrescar } = useApp();
  const [pago, setPago] = useState(null), [numero, setNumero] = useState('');
  const [falla, setFalla] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);

  const nuevo = useCallback(() => { setFalla(''); api.iniciarPago().then(setPago).catch((e) => setFalla(e.message)); }, []);
  // Si el último pago fue rechazado, primero se cuenta; si no, se abre uno.
  useEffect(() => { api.miPago().then((p) => (p && ['iniciado', 'en_revision', 'rechazado'].includes(p.estado) ? setPago(p) : nuevo())).catch((e) => setFalla(e.message)); }, [nuevo]);

  const hacer = async (f) => { setError(''); setOcupado(true); try { const p = await f(); setPago(p); if (p.estado === 'aprobado') await refrescar(); } catch (e) { setError(e.message); } finally { setOcupado(false); } };
  const enviar = (e) => { e.preventDefault(); hacer(() => api.comprobante(pago._id, numero)); };
  const revisar = () => hacer(async () => { const p = await api.miPago(); if (p.estado === 'en_revision') avisar('Sigue en revisión'); return p; });

  const prueba = pago?.modo === 'prueba';
  const correo = pago && `mailto:${CORREO_SOPORTE}?subject=${encodeURIComponent(`Comprobante Petway ${pago.referencia}`)}&body=${encodeURIComponent(`Cuenta: ${usuario.email}\nReferencia: ${pago.referencia}\nAdjunto el comprobante.`)}`;

  return (
    <>
      <Cabecera titulo="Pagar Premium" hasta="/premium" />
      {prueba && <p className="cinta">Modo de prueba: no se cobra nada</p>}
      {falla ? <Vacio icono="pago" titulo="No pudimos abrir el pago" texto={falla}><button type="button" className="boton" onClick={nuevo}>Reintentar</button></Vacio>
        : !pago ? <Cargando />
        : pago.estado === 'aprobado' ? <Vacio icono="premium" titulo="Ya eres Premium" texto="Tus próximos avisos pueden salir de primero."><Link className="boton" to="/perfil">Ir a mi perfil</Link></Vacio>
        : pago.estado === 'rechazado' ? <Vacio icono="pago" titulo="No encontramos tu pago" texto={`Revisa el comprobante ${pago.comprobante}.`}><button type="button" className="boton" onClick={() => { setPago(null); nuevo(); }}>Intentar de nuevo</button></Vacio>
        : pago.estado === 'en_revision' ? (
          <Vacio icono="pago" titulo="Estamos revisando tu pago" texto={`Referencia ${pago.referencia}. Tarda máximo 24 horas.`}>
            <Error>{error}</Error>
            {prueba ? <button type="button" className="boton" disabled={ocupado} onClick={() => hacer(() => api.simularPago(pago._id))}>Simular aprobación</button> : <button type="button" className="boton" disabled={ocupado} onClick={revisar}>Ver si ya quedó</button>}
          </Vacio>
        ) : (
          <form className="formulario pago" onSubmit={enviar}>
            <p className="precio">{pesos(pago.monto)}</p>
            <div className="qr">{prueba ? <QRCodeSVG value={`PETWAY PRUEBA ${pago.referencia} SIN VALOR`} size={184} fgColor="#2A1408" title="Código QR de prueba" /> : <img src="/qr-pago.jpg" alt="Código QR para pagar con Bre-B" width="430" height="622" />}</div>
            {!prueba && <div className="dos"><button type="button" className="boton suave" onClick={async () => avisar(await copiar(LLAVE_PAGO) ? 'Llave copiada' : `Llave: ${LLAVE_PAGO}`)}>Copiar llave</button><a className="boton suave" href="/qr-pago.jpg" download="petway-qr.jpg">Guardar QR</a></div>}
            <Campo nombre="Número del comprobante" autoComplete="off" autoCapitalize="characters" required minLength={4} maxLength={40} placeholder={prueba ? 'Ejemplo: M123456' : 'Está en el recibo'} value={numero} onChange={(e) => setNumero(e.target.value)} />
            <Error>{error}</Error>
            <button className="boton" disabled={ocupado}>Ya pagué</button>
            {!prueba && <a className="enlace" href={correo}>Enviar el comprobante por correo</a>}
          </form>
        )}
    </>
  );
}
