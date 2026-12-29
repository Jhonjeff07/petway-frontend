// Nivel de una contraseña: 0 vacía, 1 débil, 2 aceptable, 3 fuerte. Orienta, no bloquea.
const COMUNES = /contrase|password|clave|qwert|asdf|zxcv|admin|petway|mascota|colombia|bogota|teamo|iloveyou|(?:0?123|1234|2345|3456|4567|5678|6789|9876|8765|7654|6543|5432|4321)|abcd/g;
const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const nivelClave = (clave, propios = []) => {
  if (!clave) return 0;
  if (clave.length < 8) return 1;
  // Lo fácil de adivinar (palabras comunes, series, tu nombre o tu correo, letras repetidas) cuenta como una sola letra.
  let resto = plano(clave);
  for (const p of propios.flatMap((x) => plano(x || '').split(/[^a-z0-9]+/)).filter((x) => x.length > 3 && !/^(gmail|hotmail|outlook|yahoo)$/.test(x))) resto = resto.replaceAll(p, '*');
  resto = resto.replace(COMUNES, '*').replace(/(.)\1{2,}/g, '$1');
  const tipos = [/[a-zñáéíóú]/, /[A-ZÑÁÉÍÓÚ]/, /\d/, /[^\p{L}\d]/u].filter((r) => r.test(clave)).length;
  const puntos = resto.length + tipos * 2, distintas = new Set(resto).size;
  return distintas < 5 || puntos < 11 ? 1 : puntos < 17 ? 2 : 3;
};
