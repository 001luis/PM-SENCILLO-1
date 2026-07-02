// Pantalla de acceso: pide usuario y contraseña al abrir la app.
// Valida contra los usuarios definidos en Configuración → Usuarios y roles.
// El rol del usuario (admin / editor / lector) aplica el control de edición.
function LoginGate({ children }) {
  const { state } = useApp();
  const [authed, setAuthed] = React.useState(() => {
    try { return sessionStorage.getItem('pm_session') ? true : false; } catch (e) { return false; }
  });
  const [user, setUser] = React.useState('');
  const [pass, setPass] = React.useState('');
  const [error, setError] = React.useState('');

  // Al montar, si hay sesión guardada, restaura el rol.
  React.useEffect(() => {
    try {
      const s = sessionStorage.getItem('pm_session');
      if (s) {
        const sess = JSON.parse(s);
        window.__userRole = sess.access || 'lector';
        window.__userName = sess.name || sess.username;
      }
    } catch (e) {}
  }, []);

  const users = (state.users || []);

  const submit = () => {
    const u = users.find(x =>
      ((x.username || '').toLowerCase() === user.trim().toLowerCase() ||
       (x.email || '').toLowerCase() === user.trim().toLowerCase())
      && String(x.password || '') === pass
    );
    if (!u) { setError('Usuario o contraseña incorrectos'); return; }
    const access = u.access || 'admin';
    window.__userRole = access;
    window.__userName = u.name || u.username;
    try { sessionStorage.setItem('pm_session', JSON.stringify({ username: u.username, name: u.name, access })); } catch (e) {}
    setError('');
    setAuthed(true);
  };

  if (authed) return children;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 px-4">
      <div className="w-full max-w-sm bg-white border border-line rounded-2xl shadow-xl p-7">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-9 h-9 rounded-lg bg-esgari-700 flex items-center justify-center text-white text-[14px] font-bold">E</span>
          <div>
            <p className="text-[15px] font-bold tracking-tight text-ink leading-tight">PM·ESGARI</p>
            <p className="text-[11px] text-ink-muted">Acceso a la plataforma</p>
          </div>
        </div>

        <label className="block text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Usuario</label>
        <input value={user} onChange={e => setUser(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="usuario"
          className="w-full bg-white border border-line rounded-lg px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-esgari-500/20 focus:border-esgari-500 mb-3" />

        <label className="block text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Contraseña</label>
        <input value={pass} onChange={e => setPass(e.target.value)} type="password"
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="••••••••"
          className="w-full bg-white border border-line rounded-lg px-3 py-2.5 text-[14px] outline-none focus:ring-2 focus:ring-esgari-500/20 focus:border-esgari-500 mb-1" />

        {error && <p className="text-[12px] text-red-600 mt-2">{error}</p>}

        <button onClick={submit}
          className="w-full mt-4 bg-esgari-700 hover:bg-esgari-800 text-white font-semibold text-[14px] rounded-lg py-2.5 transition-colors">
          Entrar
        </button>

        <p className="text-[10.5px] text-ink-faint text-center mt-4">
          Gestiona los usuarios en Configuración → Usuarios y roles
        </p>
      </div>
    </div>
  );
}

// Cierre de sesión global (lo usa el botón "Salir").
window.pmLogout = function () {
  try { sessionStorage.removeItem('pm_session'); } catch (e) {}
  window.location.reload();
};
