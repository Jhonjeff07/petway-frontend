import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { Cabecera, Campo, Error } from '../ui/Piezas';

// Correo, pregunta y contraseña nueva en una sola pantalla, paso a paso.
export default function Recuperar() {
  const params = useParams(), navegar = useNavigate(), { avisar } = useApp();
  const [token, setToken] = useState(params.token || ''), [pregunta, setPregunta] = useState('');
  const [email, setEmail] = useState(''), [respuesta, setRespuesta] = useState(''), [clave, setClave] = useState(''), [otra, setOtra] = useState('');
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const paso = token ? 2 : pregunta ? 1 : 0;
  const enviar = async (e) => {
    e.preventDefault(); setError('');
    if (paso === 2 && clave !== otra) return setError('Las contraseñas no son iguales');
    setOcupado(true);
    try {
      if (paso === 0) setPregunta((await api.pregunta(email)).preguntaSecreta);
      else if (paso === 1) setToken((await api.respuesta({ email, respuesta })).token);
      else { await api.restablecer({ token, nuevaPassword: clave }); avisar('Contraseña cambiada. Ya puedes entrar'); navegar('/login', { replace: true, state: { email } }); }
    } catch (x) { setError(x.message); } finally { setOcupado(false); }
  };
  return (
    <>
      <Cabecera titulo={paso === 2 ? 'Contraseña nueva' : 'Recuperar cuenta'} hasta="/login" alVolver={paso === 1 ? () => { setPregunta(''); setError(''); } : undefined} />
      <form className="formulario" onSubmit={enviar}>
        {paso === 0 && <Campo nombre="Correo de tu cuenta" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        {paso === 1 && <Campo nombre={pregunta} autoComplete="off" required value={respuesta} onChange={(e) => setRespuesta(e.target.value)} />}
        {paso === 2 && <>
          <Campo nombre="Contraseña nueva" type="password" autoComplete="new-password" minLength={8} maxLength={72} ayuda="Mínimo 8 caracteres" required value={clave} onChange={(e) => setClave(e.target.value)} />
          <Campo nombre="Repítela" type="password" autoComplete="new-password" minLength={8} required value={otra} onChange={(e) => setOtra(e.target.value)} />
        </>}
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{paso === 2 ? 'Cambiar contraseña' : 'Seguir'}</button>
      </form>
    </>
  );
}
