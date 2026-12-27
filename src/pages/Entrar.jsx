import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { Cabecera, Campo, Error } from '../ui/Piezas';

export default function Entrar() {
  const { usuario, iniciar } = useApp(), navegar = useNavigate(), lugar = useLocation();
  const volver = lugar.state?.volver || '/';
  const [email, setEmail] = useState(lugar.state?.email || ''), [password, setPassword] = useState('');
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  if (usuario) return <Navigate to={volver} replace />;
  const enviar = async (e) => {
    e.preventDefault(); setError(''); setOcupado(true);
    try { iniciar(await api.entrar({ email, password })); } catch (x) {
      if (x.datos?.needsVerification) return navegar('/verificar-email', { state: { email, volver } });
      setError(x.message); setOcupado(false);
    }
  };
  return (
    <>
      <Cabecera titulo="Entrar" />
      <form className="formulario" onSubmit={enviar}>
        <Campo nombre="Correo" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Campo nombre="Contraseña" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button>
        <Link className="boton suave" to="/registro" state={{ volver }}>Crear cuenta</Link>
        <Link className="enlace" to="/recuperar-password">Olvidé mi contraseña</Link>
      </form>
    </>
  );
}
