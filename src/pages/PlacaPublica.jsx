import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { ubicarme, whatsapp } from '../lib/util';
import { Cargando, Error, Foto, Vacio } from '../ui/Piezas';
import { Icono, Logo } from '../ui/Icono';

// Lo que se abre al escanear la placa. No pide cuenta.
export default function PlacaPublica() {
  const { codigo } = useParams();
  const [p, setP] = useState(null), [falla, setFalla] = useState(null), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false), [donde, setDonde] = useState(null), [incluir, setIncluir] = useState(false);
  const traer = useCallback(() => { setFalla(null); api.placaPublica(codigo).then(setP).catch(setFalla); }, [codigo]);
  useEffect(() => { traer(); }, [traer]);
  if (falla) return <Vacio icono="placa" titulo={falla.estado === 404 ? 'Esta placa ya no está activa' : 'No pudimos abrir la placa'} texto={falla.estado === 404 ? 'Si encontraste una mascota, publícala y te ayudamos a buscar a su familia.' : falla.message}>{falla.estado === 404 ? <Link className="boton" to="/publicar">Publicar que la encontré</Link> : <button type="button" className="boton" onClick={traer}>Reintentar</button>}</Vacio>;
  if (!p) return <Cargando />;

  // El teléfono se pide solo al tocar. Se abre en la misma pestaña porque el navegador bloquearía una nueva.
  const ir = (armar) => async () => { setOcupado(true); setError(''); try { window.location.assign(armar((await api.contactoPlaca(codigo)).telefono)); } catch (e) { setError(e.message); } finally { setOcupado(false); } };
  const mensaje = `Hola, encontré a ${p.nombre}.${donde ? ` Estamos aquí: https://maps.google.com/?q=${donde[0].toFixed(5)},${donde[1].toFixed(5)}` : ''}`;
  const marcar = async (e) => {
    const quiere = e.target.checked; setIncluir(quiere); setDonde(null); setError('');
    if (quiere) try { setDonde(await ubicarme()); } catch (x) { setIncluir(false); setError(x.message); }
  };
  return (
    <div className="rescate">
      <Link className="marca" to="/" aria-label="Petway, ir al inicio"><Logo t={36} /></Link>
      <div className="rescate-foto"><Foto m={p} t={110} /></div>
      <h1>Soy {p.nombre}</h1>
      <p>¿Me encontraste? Avísale a {p.familia}.</p>
      {p.nota && <p className="cinta">{p.nota}</p>}
      <label className="interruptor"><input type="checkbox" checked={incluir} onChange={marcar} /><Icono n="aqui" /><span>Incluir dónde estoy</span>{donde && <Icono n="listo" />}</label>
      <Error>{error}</Error>
      <button type="button" className="boton" disabled={ocupado || (incluir && !donde)} onClick={ir((t) => whatsapp(t, mensaje))}><Icono n="mensaje" />{incluir && !donde ? 'Buscando dónde estás…' : 'Escribir a mi familia'}</button>
      <button type="button" className="boton suave" disabled={ocupado} onClick={ir((t) => `tel:${t}`)}><Icono n="telefono" />Llamar</button>
      {p.mia && <p className="tenue">Así la ve quien escanea. Tus visitas no cuentan como escaneos.</p>}
    </div>
  );
}
