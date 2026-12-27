// localStorage puede fallar (modo privado, permisos). La app sigue funcionando sin él.
export const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const guardar = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
