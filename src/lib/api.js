import { API } from '../config';
import { leer } from './almacen';

let alVencer = () => {};
export const cuandoVenza = (f) => { alVencer = f; };

const pedir = async (metodo, ruta, cuerpo) => {
  const token = leer('token');
  const form = cuerpo instanceof FormData;
  let r;
  try {
    r = await fetch(`${API}/api${ruta}`, {
      method: metodo, credentials: 'include', body: form ? cuerpo : cuerpo && JSON.stringify(cuerpo),
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(cuerpo && !form && { 'Content-Type': 'application/json' }) },
      signal: AbortSignal.timeout(90000), // el servidor gratis de Render puede tardar en despertar
    });
  } catch {
    throw new Error('No hay conexión con Petway. Revisa tu internet e intenta de nuevo');
  }
  const datos = await r.json().catch(() => null);
  if (r.ok) return datos;
  if (r.status === 401 && token === leer('token')) alVencer(); // una respuesta tardía de la sesión anterior no cierra la nueva
  throw Object.assign(new Error(datos?.msg || 'Algo falló. Intenta de nuevo'), { estado: r.status, datos });
};
const get = (r) => pedir('GET', r), post = (r, c) => pedir('POST', r, c);

export const api = {
  registrar: (d) => post('/usuarios', d), entrar: (d) => post('/usuarios/login', d), salir: () => post('/usuarios/logout'), yo: () => get('/usuarios/me'),
  pregunta: (email) => post('/usuarios/obtener-pregunta', { email }), respuesta: (d) => post('/usuarios/verificar-respuesta', d), restablecer: (d) => post('/usuarios/restablecer-password', d),
  cambiarClave: (d) => post('/usuarios/cambiar-password', d), verificar: (d) => post('/usuarios/verify-email', d), reenviar: (email) => post('/usuarios/resend-verification', { email }),
  avisos: () => get('/mascotas'), cerca: (lat, lng, km) => get(`/mascotas/near?lat=${lat}&lng=${lng}&radius=${km * 1000}`), mios: () => get('/mascotas/mias'), aviso: (id) => get(`/mascotas/${id}`),
  publicar: (f) => post('/mascotas', f), editar: (id, f) => pedir('PUT', `/mascotas/${id}`, f), estado: (id, estado, historia) => pedir('PATCH', `/mascotas/${id}/estado`, { estado, historia }), borrar: (id) => pedir('DELETE', `/mascotas/${id}`),
  comentarios: (id) => get(`/mascotas/${id}/comentarios`), comentar: (id, texto) => post(`/mascotas/${id}/comentarios`, { texto }), borrarComentario: (id, c) => pedir('DELETE', `/mascotas/${id}/comentarios/${c}`),
  visitas: () => get('/visitas'), visitar: () => post('/visitas'),
  finales: () => get('/mascotas/finales'), coincidencias: (id) => get(`/mascotas/${id}/coincidencias`),
  avistamientos: (id) => get(`/mascotas/${id}/avistamientos`), laVi: (id, d) => post(`/mascotas/${id}/avistamientos`, d), borrarVista: (id, a) => pedir('DELETE', `/mascotas/${id}/avistamientos/${a}`),
  alerta: () => get('/alertas'), guardarAlerta: (d) => pedir('PUT', '/alertas', d), borrarAlerta: () => pedir('DELETE', '/alertas'), quitarAlerta: (token) => post('/alertas/quitar', { token }),
  placas: () => get('/placas'), placa: (id) => get(`/placas/${id}`), crearPlaca: (f) => post('/placas', f), editarPlaca: (id, f) => pedir('PUT', `/placas/${id}`, f), borrarPlaca: (id) => pedir('DELETE', `/placas/${id}`),
  placaPublica: (c) => get(`/placas/publica/${c}`), contactoPlaca: (c) => post(`/placas/publica/${c}/contacto`), telefonoPublico: (id, publico) => pedir('PATCH', `/mascotas/${id}/telefono-publico`, { publico }),
  reportar: (d) => post('/reportes', d), reportes: () => get('/reportes'), decidirReporte: (id, accion) => pedir('PATCH', `/reportes/${id}`, { accion }),
  pagoConfig: () => get('/pagos/config'), miPago: () => get('/pagos/mio'), iniciarPago: () => post('/pagos'), comprobante: (id, comprobante) => post(`/pagos/${id}/comprobante`, { comprobante }), simularPago: (id) => post(`/pagos/${id}/simular`),
  pagosPendientes: () => get('/pagos/pendientes'), revisarPago: (id, accion) => pedir('PATCH', `/pagos/${id}`, { accion }),
};
