import { useId, useState } from 'react';
import { nivelClave } from '../lib/clave';

const NIVELES = ['', 'Débil', 'Aceptable', 'Fuerte'];

// Campo de contraseña con botón para verla.
export const Clave = ({ nombre = 'Contraseña', ver, alVer, children, ...x }) => {
  const id = useId(), [propio, setPropio] = useState(false), visto = ver ?? propio;
  return (
    <div className="campo">
      <label htmlFor={id}>{nombre}</label>
      <div className={alVer === null ? undefined : 'con-ver'}>
        <input id={id} type={visto ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} required aria-describedby={children ? `${id}a` : undefined} {...x} />
        {alVer !== null && <button type="button" aria-label={`${visto ? 'Ocultar' : 'Ver'} ${nombre.toLowerCase()}`} onClick={() => (alVer ? alVer(!visto) : setPropio(!visto))}>{visto ? 'Ocultar' : 'Ver'}</button>}
      </div>
      {children && <div id={`${id}a`}>{children}</div>}
    </div>
  );
};

// Contraseña nueva: se escribe dos veces, se puede ver y dice qué tan fuerte es.
export const ClaveNueva = ({ nombre = 'Contraseña', valor, otra, alCambiar, alRepetir, propios }) => {
  const [ver, setVer] = useState(false), nivel = nivelClave(valor, propios), iguales = valor === otra;
  return <>
    <Clave nombre={nombre} autoComplete="new-password" minLength={8} maxLength={72} ver={ver} alVer={setVer} value={valor} onChange={(e) => alCambiar(e.target.value)}>
      {nivel > 0 && <span className={`nivel n${nivel}`} aria-hidden="true"><i /><i /><i /></span>}
      <small role="status">{!valor ? 'Mínimo 8 caracteres' : valor.length < 8 ? `Débil. Faltan ${8 - valor.length} para llegar a 8` : <><b>{NIVELES[nivel]}</b>{nivel === 1 ? '. Es fácil de adivinar: une tres palabras que no tengan relación' : nivel === 2 ? '. Más larga es más segura' : ''}</>}</small>
    </Clave>
    <Clave nombre="Repítela" autoComplete="new-password" maxLength={72} ver={ver} alVer={null} value={otra} onChange={(e) => alRepetir(e.target.value)}>
      <small role="status">{otra && (iguales ? <b className="si">Son iguales</b> : valor.startsWith(otra) ? 'Sigue escribiendo…' : <b className="no">No son iguales</b>)}</small>
    </Clave>
  </>;
};
