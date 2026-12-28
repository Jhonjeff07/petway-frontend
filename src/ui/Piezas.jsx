import { useEffect, useId, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Icono, Logo } from './Icono';
import { useApp } from '../lib/contexto';
import { ESTADOS } from '../config';
import { foto, hace, iconoTipo } from '../lib/util';

export const Barra = () => {
  const { usuario } = useApp();
  return <nav className="barra" aria-label="Principal">
    <Link className="barra-marca marca" to="/" aria-label="Petway, ir al inicio"><Logo t={32} />Petway</Link>
    <NavLink to="/" end><Icono n="buscar" />Buscar</NavLink>
    <NavLink to="/publicar"><Icono n="aviso" />Publicar</NavLink>
    {usuario && <NavLink className="solo-amplio" to="/mis-mascotas"><Icono n="lista" />Mis avisos</NavLink>}
    <NavLink className="solo-amplio" to="/premium"><Icono n="premium" />Premium</NavLink>
    <NavLink className="solo-amplio" to="/conoce"><Icono n="otra" />Acerca de</NavLink>
    <NavLink to="/perfil"><Icono n="perfil" />Perfil</NavLink>
  </nav>;
};

export const Cabecera = ({ titulo, hasta = '/', alVolver, sinLogo, children }) => {
  const navegar = useNavigate(), lugar = useLocation();
  const volver = () => (alVolver ? alVolver() : lugar.key === 'default' ? navegar(hasta) : navegar(-1));
  return (
    <header className="cabecera">
      <button type="button" className="redondo" aria-label="Volver" onClick={volver}><Icono n="atras" /></button>
      <h1>{titulo}</h1>
      {children}
      {!sinLogo && <Link className="marca" to="/" aria-label="Petway, ir al inicio"><Logo t={34} /></Link>}
    </header>
  );
};

export const Cargando = () => {
  const [lento, setLento] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLento(true), 5000); return () => clearTimeout(t); }, []);
  return <div className="vacio" role="status"><span className="latido"><Logo t={56} /></span><p>{lento ? 'Despertando el servidor. Puede tardar un minuto…' : 'Cargando…'}</p></div>;
};

export const Vacio = ({ icono, titulo, texto, children }) => (
  <div className="vacio"><Icono n={icono} t={56} /><h2>{titulo}</h2>{texto && <p>{texto}</p>}{children}</div>
);

export const Estado = ({ e }) => { const x = ESTADOS[e] || ESTADOS.perdido; return <span className={`estado ${x.clase}`}><Icono n={x.icono} t={18} />{x.texto}</span>; };

export const Foto = ({ m, t = 72 }) => {
  const [falla, setFalla] = useState(false), url = foto(m.fotoUrl);
  return url && !falla ? <img src={url} alt={`Foto de ${m.nombre}`} loading="lazy" onError={() => setFalla(true)} /> : <span className="sin-foto"><Icono n={iconoTipo(m.tipo)} t={t} /></span>;
};

export const Tarjeta = ({ m }) => (
  <Link to={`/mascota/${m._id}`} className={m.destacada ? 'tarjeta destacada' : 'tarjeta'}>
    <div className="tarjeta-foto"><Foto m={m} /><Estado e={m.estado} />{m.destacada && <span className="corona" role="img" aria-label="Destacada"><Icono n="premium" t={20} /></span>}</div>
    <h2>{m.nombre}</h2>
    <p>{m.ciudad}, {hace(m.createdAt)}</p>
  </Link>
);

export const Campo = ({ nombre, ayuda, as = 'input', children, ...x }) => {
  const id = useId(), Tag = as;
  return <div className="campo"><label htmlFor={id}>{nombre}</label><Tag id={id} aria-describedby={ayuda ? `${id}a` : undefined} {...x}>{children}</Tag>{ayuda && <small id={`${id}a`}>{ayuda}</small>}</div>;
};

export const Opciones = ({ titulo, nombre, valor, alCambiar, opciones, clase = '' }) => (
  <fieldset className={`opciones ${clase}`}>
    <legend>{titulo}</legend>
    <div>{opciones.map(([v, texto, icono]) => (
      <label key={v}><input type="radio" name={nombre} value={v} checked={valor === v} onChange={() => alCambiar(v)} />{icono && <Icono n={icono} t={clase === 'grandes' ? 40 : 22} />}<span>{texto}</span></label>
    ))}</div>
  </fieldset>
);

export const Error = ({ children }) => (children ? <p className="error" role="alert">{children}</p> : null);

export const Pie = () => {
  const { pathname } = useLocation();
  return <footer className="pie">{['/', '/perfil'].includes(pathname) && <Link className="enlace" to="/conoce">Acerca de Petway</Link>}<p>© {new Date().getFullYear()} PetWay - Todos los derechos reservados</p></footer>;
};
