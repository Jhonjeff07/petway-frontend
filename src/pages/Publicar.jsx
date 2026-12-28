import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { achicar, foto, iconoTipo, ubicarme } from '../lib/util';
import { CIUDADES } from '../config';
import { Cabecera, Campo, Cargando, Error, Opciones, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

const Mapa = lazy(() => import('../ui/Mapa'));
const TITULOS = ['¿Qué pasó?', '¿Cómo es?', '¿Dónde fue?', '¿Cómo te escriben?'];
const NUEVO = { estado: 'perdido', nombre: '', tipo: 'Perro', otro: '', raza: '', edad: '', descripcion: '', ciudad: '', telefono: '', destacada: false, punto: null };
const MAX_FOTOS = 4;
const TIPOS = ['Perro', 'Gato'];

const desde = (m) => ({
  estado: m.estado, nombre: m.nombre, tipo: iconoTipo(m.tipo) === 'perro' ? 'Perro' : iconoTipo(m.tipo) === 'gato' ? 'Gato' : 'Otro', otro: iconoTipo(m.tipo) === 'otra' ? m.tipo : '', raza: m.raza || '', edad: m.edad || '',
  descripcion: m.descripcion || '', ciudad: m.ciudad, telefono: m.telefono || '', destacada: m.destacada, punto: m.ubicacion ? [m.ubicacion.coordinates[1], m.ubicacion.coordinates[0]] : null,
});

export default function Publicar() {
  const { id } = useParams(), navegar = useNavigate();
  const { usuario, avisar } = useApp();
  const [f, setF] = useState(NUEVO);
  const [fotos, setFotos] = useState([]); // { vista, original } si ya estaba, { vista, archivo } si es nueva
  const [listo, setListo] = useState(!id);
  const [ajeno, setAjeno] = useState('');
  const [paso, setPaso] = useState(0);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [borrar, setBorrar] = useState(false);
  const pon = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));

  useEffect(() => {
    if (!id) return;
    api.aviso(id).then((m) => { if (m.usuario?._id !== usuario._id) setAjeno('Solo quien publicó puede editarlo'); setF(desde(m)); setFotos(m.fotos.map((u) => ({ vista: foto(u), original: u }))); setListo(true); }).catch((e) => { setAjeno(e.message); setListo(true); });
  }, [id, usuario._id]);

  const tipo = f.tipo === 'Otro' ? f.otro.trim() : f.tipo;
  const marca = useMemo(() => (f.punto ? [{ _id: 'nuevo', nombre: 'Lugar marcado', tipo, estado: f.estado, ubicacion: { coordinates: [f.punto[1], f.punto[0]] } }] : []), [f.punto, f.estado, tipo]);

  const elegirFoto = async (e) => {
    const elegidas = [...e.target.files], caben = elegidas.slice(0, MAX_FOTOS - fotos.length); e.target.value = '';
    if (!elegidas.length) return;
    setError(elegidas.length > caben.length ? `Caben ${MAX_FOTOS} fotos. Tomamos las primeras` : '');
    for (const a of caben) { try { const archivo = await achicar(a); setFotos((x) => [...x, { archivo, vista: URL.createObjectURL(archivo) }]); } catch (x) { setError(x.message); } }
  };
  const falta = () => {
    if (paso === 1 && !tipo) return 'Escribe qué animal es';
    if (paso === 1 && !f.nombre.trim() && f.estado !== 'avistado') return 'Escribe su nombre';
    if (paso === 2 && !f.punto) return 'Toca el mapa para marcar el lugar';
    if (paso === 2 && !f.ciudad.trim()) return 'Escribe la ciudad';
    if (paso === 3 && f.telefono.trim() && !/^[+]?[\d\s\-()]{7,20}$/.test(f.telefono.trim())) return 'Revisa el teléfono: solo números';
    return '';
  };
  const irA = (n) => { setError(''); setPaso(n); window.scrollTo(0, 0); };
  const seguir = async (e) => {
    e.preventDefault();
    const x = falta(); if (x) return setError(x);
    if (paso < 3) return irA(paso + 1);
    const d = new FormData();
    Object.entries({ nombre: f.nombre.trim() || `${tipo} sin nombre`, tipo, raza: f.raza, edad: f.edad, descripcion: f.descripcion, ciudad: f.ciudad, telefono: f.telefono, estado: f.estado, destacada: String(Boolean(f.destacada)), lat: f.punto[0], lng: f.punto[1] }).forEach(([k, v]) => d.append(k, v));
    const nuevas = fotos.filter((x) => x.archivo);
    nuevas.forEach((x) => d.append('fotos', x.archivo));
    d.append('orden', JSON.stringify(fotos.map((x) => x.original || `nueva:${nuevas.indexOf(x)}`)));
    setOcupado(true); setError('');
    try { const m = id ? await api.editar(id, d) : await api.publicar(d); avisar(id ? 'Cambios guardados' : 'Aviso publicado'); navegar(`/mascota/${m._id}`, { replace: true }); } catch (y) { setError(y.message); } finally { setOcupado(false); }
  };
  const eliminar = async () => { setOcupado(true); try { await api.borrar(id); avisar('Aviso borrado'); navegar('/mis-mascotas', { replace: true }); } catch (e) { setBorrar(false); setError(e.message); setOcupado(false); } };
  const aqui = async () => { try { pon('punto')(await ubicarme()); setError(''); } catch (e) { setError(e.message); } };

  if (!listo) return <><Cabecera titulo="Editar aviso" /><Cargando /></>;
  if (ajeno) return <><Cabecera titulo="Editar aviso" /><Vacio icono="candado" titulo="No puedes editar este aviso" texto={ajeno} /></>;

  return (
    <>
      <Cabecera sinLogo titulo={TITULOS[paso]} hasta={id ? `/mascota/${id}` : '/'} alVolver={paso ? () => irA(paso - 1) : undefined} />
      <progress className="pasos" value={paso + 1} max={4} aria-label={`Paso ${paso + 1} de 4`} />
      <form className="formulario" onSubmit={seguir} noValidate>
        {paso === 0 && <>
          <Opciones clase="grandes" titulo="Elige una" nombre="estado" valor={f.estado} alCambiar={pon('estado')} opciones={[['perdido', 'Se perdió', 'perdida'], ['avistado', 'La encontré', 'encontrada'], ...(f.estado === 'encontrado' ? [['encontrado', 'Está en casa', 'casa']] : [])]} />
          {fotos.length > 0 && <ul className="mis-fotos">{fotos.map((x, i) => (
            <li key={x.vista} data-fila><img src={x.vista} alt={`Foto ${i + 1}`} />
              {i ? <button type="button" className="chico" onClick={() => setFotos([x, ...fotos.filter((y) => y !== x)])}>Poner primera</button> : <span className="chico">Principal</span>}
              <button type="button" className="redondo" aria-label="Quitar foto" onClick={() => setFotos(fotos.filter((y) => y !== x))}><Icono n="cerrar" t={20} /></button></li>
          ))}</ul>}
          {fotos.length < MAX_FOTOS && <label className={fotos.length ? 'subir baja' : 'subir'}><Icono n="camara" t={fotos.length ? 28 : 44} /><span>{fotos.length ? 'Agregar otra foto' : 'Agregar fotos'}</span><input type="file" multiple aria-label="Fotos de la mascota" accept="image/*" onChange={elegirFoto} /></label>}
        </>}
        {paso === 1 && <>
          <Opciones titulo="Animal" nombre="tipo" valor={f.tipo} alCambiar={pon('tipo')} opciones={[...TIPOS.map((t) => [t, t, iconoTipo(t)]), ['Otro', 'Otro', 'otra']]} />
          {f.tipo === 'Otro' && <Campo nombre="¿Cuál?" placeholder="Loro, conejo…" maxLength={40} value={f.otro} onChange={pon('otro')} />}
          <Campo nombre={f.estado === 'avistado' ? 'Nombre, si lo sabes' : 'Nombre'} maxLength={60} value={f.nombre} onChange={pon('nombre')} />
          <div className="dos"><Campo nombre="Raza" maxLength={60} value={f.raza} onChange={pon('raza')} /><Campo nombre="Edad" maxLength={30} placeholder="3 años" value={f.edad} onChange={pon('edad')} /></div>
          <Campo as="textarea" nombre="Señas" rows={3} maxLength={600} placeholder="Color, collar, cicatrices, carácter" value={f.descripcion} onChange={pon('descripcion')} />
        </>}
        {paso === 2 && <>
          <div className="mapa-elegir"><Suspense fallback={<Cargando />}><Mapa avisos={marca} alTocar={pon('punto')} ubicacion={null} /></Suspense></div>
          <button type="button" className="boton suave" onClick={aqui}><Icono n="aqui" />Usar mi ubicación</button>
          <Campo nombre="Ciudad" list="ciudades" maxLength={60} value={f.ciudad} onChange={pon('ciudad')} />
          <datalist id="ciudades">{CIUDADES.map((c) => <option key={c} value={c} />)}</datalist>
        </>}
        {paso === 3 && <>
          <Campo nombre="Tu WhatsApp (opcional)" type="tel" autoComplete="tel" placeholder="300 123 4567" ayuda="Solo lo ven personas con cuenta." value={f.telefono} onChange={pon('telefono')} />
          {usuario.premium && <label className="interruptor"><input type="checkbox" checked={Boolean(f.destacada)} onChange={pon('destacada')} /><Icono n="premium" /><span>Mostrar de primero</span></label>}
        </>}
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Guardando…' : paso < 3 ? 'Seguir' : id ? 'Guardar cambios' : 'Publicar aviso'}</button>
        {id && paso === 0 && <button type="button" className="boton peligro" onClick={() => setBorrar(true)}>Borrar aviso</button>}
      </form>
      {borrar && <Hoja titulo={`¿Borrar a ${f.nombre}?`} cerrar={() => setBorrar(false)}><p>También se borran las fotos y los comentarios. No se puede deshacer.</p><button type="button" className="boton peligro" disabled={ocupado} onClick={eliminar}>Sí, borrar</button></Hoja>}
    </>
  );
}
