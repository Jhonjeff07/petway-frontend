import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Contexto } from './lib/contexto';
import { api, cuandoVenza } from './lib/api';
import { guardar, leer } from './lib/almacen';
import { guardarTema, temaGuardado } from './lib/tema';
import { Barra, Cargando, Pie } from './ui/Piezas';
import { Icono } from './ui/Icono';
import Inicio from './pages/Inicio';

const Aviso = lazy(() => import('./pages/Aviso'));
const Publicar = lazy(() => import('./pages/Publicar'));
const MisAvisos = lazy(() => import('./pages/MisAvisos'));
const Perfil = lazy(() => import('./pages/Perfil'));
const Ajustes = lazy(() => import('./pages/Ajustes'));
const Contrasena = lazy(() => import('./pages/Contrasena'));
const Entrar = lazy(() => import('./pages/Entrar'));
const Registro = lazy(() => import('./pages/Registro'));
const Recuperar = lazy(() => import('./pages/Recuperar'));
const VerificarEmail = lazy(() => import('./pages/VerificarEmail'));
const Premium = lazy(() => import('./pages/Premium'));
const Pago = lazy(() => import('./pages/Pago'));
const PagosAdmin = lazy(() => import('./pages/PagosAdmin'));
const ReportesAdmin = lazy(() => import('./pages/ReportesAdmin'));
const Alertas = lazy(() => import('./pages/Alertas'));
const QuitarAlerta = lazy(() => import('./pages/QuitarAlerta'));
const Finales = lazy(() => import('./pages/Finales'));
const Placas = lazy(() => import('./pages/Placas'));
const PlacaForma = lazy(() => import('./pages/PlacaForma'));
const Placa = lazy(() => import('./pages/Placa'));
const PlacaPublica = lazy(() => import('./pages/PlacaPublica'));
const Conoce = lazy(() => import('./pages/Conoce'));
const NoExiste = lazy(() => import('./pages/NoExiste'));

const usuarioGuardado = () => { try { return leer('token') ? JSON.parse(leer('usuario')) : null; } catch { return null; } };

export default function App() {
  const [usuario, setUsuario] = useState(usuarioGuardado);
  const [nota, setNota] = useState(null);
  const [tema, setTema] = useState(temaGuardado);
  const reloj = useRef(), cajaNotas = useRef();
  const navegar = useNavigate();
  const lugar = useLocation();

  const avisar = useCallback((texto, mal = false) => {
    clearTimeout(reloj.current);
    setNota({ texto, mal });
    reloj.current = setTimeout(() => setNota(null), mal ? 6000 : 3500);
  }, []);
  const poner = useCallback((u, token) => {
    if (token !== undefined) guardar('token', token);
    guardar('usuario', u && JSON.stringify(u));
    guardar('auth', u && 'true');
    setUsuario(u);
  }, []);
  const refrescar = useCallback(async () => { if (leer('token')) poner(await api.yo()); }, [poner]);

  useEffect(() => {
    cuandoVenza(() => {
      if (!leer('token')) return;
      poner(null, null);
      avisar('Tu sesión terminó. Entra de nuevo', true);
    });
    refrescar().catch(() => {});
  }, [avisar, poner, refrescar]);
  // Como «popover», la nota queda por encima de las hojas abiertas.
  useEffect(() => { const c = cajaNotas.current; if (!c?.showPopover) return; if (c.matches(':popover-open')) c.hidePopover(); if (nota) c.showPopover(); }, [nota]);
  useEffect(() => { window.scrollTo(0, 0); }, [lugar.pathname]);

  const app = useMemo(() => ({
    renovar: (token) => guardar('token', token),
    usuario, avisar, refrescar, tema,
    iniciar: (r) => poner(r.usuario, r.token),
    cerrar: async () => { await api.salir().catch(() => {}); poner(null, null); navegar('/'); avisar('Cerraste sesión'); },
    cambiarTema: (t) => { guardarTema(t); setTema(t); },
  }), [usuario, avisar, refrescar, tema, poner, navegar]);

  const privada = (el) => (usuario ? el : <Navigate to="/login" replace state={{ volver: lugar.pathname }} />);
  const conBarra = ['/', '/buscar', '/perfil', '/conoce'].includes(lugar.pathname);

  return (
    <Contexto.Provider value={app}>
      <main className={conBarra ? 'con-barra' : ''}>
        <Suspense fallback={<Cargando />}>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/buscar" element={<Navigate to="/" replace />} />
            <Route path="/mascota/:id" element={<Aviso />} />
            <Route path="/publicar" element={privada(<Publicar />)} />
            <Route path="/mascota/:id/editar" element={privada(<Publicar />)} />
            <Route path="/mis-mascotas" element={privada(<MisAvisos />)} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/ajustes" element={<Ajustes />} />
            <Route path="/cambiar-password" element={privada(<Contrasena />)} />
            <Route path="/login" element={<Entrar />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/recuperar-password" element={<Recuperar />} />
            <Route path="/restablecer-password/:token" element={<Recuperar />} />
            <Route path="/verificar-pregunta" element={<Navigate to="/recuperar-password" replace />} />
            <Route path="/verificar-email" element={<VerificarEmail />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/premium/pago" element={privada(<Pago />)} />
            <Route path="/pagos-por-revisar" element={privada(<PagosAdmin />)} />
            <Route path="/reportes" element={privada(<ReportesAdmin />)} />
            <Route path="/alertas" element={privada(<Alertas />)} />
            <Route path="/alertas/quitar/:token" element={<QuitarAlerta />} />
            <Route path="/finales-felices" element={<Finales />} />
            <Route path="/placas" element={privada(<Placas />)} />
            <Route path="/placas/nueva" element={privada(<PlacaForma />)} />
            <Route path="/placas/:id" element={privada(<Placa />)} />
            <Route path="/placas/:id/editar" element={privada(<PlacaForma />)} />
            <Route path="/p/:codigo" element={<PlacaPublica />} />
            <Route path="/conoce" element={<Conoce />} />
            <Route path="/acerca" element={<Navigate to="/conoce" replace />} />
            <Route path="*" element={<NoExiste />} />
          </Routes>
        </Suspense>
      </main>
      <Pie />
      {conBarra && <Barra />}
      <div className="notas" ref={cajaNotas} popover="manual" role="status" aria-live="polite">
        {nota && <p className={nota.mal ? 'nota mal' : 'nota'}><Icono n={nota.mal ? 'cerrar' : 'listo'} t={20} />{nota.texto}</p>}
      </div>
    </Contexto.Provider>
  );
}
