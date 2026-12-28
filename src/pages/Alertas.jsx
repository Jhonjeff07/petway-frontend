import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { ubicarme } from '../lib/util';
import { Cabecera, Cargando, Error, Opciones, Vacio } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));

export default function Alertas() {
  const { usuario, avisar } = useApp();
  const [activa, setActiva] = useState(null), [punto, setPunto] = useState(null), [km, setKm] = useState(5);
  const [listo, setListo] = useState(false), [falla, setFalla] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const traer = useCallback(() => { setFalla(''); api.alerta().then((a) => { setActiva(Boolean(a)); if (a) { setPunto([a.lat, a.lng]); setKm(a.km); } setListo(true); }).catch((e) => setFalla(e.message)); }, []);
  useEffect(() => { traer(); }, [traer]);
  const marca = useMemo(() => (punto ? [{ _id: 'zona', nombre: 'Tu zona', tipo: '', estado: 'encontrado', ubicacion: { coordinates: [punto[1], punto[0]] } }] : []), [punto]);
  const hacer = async (f) => { setOcupado(true); setError(''); try { await f(); } catch (e) { setError(e.message); } finally { setOcupado(false); } };
  const guardar = () => (punto ? hacer(async () => { await api.guardarAlerta({ lat: punto[0], lng: punto[1], km }); setActiva(true); avisar('Alerta activada'); }) : setError('Toca el mapa para marcar tu zona'));
  const quitar = () => hacer(async () => { await api.borrarAlerta(); setActiva(false); setPunto(null); avisar('Alerta quitada'); });
  return (
    <>
      <Cabecera titulo="Alertas cerca de mí" hasta="/perfil" />
      {falla ? <Vacio icono="otra" titulo="No pudimos cargar tu alerta" texto={falla}><button type="button" className="boton" onClick={traer}>Reintentar</button></Vacio> : !listo ? <Cargando /> : (
        <div className="formulario">
          <p>Te escribimos a <strong>{usuario.email}</strong> cuando se pierda una mascota en tu zona. Máximo 5 correos al día.</p>
          <div className="mapa-elegir"><Suspense fallback={<Cargando />}><Mapa avisos={marca} radio={km} alTocar={(p) => { setPunto(p); setError(''); }} /></Suspense></div>
          <button type="button" className="boton suave" onClick={async () => { try { setPunto(await ubicarme()); setError(''); } catch (e) { setError(e.message); } }}><Icono n="aqui" />Usar mi ubicación</button>
          <Opciones titulo="Distancia" nombre="km" valor={km} alCambiar={setKm} opciones={[[1, '1 km'], [5, '5 km'], [10, '10 km'], [20, '20 km']]} />
          <Error>{error}</Error>
          <button type="button" className="boton" disabled={ocupado} onClick={guardar}>{activa ? 'Guardar cambios' : 'Activar alerta'}</button>
          {activa && <button type="button" className="boton peligro" disabled={ocupado} onClick={quitar}>Quitar alerta</button>}
        </div>
      )}
    </>
  );
}
