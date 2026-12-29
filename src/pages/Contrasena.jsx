import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { PREGUNTAS } from '../config';
import { Cabecera, Campo, Error, Opciones } from '../ui/Piezas';
import { Clave, ClaveNueva } from '../ui/Clave';

export default function Contrasena() {
  const navegar = useNavigate(), { avisar, renovar } = useApp();
  const [que, setQue] = useState('clave');
  const [f, setF] = useState({ currentPassword: '', newPassword: '', otra: '', securityQuestion: '', securityAnswer: '' });
  const [error, setError] = useState(''), [ocupado, setOcupado] = useState(false);
  const pon = (k) => ({ value: f[k], onChange: (e) => setF((a) => ({ ...a, [k]: e.target.value })), required: true });
  const enviar = async (e) => {
    e.preventDefault(); setError('');
    if (que === 'clave' && f.newPassword !== f.otra) return setError('Las contraseñas no son iguales');
    setOcupado(true);
    const { currentPassword, newPassword, securityQuestion, securityAnswer } = f;
    try { const r = await api.cambiarClave(que === 'clave' ? { currentPassword, newPassword } : { currentPassword, securityQuestion, securityAnswer }); renovar(r.token); avisar('Cambios guardados'); navegar('/ajustes', { replace: true }); } catch (x) { setError(x.message); setOcupado(false); }
  };
  return (
    <>
      <Cabecera titulo="Seguridad" hasta="/ajustes" />
      <form className="formulario" onSubmit={enviar}>
        <Opciones titulo="Cambiar" nombre="que" valor={que} alCambiar={setQue} opciones={[['clave', 'Contraseña'], ['pregunta', 'Pregunta secreta']]} />
        <Clave nombre="Contraseña actual" autoComplete="current-password" {...pon('currentPassword')} />
        {que === 'clave' ? <ClaveNueva nombre="Contraseña nueva" valor={f.newPassword} otra={f.otra} alCambiar={(newPassword) => setF((a) => ({ ...a, newPassword }))} alRepetir={(otra) => setF((a) => ({ ...a, otra }))} />
        : <>
          <Campo as="select" nombre="Pregunta nueva" {...pon('securityQuestion')}><option value="">Elige una</option>{PREGUNTAS.map((p) => <option key={p}>{p}</option>)}</Campo>
          <Campo nombre="Tu respuesta" autoComplete="off" maxLength={120} {...pon('securityAnswer')} />
        </>}
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>Guardar</button>
      </form>
    </>
  );
}
