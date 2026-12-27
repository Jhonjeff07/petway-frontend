import { Link } from 'react-router-dom';
import { useApp } from '../lib/contexto';
import { PALETAS } from '../lib/paletas';
import { Cabecera, Opciones } from '../ui/Piezas';
import { Icono } from '../ui/Icono';

export default function Ajustes() {
  const { usuario, tema, cambiarTema, cerrar } = useApp();
  return (
    <>
      <Cabecera titulo="Ajustes" hasta="/perfil" />
      <div className="formulario">
        <fieldset className="opciones paletas"><legend>Color</legend><div>{PALETAS.map((p) => (
          <label key={p.id}><input type="radio" name="paleta" value={p.id} checked={tema.paleta === p.id} onChange={() => cambiarTema({ ...tema, paleta: p.id })} />
            <i aria-hidden="true" style={{ background: `linear-gradient(90deg, ${p.claro[5]} 0 50%, ${p.claro[8]} 50% 76%, ${p.claro[7]} 76%)` }} /><span>{p.nombre}</span></label>
        ))}</div></fieldset>
        <Opciones titulo="Luz" nombre="modo" valor={tema.modo} alCambiar={(modo) => cambiarTema({ ...tema, modo })} opciones={[['auto', 'Automática'], ['claro', 'Clara'], ['oscuro', 'Oscura']]} />
        {usuario && <div className="filas">
          <Link className="fila" to="/cambiar-password"><Icono n="candado" />Contraseña y seguridad<Icono n="seguir" /></Link>
          <button type="button" className="fila" onClick={cerrar}><Icono n="salir" />Cerrar sesión</button>
        </div>}
      </div>
    </>
  );
}
