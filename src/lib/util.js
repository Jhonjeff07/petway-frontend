import { API } from '../config';

export const foto = (url) => (!url ? null : url.startsWith('http') ? url.replace('http://localhost:4000', API) : API + url);
export const iconoTipo = (tipo = '') => (/perr/i.test(tipo) ? 'perro' : /gat/i.test(tipo) ? 'gato' : 'otra');

export const hace = (fecha) => {
  const min = Math.max(0, (Date.now() - new Date(fecha)) / 60000);
  if (min < 5) return 'hace un momento';
  if (min < 60) return `hace ${Math.floor(min)} min`;
  if (min < 1440) return `hace ${Math.floor(min / 60)} h`;
  const d = Math.floor(min / 1440);
  return d === 1 ? 'ayer' : d < 30 ? `hace ${d} días` : new Date(fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const pesos = (n) => `$${Number(n).toLocaleString('es-CO')}`;
export const plano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// WhatsApp exige el indicativo del país. Un celular colombiano de 10 dígitos recibe el 57.
export const whatsapp = (tel, texto) => {
  const n = String(tel).replace(/\D/g, '');
  return `https://wa.me/${/^3\d{9}$/.test(n) ? `57${n}` : n}?text=${encodeURIComponent(texto)}`;
};

// Achica la foto antes de subirla: evita el límite de 5 MB y borra la ubicación GPS que guarda la cámara.
export const achicar = async (archivo, max = 1600) => {
  const im = await createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(() => null);
  if (!im) throw new Error('No pudimos abrir esa foto. Prueba con JPG o PNG');
  const e = Math.min(1, max / Math.max(im.width, im.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(im.width * e), height: Math.round(im.height * e) });
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob((b) => ok(new File([b], 'foto.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.85));
};

export const ubicarme = () => new Promise((ok, mal) => {
  if (!navigator.geolocation) return mal(new Error('Tu navegador no permite usar la ubicación'));
  navigator.geolocation.getCurrentPosition((p) => ok([p.coords.latitude, p.coords.longitude]), () => mal(new Error('No pudimos ver tu ubicación. Activa el permiso en el navegador')), { enableHighAccuracy: true, timeout: 12000 });
});

export const copiar = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
