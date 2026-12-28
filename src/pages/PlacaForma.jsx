import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useApp } from '../lib/contexto';
import { achicar, foto, iconoTipo } from '../lib/util';
import { Cabecera, Campo, Cargando, Error, Opciones, Vacio } from '../ui/Piezas';
import { Hoja } from '../ui/Hoja';
import { Icono } from '../ui/Icono';

export default function PlacaForma() {
  const { id } = useParams(), navegar = useNavigate(), { avisar } = useApp();
  const [f, setF] = useState({ nombre: '', tipo: 'Perro', telefono: '', nota: '' });
  const [archivo, setArchivo] = useState(null), [vieja, setVieja] = useState(null);
  const [listo, setListo] = useState(!id), [falla, setFalla] = useState(''), [error, setError] = useState(''), [ocupado, setOcupado] = useState(false), [borrar, setBorrar] = useState(false);
  const pon = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));
  useEffect(() => { if (id) api.placa(id).then((p) => { setF({ nombre: p.nombre, tipo: p.tipo, telefono: p.telefono, nota: p.nota || '' }); setVieja(foto(p.fotoUrl)); setListo(true); }).catch((e) => setFalla(e.message)); }, [id]);
  const vista = useMemo(() => (archivo ? URL.createObjectURL(archivo) : vieja), [archivo, vieja]);
  useEffect(() => () => { if (vista?.startsWith('blob:')) URL.revokeObjectURL(vista); }, [vista]);

  const elegir = async (e) => { const a = e.target.files[0]; e.target.value = ''; if (!a) return; try { setArchivo(await achicar(a, 1000)); setError(''); } catch (x) { setError(x.message); } };
  const guardar = async (e) => {
    e.preventDefault();
    if (!f.nombre.trim()) return setError('Escribe su nombre');
    if (!/^[+]?[\d\s\-()]{7,20}$/.test(f.telefono.trim())) return setError('Escribe tu WhatsApp, solo números');
    const d = new FormData(); Object.entries(f).forEach(([k, v]) => d.append(k, v)); if (archivo) d.append('foto', archivo);
    setOcupado(true); setError('');
    try { const p = id ? await api.editarPlaca(id, d) : await api.crearPlaca(d); avisar(id ? 'Cambios guardados. El QR sigue siendo el mismo' : 'Placa creada'); navegar(`/placas/${p._id}`, { replace: true }); } catch (x) { setError(x.message); setOcupado(false); }
  };
  const eliminar = async () => { setOcupado(true); try { await api.borrarPlaca(id); avisar('Placa borrada'); navegar('/placas', { replace: true }); } catch (x) { setBorrar(false); setError(x.message); setOcupado(false); } };
  const titulo = id ? 'Editar placa' : 'Placa nueva';
  if (falla) return <><Cabecera titulo={titulo} hasta="/placas" /><Vacio icono="placa" titulo="No pudimos abrir la placa" texto={falla} /></>;
  if (!listo) return <><Cabecera titulo={titulo} hasta="/placas" /><Cargando /></>;
  return (
    <>
      <Cabecera sinLogo titulo={titulo} hasta="/placas" />
      <form className="formulario" onSubmit={guardar} noValidate>
        <label className="subir foto-placa">{vista ? <img src={vista} alt="Foto elegida" /> : <Icono n="camara" t={36} />}<span>{vista ? 'Cambiar foto' : 'Agregar foto'}</span><input type="file" aria-label="Foto para la placa" accept="image/*" onChange={elegir} /></label>
        <Campo nombre="Nombre" maxLength={30} value={f.nombre} onChange={pon('nombre')} />
        <Opciones titulo="Animal" nombre="tipo" valor={['Perro', 'Gato'].includes(f.tipo) ? f.tipo : 'Mascota'} alCambiar={pon('tipo')} opciones={[['Perro', 'Perro', iconoTipo('perro')], ['Gato', 'Gato', iconoTipo('gato')], ['Mascota', 'Otro', 'otra']]} />
        <Campo nombre="Tu WhatsApp" type="tel" autoComplete="tel" placeholder="300 123 4567" ayuda="Lo verá quien escanee y toque escribir o llamar." value={f.telefono} onChange={pon('telefono')} />
        <Campo nombre="Nota (opcional)" maxLength={120} placeholder="Toma medicina" value={f.nota} onChange={pon('nota')} />
        <Error>{error}</Error>
        <button className="boton" disabled={ocupado}>{ocupado ? 'Guardando…' : id ? 'Guardar cambios' : 'Crear placa'}</button>
        {id && <button type="button" className="boton peligro" onClick={() => setBorrar(true)}>Borrar placa</button>}
      </form>
      {borrar && <Hoja titulo={`¿Borrar la placa de ${f.nombre}?`} cerrar={() => setBorrar(false)}><p>El QR que ya imprimiste dejará de funcionar. No se puede deshacer.</p><button type="button" className="boton peligro" disabled={ocupado} onClick={eliminar}>Sí, borrar</button></Hoja>}
    </>
  );
}
