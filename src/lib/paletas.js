// Paletas de Petway: colores de la plaza de mercado. Un solo lugar para cambiarlos.
// orden: fondo, carta, tinta, tinta2, borde, prim, sobre, suave, acento
const NOMBRES = ['fondo', 'carta', 'tinta', 'tinta2', 'borde', 'prim', 'sobre', 'suave', 'acento'];
const p = (id, nombre, claro, oscuro) => ({ id, nombre, claro: claro.split(' '), oscuro: oscuro.split(' ') });

export const PALETAS = [
  p('guayaba', 'Guayaba', '#FFF0EA #FFFAF7 #3B1024 #7A4658 #A9707F #B5224F #FFFFFF #FFDCD3 #F7A823', '#24101A #331824 #FFE9E2 #DDAFB6 #A8727F #FF8FA3 #3B0A1C #4E2233 #F7B23B'),
  p('mango', 'Mango', '#FFF4D6 #FFFBEF #3A2306 #714F22 #A07B3F #A03F00 #FFFFFF #FFE3A3 #F59A0B', '#231804 #33240A #FFF0CC #DDBE85 #A08147 #FFB53D #3A2306 #4D360F #FFD166'),
  p('aguacate', 'Aguacate', '#F2F3DC #FBFBF0 #1F2A12 #505C35 #7F8C5C #456412 #FFFFFF #DCE6B5 #C98A3B', '#151B0C #212A14 #F0F4D8 #B9C597 #7F8E5B #B6D65C #1B2608 #35431D #E0A85C'),
  p('mora', 'Mora', '#F8EDF4 #FFF9FC #2C1030 #6E4A72 #9A779D #7B2480 #FFFFFF #EFD3EA #F2894B', '#1C0F20 #2A182F #FBE8F8 #CFADD1 #96729A #E79BE6 #360C39 #45264B #FFA36B'),
  p('cacao', 'Cacao', '#F6EBDF #FFF9F2 #2E1A10 #6B4E3C #997A66 #7A3B1D #FFFFFF #EAD3BD #D9862B', '#1B110B #2A1B13 #F9EADB #CDB09A #937560 #EBA173 #2E1507 #432C1F #E8A04C'),
  p('lulo', 'Lulo', '#FFF0DC #FFFAF2 #12332B #46655A #6B8A80 #0E6B55 #FFFFFF #CFEBD8 #FF7A1A', '#0C1F1A #153029 #E9F7EC #A3C7B7 #6C9385 #6FDCB4 #06281E #1E443A #FF9142'),
];

// El color del estado no cambia con la paleta: siempre significa lo mismo.
const ESTADOS = {
  claro: { perdida: '#A8320C', encontrada: '#735000', casa: '#28663A', 'sobre-acento': '#2A1408', 'sobre-estado': '#FFFFFF' },
  oscuro: { perdida: '#FF9A73', encontrada: '#F2C14E', casa: '#8FD6A0', 'sobre-acento': '#2A1408', 'sobre-estado': '#1E1009' },
};

export const variables = (id, oscuro) => {
  const pal = PALETAS.find((x) => x.id === id) || PALETAS[0];
  const modo = oscuro ? 'oscuro' : 'claro';
  return { ...Object.fromEntries(NOMBRES.map((n, i) => [`--${n}`, pal[modo][i]])), ...Object.fromEntries(Object.entries(ESTADOS[modo]).map(([k, v]) => [`--${k}`, v])) };
};
