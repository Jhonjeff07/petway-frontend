import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { guardar, leer } from '../lib/almacen';
import { useApp } from '../lib/contexto';
import { ENCUESTA } from '../config';
import { Campo } from '../ui/Piezas';
import { Icono, Logo } from '../ui/Icono';

const BENEFICIOS = [
  ['aviso', 'Avisa a tus vecinos', 'Publica su foto y el lugar en minutos.'],
  ['mapa', 'Sigue sus pasos', 'Quien la vea marca el punto en el mapa.'],
  ['cartel', 'Imprime tu cartel', 'Sale listo, con foto y código QR.'],
];
let contada; // evita contar dos veces si la pantalla se monta de nuevo

export default function Conoce() {
  const { usuario } = useApp(), navegar = useNavigate();
  const [f, setF] = useState({ nombre: '', email: '' }), [visitas, setVisitas] = useState(0);
  const pon = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true });
  useEffect(() => {
    contada ||= leer('visita') ? api.visitas() : api.visitar().then((v) => { guardar('visita', '1'); return v; });
    contada.then((v) => setVisitas(v.total)).catch(() => { contada = null; }); // sin contador, la página sigue igual
  }, []);

  return (
    <div className="conoce">
      <header><Link className="marca" to="/" aria-label="Petway, ir al inicio"><Logo t={36} />Petway</Link></header>

      <section className="gancho">
        <div><h1>Que todo tu barrio te ayude a encontrar tu mascota</h1><p>Publica su foto, marca el mapa y recibe pistas.</p></div>
        {usuario ? <div className="invita"><Link className="boton" to="/publicar">Publicar gratis</Link><Link className="boton suave" to="/">Ver avisos</Link></div>
          : <form onSubmit={(e) => { e.preventDefault(); navegar('/registro', { state: { ...f, volver: '/publicar' } }); }}>
            <Campo nombre="Nombre" autoComplete="name" maxLength={50} {...pon('nombre')} />
            <Campo nombre="Correo" type="email" autoComplete="email" {...pon('email')} />
            <button className="boton">Crear cuenta gratis</button>
            <Link className="boton suave" to="/login" state={{ volver: '/' }}>Ya tengo cuenta</Link>
            <Link className="enlace" to="/">Explorar sin cuenta</Link>
          </form>}
      </section>

      <ul className="beneficios">{BENEFICIOS.map(([i, t, d]) => <li key={i}><Icono n={i} t={64} /><h2>{t}</h2><p>{d}</p></li>)}</ul>

      <section className="origen"><p>Perdí a mi mascota y la buscamos puerta por puerta, con un cartel y entre llamadas falsas. La encontramos. Por eso hice Petway.</p><p>Jhonatan Castro, creador</p></section>

      <section className="planes">
        <div><h2>Gratis</h2><p>Publicar, buscar, recibir pistas e imprimir el cartel.</p></div>
        <div><h2>Premium</h2><p className="precio">$5.000 <small>al mes, sin permanencia</small></p><p>Tu aviso sale de primero y resalta en el mapa.</p></div>
      </section>

      <section className="opina"><h2>¿Qué le cambiarías?</h2><a className="boton suave" href={ENCUESTA} target="_blank" rel="noreferrer">Responder 7 preguntas</a>{visitas > 0 && <p className="tenue" data-visitas>{visitas === 1 ? '1 visita' : `${visitas} visitas`} a esta página</p>}</section>
    </div>
  );
}
