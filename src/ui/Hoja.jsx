import { useEffect, useId, useRef } from 'react';
import { Icono } from './Icono';

// Hoja inferior sobre <dialog>: el navegador maneja el foco, la tecla Escape y el fondo.
// Se cierra con el botón, tocando afuera o arrastrando la cabecera hacia abajo.
export const Hoja = ({ titulo, cerrar, children, clase = '' }) => {
  const ref = useRef(), y0 = useRef(null), id = useId();
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);

  const mover = (e) => { if (y0.current != null) ref.current.style.transform = `translateY(${Math.max(0, e.clientY - y0.current)}px)`; };
  const soltar = (e) => {
    if (y0.current == null) return;
    const baja = e.clientY - y0.current; y0.current = null;
    if (e.type !== 'pointercancel' && baja > 90) return cerrar();
    ref.current.style.transform = '';
  };
  const tomar = (e) => { if (e.target.closest('button')) return; y0.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); };

  return (
    <dialog ref={ref} className={`hoja ${clase}`} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); cerrar(); }} onClick={(e) => e.target === ref.current && cerrar()}>
      <div className="hoja-dentro">
        <header onPointerDown={tomar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
          <h2 id={id}>{titulo}</h2>
          <button type="button" className="redondo" aria-label="Cerrar" onClick={cerrar}><Icono n="cerrar" /></button>
        </header>
        <div className="hoja-cuerpo">{children}</div>
      </div>
    </dialog>
  );
};
