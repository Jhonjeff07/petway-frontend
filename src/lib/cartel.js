// Dibuja el cartel en tamaño carta (200 puntos por pulgada) y lo guarda como PDF, sin librerías.
import { foto } from './util';

const W = 1700, H = 2200, M = 100;
const T = '"Bricolage Grotesque Variable", sans-serif', C = '"Hanken Grotesk Variable", sans-serif';
const TINTA = '#2A1408';

const traerFoto = async (url) => {
  if (!url) return null;
  try { return await createImageBitmap(await (await fetch(foto(url))).blob()); } catch { return null; }
};
// Achica la letra hasta que el texto quepa en el ancho.
export const cabe = (x, texto, ancho, px, fuente, peso) => { do { x.font = `${peso} ${px}px ${fuente}`; px -= 4; } while (px > 30 && x.measureText(texto).width > ancho); };
const renglones = (x, texto, ancho, max) => {
  const r = []; let l = '';
  for (const p of texto.split(/\s+/)) { const n = l ? `${l} ${p}` : p; if (x.measureText(n).width <= ancho) l = n; else { if (l) r.push(l); l = p; } }
  if (l) r.push(l);
  if (r.length > max) { r.length = max; while (x.measureText(`${r[max - 1]}…`).width > ancho) r[max - 1] = r[max - 1].slice(0, -1); r[max - 1] += '…'; }
  return r;
};

export const dibujarCartel = async (lienzo, m, qr, telefono) => {
  await Promise.all([document.fonts.load(`800 200px ${T}`), document.fonts.load(`700 50px ${C}`), document.fonts.load(`400 50px ${C}`)]).catch(() => {});
  const im = await traerFoto(m.fotos?.[0] || m.fotoUrl);
  const x = lienzo.getContext('2d'), busca = m.estado === 'perdido', color = busca ? '#A8320C' : '#735000';
  lienzo.width = W; lienzo.height = H;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = color; x.fillRect(0, 0, W, 370);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const titulo = busca ? 'SE BUSCA' : '¿ES TUYA?';
  cabe(x, titulo, W - 2 * M, 300, T, 800); x.fillText(titulo, W / 2, 285);

  const yf = 430, hf = telefono ? 800 : 920;
  x.save(); x.beginPath(); x.roundRect(M, yf, W - 2 * M, hf, 40); x.clip();
  x.fillStyle = '#F6E3DA'; x.fillRect(M, yf, W - 2 * M, hf);
  if (im) {
    // La foto entera cuando es muy alta; si no, llena el marco.
    const llena = Math.max((W - 2 * M) / im.width, hf / im.height), entera = Math.min((W - 2 * M) / im.width, hf / im.height);
    const e = im.height > im.width * 1.05 ? entera : llena;
    x.drawImage(im, W / 2 - (im.width * e) / 2, yf + hf / 2 - (im.height * e) / 2, im.width * e, im.height * e);
  } else { x.fillStyle = color; x.font = `700 80px ${C}`; x.fillText('Sin foto', W / 2, yf + hf / 2); }
  x.restore();

  const ancho = W - 2 * M - 430; let y = yf + hf + 165;
  x.textAlign = 'left'; x.fillStyle = TINTA;
  cabe(x, m.nombre, ancho, 170, T, 800); x.fillText(m.nombre, M, y);
  const edad = m.edad && (/^\d+$/.test(m.edad) ? `${m.edad} ${m.edad === '1' ? 'año' : 'años'}` : m.edad);
  x.font = `700 56px ${C}`; y += 85;
  for (const l of renglones(x, [m.tipo, m.raza, edad].filter(Boolean).join(', '), ancho, 1)) x.fillText(l, M, y);
  x.font = `400 50px ${C}`;
  const donde = `${busca ? 'Se perdió' : 'Apareció'} en ${m.ciudad}, ${new Date(m.createdAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}.`;
  y += 78; for (const l of renglones(x, donde, ancho, 2)) { x.fillText(l, M, y); y += 64; }
  for (const l of renglones(x, m.descripcion || '', ancho, telefono ? 2 : 4)) { x.fillText(l, M, y); y += 64; }

  const lado = 370, xq = W - M - lado, yq = yf + hf + 50;
  x.imageSmoothingEnabled = false; x.drawImage(qr, xq, yq, lado, lado); x.imageSmoothingEnabled = true;
  x.textAlign = 'center'; x.font = `700 38px ${C}`; x.fillText(busca ? 'Escanea si la viste' : 'Escanea si es tuya', xq + lado / 2, yq + lado + 52);

  if (telefono) {
    x.fillStyle = color; x.textAlign = 'left'; cabe(x, telefono, W - 2 * M, 130, T, 800); x.fillText(telefono, M, 1830);
    // Tiritas para arrancar
    const n = 9, a = W / n, yt = 1890;
    x.strokeStyle = TINTA; x.lineWidth = 3; x.setLineDash([14, 12]);
    x.beginPath(); x.moveTo(0, yt); x.lineTo(W, yt); for (let i = 1; i < n; i++) { x.moveTo(i * a, yt); x.lineTo(i * a, H); } x.stroke(); x.setLineDash([]);
    x.fillStyle = TINTA; x.textAlign = 'center';
    for (let i = 0; i < n; i++) { x.save(); x.translate(i * a + a / 2, (yt + H) / 2); x.rotate(-Math.PI / 2); cabe(x, m.nombre, 280, 48, T, 800); x.fillText(m.nombre, 0, -14); cabe(x, telefono, 280, 42, C, 700); x.fillText(telefono, 0, 42); x.restore(); }
  } else { x.fillStyle = color; x.textAlign = 'center'; x.font = `800 64px ${T}`; x.fillText(window.location.host, W / 2, H - 90); }
};

// Baja el PDF con un nombre sencillo.
export const bajarPDF = async (lienzo, nombre) => {
  const url = URL.createObjectURL(await aPDF(lienzo));
  Object.assign(document.createElement('a'), { href: url, download: `${nombre.normalize('NFD').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'petway'}.pdf` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

export const aPDF = async (lienzo) => {
  const jpg = await new Promise((ok) => lienzo.toBlob(ok, 'image/jpeg', 0.9));
  const dibujo = 'q 612 0 0 792 0 0 cm /I Do Q';
  const objetos = [
    ['<</Type/Catalog/Pages 2 0 R>>'], ['<</Type/Pages/Kids[3 0 R]/Count 1>>'],
    ['<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>'],
    [`<</Type/XObject/Subtype/Image/Width ${lienzo.width}/Height ${lienzo.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.size}>>stream\n`, jpg, '\nendstream'],
    [`<</Length ${dibujo.length}>>stream\n${dibujo}\nendstream`],
  ];
  const partes = ['%PDF-1.4\n'], inicios = []; let n = partes[0].length;
  const pon = (p) => { partes.push(p); n += p.size ?? p.length; };
  objetos.forEach((o, i) => { inicios.push(n); pon(`${i + 1} 0 obj\n`); o.forEach(pon); pon('\nendobj\n'); });
  const xref = n;
  pon(`xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${inicios.map((d) => `${String(d).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size ${objetos.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(partes, { type: 'application/pdf' });
};
