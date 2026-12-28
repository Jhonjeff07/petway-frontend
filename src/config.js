export const API = (import.meta.env.VITE_API_URL || 'https://petway-backend.onrender.com').replace(/\/$/, '');
export const MAPA_URL = import.meta.env.VITE_MAPA_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const CORREO_SOPORTE = 'jhonatanjcd2000@gmail.com';
export const ENCUESTA = 'https://forms.gle/xC2mArumBTjESiiu6';
export const LLAVE_PAGO = '@JEF848';
export const BOGOTA = [4.6097, -74.0817];
export const PREGUNTAS = ['¿Cuál es el nombre de tu primera mascota?', '¿En qué ciudad naciste?', '¿Cuál es el nombre de tu madre?', '¿Cuál es tu comida favorita?'];
export const CIUDADES = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Cúcuta', 'Pereira', 'Manizales', 'Armenia', 'Ibagué', 'Santa Marta', 'Villavicencio', 'Pasto', 'Montería', 'Neiva', 'Popayán', 'Valledupar', 'Tunja'];
// El valor «encontrado» de la base significa «ya está en casa»; «avistado» es «la encontraron y buscan al dueño».
export const ESTADOS = {
  perdido: { texto: 'Perdida', icono: 'perdida', clase: 'perdida' },
  avistado: { texto: 'Encontrada', icono: 'encontrada', clase: 'encontrada' },
  encontrado: { texto: 'En casa', icono: 'casa', clase: 'casa' },
};
