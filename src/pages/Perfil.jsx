import { Link } from 'react-router-dom';
import { useApp } from '../lib/contexto';
import { Icono, Logo } from '../ui/Icono';

const Fila = ({ a, icono, clase = '', children }) => <Link className={`fila ${clase}`} to={a}><Icono n={icono} />{children}<Icono n="seguir" /></Link>;

export default function Perfil() {
  const { usuario } = useApp();
  return (
    <div className="perfil">
      <div className="perfil-yo"><Link className="marca" to="/" aria-label="Petway, ir al inicio"><Logo t={72} /></Link><h1>{usuario ? usuario.nombre : 'Hola, vecino'}</h1><p>{usuario ? usuario.email : 'Entra para publicar y escribir a los dueños.'}</p></div>
      {!usuario && <Link className="boton" to="/login" state={{ volver: '/perfil' }}>Entrar</Link>}
      {!usuario && <Link className="boton suave" to="/registro" state={{ volver: '/perfil' }}>Crear cuenta</Link>}
      <div className="filas">
        {usuario && <Fila clase="solo-angosto" a="/mis-mascotas" icono="aviso">Mis avisos</Fila>}
        {usuario?.admin ? <Fila a="/pagos-por-revisar" icono="pago">Pagos por revisar</Fila> : <Fila clase="solo-angosto" a="/premium" icono="premium">{usuario?.premium ? 'Mi Premium' : 'Premium'}</Fila>}
        {usuario?.admin && <Fila a="/reportes" icono="reportar">Avisos reportados</Fila>}
        {usuario && <Fila a="/alertas" icono="alerta">Alertas cerca de mí</Fila>}
        {usuario && <Fila a="/placas" icono="placa">Placas para el collar</Fila>}
        <Fila a="/ajustes" icono="ajustes">Ajustes</Fila>
      </div>
    </div>
  );
}
