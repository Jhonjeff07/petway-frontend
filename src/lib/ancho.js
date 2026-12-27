import { useSyncExternalStore } from 'react';

// Avisa si la ventana mide al menos ese ancho, y se actualiza al cambiar de tamaño.
export const useAncho = (px) => {
  const q = `(min-width: ${px}px)`;
  return useSyncExternalStore((f) => { const m = matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => matchMedia(q).matches);
};
