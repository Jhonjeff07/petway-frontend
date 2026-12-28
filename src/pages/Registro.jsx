import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { PREGUNTAS } from '../config';
import { Cabecera, Campo, Error } from '../ui/Piezas';

export default function Registro() {
  const navegar = useNavigate(), lugar = useLocation();
  const [f, setF] = useState({ nombre: lugar.state?.nombre || '', email: lugar.state?.email || '', password: '', preguntaSecreta: '', respuestaSecreta: '' });
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const pon = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true });
  const enviar = async (e) => {
    e.preventDefault(); setError(''); setOcupado(true);
    try { const r = await api.registrar(f); navegar('/verificar-email', { replace: true, state: { email: f.email, enviado: r.enviado, volver: lugar.state?.volver } }); } catch (x) { setError(x.message); setOcupado(false); }
  };
  return (
    <>
      <Cabecera titulo="Crear cuenta" hasta="/login" />
      <form className="formulario" onSubmit={enviar}>
        <Campo nombre="Nombre" autoComplete="name" maxLength={50} {...pon('nombre')} />
        <Campo nombre="Correo" type="email" autoComplete="email" ayuda="Gmail, Hotmail, Outlook o Yahoo" {...pon('email')} />
        <Campo nombre="Contraseña" type="password" autoComplete="new-password" minLength={8} maxLength={72} ayuda="Mínimo 8 caracteres" {...pon('password')} />
        <Campo as="select" nombre="Pregunta para recuperarla" {...pon('preguntaSecreta')}><option value="">Elige una</option>{PREGUNTAS.map((p) => <option key={p}>{p}</option>)}</Campo>
        <Campo nombre="Tu respuesta" autoComplete="off" maxLength={120} {...pon('respuestaSecreta')} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Creando…' : 'Crear cuenta'}</button>
      </form>
    </>
  );
}
