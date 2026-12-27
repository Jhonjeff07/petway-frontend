import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SILUETA, svgIcono } from '../lib/dibujos';
import { BOGOTA, ESTADOS, MAPA_URL } from '../config';
import { iconoTipo } from '../lib/util';

// Marcador propio: la misma silueta con orejas del logo, con el color del estado.
const pin = (m, elegido) => L.divIcon({
  className: '', iconSize: [46, 52], iconAnchor: [23, 50],
  html: `<span class="pin ${ESTADOS[m.estado]?.clase || 'perdida'}${elegido ? ' elegido' : ''}${m.destacada ? ' destacado' : ''}"><svg viewBox="0 0 32 32" width="46" height="50"><path d="${SILUETA}"/></svg>${svgIcono(iconoTipo(m.tipo), 24)}</span>`,
});
const yo = L.divIcon({ className: '', iconSize: [44, 44], iconAnchor: [22, 22], html: '<span class="aqui"></span>' });

const Vista = ({ puntos, zoom }) => {
  const mapa = useMap(), clave = JSON.stringify(puntos);
  useEffect(() => {
    const p = JSON.parse(clave);
    if (p.length > 1) mapa.fitBounds(p, { padding: [50, 60], maxZoom: 14, animate: false }); else mapa.setView(p[0] || BOGOTA, p[0] ? zoom : 11, { animate: false });
  }, [clave, zoom, mapa]);
  return null;
};
const Toque = ({ alTocar }) => { useMapEvents({ click: (e) => alTocar([e.latlng.lat, e.latlng.lng]) }); return null; };
const Botones = () => {
  const mapa = useMap();
  const f = (d) => (e) => { e.stopPropagation(); mapa.setZoom(mapa.getZoom() + d); };
  return <div className="mapa-zoom" ref={(n) => n && L.DomEvent.disableClickPropagation(n)}><button type="button" aria-label="Acercar" onClick={f(1)}>+</button><button type="button" aria-label="Alejar" onClick={f(-1)}>−</button></div>;
};

export default function Mapa({ avisos = [], elegido, alElegir, ubicacion, alTocar, quieto, zoom = 15 }) {
  const lista = useMemo(() => avisos.filter((m) => m.ubicacion?.coordinates?.length === 2).map((m) => ({ m, p: [m.ubicacion.coordinates[1], m.ubicacion.coordinates[0]] })), [avisos]);
  const fijo = quieto ? { dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, keyboard: false } : {};
  return (
    <MapContainer center={BOGOTA} zoom={11} zoomControl={false} attributionControl {...fijo} ref={(m) => m?.attributionControl.setPrefix(false)}>
      <TileLayer url={MAPA_URL} attribution='© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' />
      <Vista puntos={[...(ubicacion ? [ubicacion] : []), ...lista.map((x) => x.p)]} zoom={zoom} />
      {alTocar && <Toque alTocar={alTocar} />}
      {ubicacion && <Marker position={ubicacion} icon={yo} interactive={false} keyboard={false} />}
      {lista.map(({ m, p }) => (
        <Marker key={m._id} position={p} icon={pin(m, elegido === m._id)} title={m.nombre} alt={m.nombre} interactive={Boolean(alElegir)} keyboard={Boolean(alElegir)} zIndexOffset={m.destacada ? 500 : 0}
          draggable={Boolean(alTocar)} eventHandlers={{ click: () => alElegir?.(m), dragend: (e) => { const x = e.target.getLatLng(); alTocar?.([x.lat, x.lng]); } }} />
      ))}
      {!quieto && <Botones />}
    </MapContainer>
  );
}
