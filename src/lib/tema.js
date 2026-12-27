import { variables } from './paletas';
import { leer, guardar } from './almacen';

const media = matchMedia('(prefers-color-scheme: dark)');
export const temaGuardado = () => ({ paleta: leer('paleta') || 'guayaba', modo: leer('modo') || 'auto' });

export const aplicarTema = ({ paleta, modo }) => {
  const oscuro = modo === 'oscuro' || (modo === 'auto' && media.matches), r = document.documentElement;
  Object.entries(variables(paleta, oscuro)).forEach(([k, v]) => r.style.setProperty(k, v));
  r.dataset.modo = oscuro ? 'oscuro' : 'claro';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', variables(paleta, oscuro)['--fondo']);
};
export const guardarTema = (t) => { guardar('paleta', t.paleta); guardar('modo', t.modo); aplicarTema(t); };
media.addEventListener('change', () => aplicarTema(temaGuardado()));
