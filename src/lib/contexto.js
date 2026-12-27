import { createContext, useContext } from 'react';
export const Contexto = createContext(null);
// { usuario, cargando, iniciar, cerrar, refrescar, avisar, tema, cambiarTema }
export const useApp = () => useContext(Contexto);
