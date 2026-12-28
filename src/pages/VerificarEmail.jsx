import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { Cabecera, Campo, Error } from '../ui/Piezas';

export default function VerificarEmail() {
  const lugar = useLocation(), navegar = useNavigate(), { avisar } = useApp();
  const [email, setEmail] = useState(lugar.state?.email || ''), [code, setCode] = useState('');
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const hacer = async (f) => { setError(''); setOcupado(true); try { await f(); } catch (x) { setError(x.message); } finally { setOcupado(false); } };
  const enviar = (e) => { e.preventDefault(); hacer(async () => { await api.verificar({ email, code }); avisar('Correo confirmado. Ya puedes entrar'); navegar('/login', { replace: true, state: { email, volver: lugar.state?.volver } }); }); };
  const reenviar = () => (email ? hacer(async () => avisar((await api.reenviar(email)).msg)) : setError('Escribe tu correo'));
  return (
    <>
      <Cabecera titulo="Confirma tu correo" hasta="/login" />
      <form className="formulario" onSubmit={enviar}>
        {lugar.state?.enviado === false ? <Error>Tu cuenta quedó creada, pero el correo no salió. En un minuto toca «Enviar otro código».</Error> : lugar.state?.email ? <p>Enviamos un código a <strong>{email}</strong>. Mira también en spam.</p> : <Campo nombre="Correo" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        <Campo nombre="Código de 6 números" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>Confirmar</button>
        <button type="button" className="boton suave" disabled={ocupado} onClick={reenviar}>Enviar otro código</button>
      </form>
    </>
  );
}
