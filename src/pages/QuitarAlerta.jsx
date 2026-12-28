import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { Vacio } from '../ui/Piezas';

// Llega desde el correo. Pide un toque para que un lector automático de correos no quite la alerta solo.
export default function QuitarAlerta() {
  const { token } = useParams();
  const [hecho, setHecho] = useState(null), [ocupado, setOcupado] = useState(false);
  const quitar = async () => { setOcupado(true); try { await api.quitarAlerta(token); setHecho({ titulo: 'Alerta quitada', texto: 'Ya no te enviaremos esos correos.' }); } catch (e) { setHecho({ titulo: 'No se pudo quitar', texto: e.message }); } };
  if (hecho) return <Vacio icono="alerta" {...hecho}><Link className="boton" to="/">Ver avisos</Link></Vacio>;
  return <Vacio icono="alerta" titulo="¿Quitar tu alerta?" texto="Dejarás de recibir correos sobre mascotas perdidas en tu zona."><button type="button" className="boton" disabled={ocupado} onClick={quitar}>Sí, quitar</button></Vacio>;
}
