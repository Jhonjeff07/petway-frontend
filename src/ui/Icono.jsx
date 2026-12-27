import { DIBUJOS, SILUETA } from '../lib/dibujos';

export const Icono = ({ n, t = 24, ...x }) => {
  const [d, ...puntos] = DIBUJOS[n];
  return (
    <svg className="icono" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...x}>
      <path d={d} />
      {puntos.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />)}
    </svg>
  );
};

// Logo: un marcador de mapa que es un perro con una oreja de otro color. Figuras llenas para que se lea a 16 px.
export const Logo = ({ t = 36 }) => (
  <svg className="logo" width={t} height={t} viewBox="0 0 32 32" aria-hidden="true">
    <path fill="var(--prim)" d={SILUETA}/>
    <path fill="var(--acento)" d="M27 4.2V14c0 1-.1 1.9-.3 2.8-3.6-1.7-6-5.6-6.8-11.2l3.7-3C25 1.4 27 2.3 27 4.2Z"/>
    <circle cx="11" cy="12.4" r="1.8" fill="var(--sobre)"/>
    <circle cx="19" cy="12.4" r="1.8" fill="var(--sobre)"/>
    <ellipse cx="15.4" cy="19.6" rx="5" ry="4.2" fill="var(--sobre)"/>
    <ellipse cx="15.4" cy="18" rx="2.2" ry="1.6" fill="var(--prim)"/>
  </svg>
);
