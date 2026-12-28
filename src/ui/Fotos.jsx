import { useRef, useState } from 'react';
import { foto } from '../lib/util';
import { Foto } from './Piezas';
import { Icono } from './Icono';

// Se pasa deslizando con el dedo o con el botón.
export const Fotos = ({ m }) => {
  const caja = useRef(), [n, setN] = useState(0), lista = m.fotos || [];
  if (lista.length < 2) return <Foto m={m} t={120} />;
  const ir = (i) => caja.current.scrollTo({ left: i * caja.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <>
      <div className="carrusel" ref={caja} onScroll={(e) => setN(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
        {lista.map((u, i) => <img key={u} src={foto(u)} alt={`Foto ${i + 1} de ${lista.length} de ${m.nombre}`} />)}
      </div>
      <button type="button" className="siguiente" aria-label="Siguiente foto" onClick={() => ir((n + 1) % lista.length)}>{n + 1}/{lista.length}<Icono n="seguir" t={20} /></button>
    </>
  );
};
