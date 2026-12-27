import { Link } from 'react-router-dom';
import { Vacio } from '../ui/Piezas';

export default function NoExiste() {
  return <Vacio icono="perdida" titulo="Esta página se perdió" texto="El enlace está mal o ya no existe."><Link className="boton" to="/">Ver avisos</Link></Vacio>;
}
