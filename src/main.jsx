import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/bricolage-grotesque/index.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import './estilos.css';
import { aplicarTema, temaGuardado } from './lib/tema';
import App from './App';

aplicarTema(temaGuardado());
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
