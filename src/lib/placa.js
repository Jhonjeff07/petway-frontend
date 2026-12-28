// Hoja carta a 300 puntos por pulgada con la placa en tamaño real: frente y reverso para doblar.
import { cabe } from './cartel';
import { SILUETA } from './dibujos';

const W = 2550, H = 3300, MM = 300 / 25.4;
const T = '"Bricolage Grotesque Variable", sans-serif', C = '"Hanken Grotesk Variable", sans-serif';
const TINTA = '#2A1408', ROJO = '#B5224F', MOSTAZA = '#F7A823';
export const TAMANOS = [[25, 'Gato o perro pequeño'], [32, 'Mediano'], [40, 'Grande']];

const logo = (x, cx, cy, t) => {
  x.save(); x.translate(cx - t / 2, cy - t / 2); x.scale(t / 32, t / 32);
  x.fillStyle = ROJO; x.fill(new Path2D(SILUETA));
  x.fillStyle = '#fff'; [[11, 12.4, 1.8, 1.8], [19, 12.4, 1.8, 1.8], [15.4, 19.6, 5, 4.2]].forEach(([a, b, c, d]) => { x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); });
  x.fillStyle = ROJO; x.beginPath(); x.ellipse(15.4, 18, 2.2, 1.6, 0, 0, 7); x.fill(); x.restore();
};

// Una placa: frente a la izquierda, reverso a la derecha y el doblez en el punto donde se tocan.
const pieza = (x, xc, y, mm, p, qr) => {
  const d = mm * MM, r = d / 2;
  [xc - r, xc + r].forEach((c, lado) => {
    x.fillStyle = '#fff'; x.beginPath(); x.arc(c, y, r, 0, 7); x.fill();
    x.strokeStyle = lado ? TINTA : ROJO; x.lineWidth = 0.7 * MM; x.beginPath(); x.arc(c, y, r - 0.7 * MM, 0, 7); x.stroke();
    x.strokeStyle = '#8A7468'; x.lineWidth = 3; x.setLineDash([14, 12]); x.beginPath(); x.arc(c, y, r, 0, 7); x.stroke(); x.setLineDash([]);
  });
  const a = xc - r;
  logo(x, a, y - r * 0.27, r * 0.56); // deja libre arriba el lugar del agujero
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = TINTA;
  cabe(x, p.nombre, d * 0.74, Math.round(r * 0.42), T, 800); x.fillText(p.nombre, a, y + r * 0.38);
  x.fillStyle = ROJO; x.font = `700 ${Math.round(r * 0.2)}px ${C}`; x.fillText('Escanéame', a, y + r * 0.64);
  // El QR llena el círculo sin tocar el borde.
  const q = (d - 3.4 * MM) * Math.SQRT1_2;
  x.imageSmoothingEnabled = false; x.drawImage(qr, xc + r - q / 2, y - q / 2, q, q); x.imageSmoothingEnabled = true;
};

export const dibujarPlaca = async (lienzo, p, qr, mm) => {
  await Promise.all([document.fonts.load(`800 100px ${T}`), document.fonts.load(`700 50px ${C}`), document.fonts.load(`400 50px ${C}`)]).catch(() => {});
  lienzo.width = W; lienzo.height = H;
  const x = lienzo.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.textAlign = 'left'; x.fillStyle = TINTA; cabe(x, `Placa de ${p.nombre}`, W - 400, 130, T, 800); x.fillText(`Placa de ${p.nombre}`, 200, 330);
  x.font = `400 56px ${C}`;
  ['1. Imprime al 100 %, sin ajustar a la página.', '2. Recorta por la línea punteada, sin separar los dos círculos.', '3. Dobla por la mitad, pega y plastifica.', '4. Haz un agujero arriba y escanéala para probarla.'].forEach((t, i) => x.fillText(t, 200, 450 + i * 82));
  // Dos copias, por si una se daña.
  const y1 = 1000 + (mm * MM) / 2, paso = mm * MM + 160;
  pieza(x, W / 2, y1, mm, p, qr); pieza(x, W / 2, y1 + paso, mm, p, qr);
  // Regla para comprobar el tamaño impreso
  const yr = H - 330, xr = W / 2 - 25 * MM;
  x.strokeStyle = TINTA; x.lineWidth = 5; x.beginPath(); x.moveTo(xr, yr); x.lineTo(xr + 50 * MM, yr); [0, 50].forEach((n) => { x.moveTo(xr + n * MM, yr - 26); x.lineTo(xr + n * MM, yr + 26); }); x.stroke();
  x.fillStyle = TINTA; x.textAlign = 'center'; x.font = `400 46px ${C}`; x.fillText('Esta línea debe medir 5 cm. Si no, imprime otra vez al 100 %.', W / 2, yr + 100);
  x.fillStyle = MOSTAZA; x.fillRect(200, 180, 180, 16);
};

// Vista previa: solo la placa, sin la hoja.
export const vistaPlaca = async (lienzo, p, qr) => {
  await Promise.all([document.fonts.load(`800 100px ${T}`), document.fonts.load(`700 50px ${C}`)]).catch(() => {});
  const mm = 32, d = mm * MM; lienzo.width = d * 2 + 20; lienzo.height = d + 20;
  pieza(lienzo.getContext('2d'), d + 10, d / 2 + 10, mm, p, qr);
};
