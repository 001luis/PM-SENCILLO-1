// Shell: Sidebar + Header + App

const NAV_MAIN = [
  { id:'midia',     label:'Mi día',             icon:'Sun' },
  { id:'dashboard', label:'Dashboard',          icon:'LayoutDashboard' },
  { id:'rfq',       label:'Solicitudes',        icon:'Inbox' },
  { id:'rutas',     label:'Histórico de rutas', icon:'MapPin' },
  { id:'cambios',   label:'Control de cambios', icon:'GitBranch' },
];
const NAV_SEC = [
  { id:'config',   label:'Configuración', icon:'Settings' },
];

function NavBadge({ value, tone }) {
  const styles = {
    amber: 'bg-amber-100 text-amber-800',
    red:   'bg-red-100 text-red-700',
    gray:  'bg-gray-100 text-ink-muted',
  }[tone] || 'bg-gray-100 text-ink-muted';
  return (
    <span className={`ml-auto inline-flex items-center justify-center min-w-[20px] h-[18px] px-1.5 text-[10px] font-semibold rounded-full num ${styles}`}>{value}</span>
  );
}

function SidebarItem({ item, active, onClick }) {
  return (
    <button onClick={onClick}
      className={`group w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
        active
          ? 'bg-esgari-50 text-esgari-700'
          : 'text-ink-muted hover:bg-gray-50 hover:text-ink'
      }`}>
      <Icon name={item.icon} size={16} strokeWidth={active ? 2.2 : 1.8} />
      <span className="truncate">{item.label}</span>
      {typeof item.badge !== 'undefined' && <NavBadge value={item.badge} tone={item.badgeTone} />}
    </button>
  );
}

function Sidebar({ view, setView }) {
  const { state } = useApp();
  // Conteos vivos para los badges (se sincronizan con altas/bajas/movimientos).
  const liveBadges = {
    rfq:       state.rfqs && state.rfqs.pendientes ? state.rfqs.pendientes.length : undefined,
    proyectos: state.projects ? state.projects.length : undefined,
    alertas:   window.selectAlerts ? window.selectAlerts(state).length : undefined,
  };
  const withBadge = (it) => {
    const live = liveBadges[it.id];
    return live === undefined ? it : { ...it, badge: live };
  };
  return (
    <aside className="w-[240px] shrink-0 bg-white border-r border-line flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-line">
        <span className="w-7 h-7 rounded-md bg-esgari-700 mr-2.5 flex items-center justify-center text-white text-[12px] font-bold shrink-0">E</span>
        <div className="min-w-0">
          <p className="text-[14px] font-bold tracking-tight text-ink leading-tight">PM·ESGARI</p>
          <p className="text-[10px] uppercase tracking-wider text-ink-faint leading-tight mt-0.5">Project Manager</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_MAIN.map(it => (
          <SidebarItem key={it.id} item={withBadge(it)}
            active={view === it.id || (view === 'detail' && it.id === 'rutas')}
            onClick={() => setView(it.id)} />
        ))}
        <div className="my-3 border-t border-line" />
        <p className="px-3 mb-1 text-[10px] uppercase tracking-wider font-semibold text-ink-faint">Administración</p>
        {NAV_SEC.map(it => (
          <SidebarItem key={it.id} item={it}
            active={view === it.id}
            onClick={() => setView(it.id)} />
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-line">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg">
          <Avatar initials={(window.__userName || 'Luis Navarro').split(' ').map(s=>s[0]).slice(0,2).join('')} size={32} />
          <div className="flex-1 min-w-0">
            <p className="text-[12.5px] font-semibold text-ink truncate leading-tight">{window.__userName || 'Luis Navarro'}</p>
            <p className="text-[11px] text-ink-muted leading-tight mt-0.5 capitalize">{window.__userRole === 'admin' ? 'Administrador' : window.__userRole === 'editor' ? 'Editor' : window.__userRole === 'lector' ? 'Lector' : 'Project Manager'}</p>
          </div>
          <button onClick={() => window.pmLogout && window.pmLogout()} title="Cerrar sesión" className="text-ink-faint hover:text-red-500 transition-colors p-1">
            <Icon name="LogOut" size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function Breadcrumb({ view, detailName, onClickRoot, onClickHome }) {
  const labels = {
    dashboard: ['Dashboard'],
    pipeline:  ['Pipeline'],
    rfq:       ['Solicitudes RFQ'],
    cambios:   ['Control de cambios'],
    alertas:   ['Centro de alertas'],
    kpis:      ['KPIs'],
    proyectos: ['Proyectos activos'],
    reportes:  ['Reportes'],
    cambios:   ['Control de cambios · Cotizaciones'],
    clientes:  ['Clientes'],
    manual:    ['Manual y arquitectura'],
    config:    ['Configuración'],
    detail:    ['Pipeline', detailName || 'Proyecto'],
  };
  const parts = labels[view] || ['—'];
  return (
    <nav className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
      <button onClick={onClickHome} className="hover:text-ink transition-colors">ESGARI México</button>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          <Icon name="ChevronRight" size={12} className="text-ink-faint" />
          <span className={`${i === parts.length - 1 ? 'text-ink font-medium' : 'hover:text-ink cursor-pointer'}`}
                onClick={() => i === 0 && view === 'detail' && onClickRoot && onClickRoot()}>
            {p}
          </span>
        </React.Fragment>
      ))}
    </nav>
  );
}

function NotificationsDropdown({ close, onNavigate }) {
  const { state, dispatch } = useApp();
  const items = window.selectNotifications ? window.selectNotifications(state) : state.notifications;
  return (
    <div>
      <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-line">
        <p className="text-[13px] font-semibold text-ink">Notificaciones</p>
        <button onClick={() => dispatch({type:'NOTIF.CLEAR'})} className="text-[11px] text-ink-muted hover:text-ink">Marcar todas leídas</button>
      </div>
      <ul className="max-h-[360px] overflow-y-auto scrollbar-thin">
        {items.length === 0 && <li className="p-6 text-center text-[12px] text-ink-muted">Sin notificaciones nuevas</li>}
        {items.map(n => {
          const dot = { crit:'#EF4444', warn:'#F59E0B', info:'#3B82F6' }[n.sev];
          return (
            <li key={n.id}>
              <button onClick={() => { dispatch({type:'NOTIF.READ', id:n.id}); close(); onNavigate(n.link.view); }}
                className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors border-b border-line last:border-0 flex items-start gap-2.5">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background:dot }} />
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] text-ink leading-snug">{n.text}</p>
                  <p className="text-[10.5px] text-ink-faint mt-0.5">{n.time}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="px-4 py-2.5 border-t border-line">
        <button onClick={() => { close(); onNavigate('alertas'); }} className="w-full text-[12px] font-medium text-esgari-700 hover:underline">Ver todas las alertas →</button>
      </div>
    </div>
  );
}

function AvatarMenu({ close }) {
  const items = [
    { label:'Mi perfil',       icon:'Users',    toast:'Abriendo perfil de Luis Navarro...' },
    { label:'Preferencias',    icon:'Settings', toast:'Preferencias de cuenta' },
    { label:'Ayuda y soporte', icon:'Activity', toast:'Centro de ayuda · soporte@esgari.mx' },
    null,
    { label:'Cerrar sesión',   icon:'X',        toast:'Sesión cerrada — hasta pronto, Luis 👋' },
  ];
  return (
    <div>
      <div className="px-4 py-3 border-b border-line flex items-center gap-2.5">
        <Avatar initials={(window.__userName || "Luis Navarro").split(" ").map(s=>s[0]).slice(0,2).join("")} size={32} />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink truncate">Luis Navarro</p>
          <p className="text-[11px] text-ink-muted truncate">luis@esgari.mx</p>
        </div>
      </div>
      <ul className="py-1">
        {items.map((it, i) => it === null
          ? <li key={i} className="my-1 border-t border-line" />
          : (
            <li key={i}>
              <button onClick={() => { close(); window.showToast(it.toast, 'info'); }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 transition-colors">
                <Icon name={it.icon} size={14} className="text-ink-muted" />
                {it.label}
              </button>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

function GlobalSearch({ onPick }) {
  const { state } = useApp();
  const [q, setQ] = React.useState('');
  const inputRef = React.useRef(null);
  React.useEffect(() => { inputRef.current?.focus(); }, []);
  const ql = q.trim().toLowerCase();
  const projects = ql ? state.projects.filter(p => (p.name+p.client).toLowerCase().includes(ql)).slice(0,4) : [];
  const clients  = ql ? (state.clients||[]).filter(c => (c.name+c.short).toLowerCase().includes(ql)).slice(0,3) : [];
  const allRfqs  = ql ? ['pendientes','proceso','enviadas','ganadas','perdidas']
    .flatMap(L => (state.rfqs[L]||[]).map(r => ({ ...r, _stage:L })))
    .filter(r => (r.client + (r.vertical||'')).toLowerCase().includes(ql)).slice(0,4) : [];
  const rfqs = allRfqs;

  return (
    <div>
      <div className="p-3 border-b border-line">
        <label className="relative block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={14} /></span>
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar proyecto, cliente, RFQ..."
            className="w-full bg-gray-50 rounded-lg pl-9 pr-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
        </label>
      </div>
      <div className="max-h-[420px] overflow-y-auto scrollbar-thin">
        {!ql && <p className="p-6 text-center text-[12px] text-ink-muted">Escribe para buscar entre proyectos, clientes y RFQs</p>}
        {ql && projects.length===0 && clients.length===0 && rfqs.length===0 && (
          <p className="p-6 text-center text-[12px] text-ink-muted">Sin resultados para "<span className="text-ink font-medium">{q}</span>"</p>
        )}
        {projects.length > 0 && (
          <>
            <p className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-wider font-bold text-ink-faint">Proyectos</p>
            {projects.map(p => (
              <button key={p.id} onClick={() => onPick({type:'project', id:p.id})}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2.5">
                <Icon name="FolderOpen" size={14} className="text-ink-muted" />
                <span className="flex-1 text-[13px] text-ink truncate">{p.name}</span>
                <span className="text-[11px] text-ink-faint">{p.client}</span>
              </button>
            ))}
          </>
        )}
        {clients.length > 0 && (
          <>
            <p className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-wider font-bold text-ink-faint">Clientes</p>
            {clients.map(c => (
              <button key={c.short} onClick={() => onPick({type:'client'})}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2.5">
                <ClientAvatar name={c.short} size={20} />
                <span className="flex-1 text-[13px] text-ink truncate">{c.name}</span>
                <span className="text-[11px] text-ink-faint">{c.vertical}</span>
              </button>
            ))}
          </>
        )}
        {rfqs.length > 0 && (
          <>
            <p className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-wider font-bold text-ink-faint">RFQs</p>
            {rfqs.map(r => (
              <button key={r.id} onClick={() => onPick({type:'rfq'})}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2.5">
                <Icon name="Inbox" size={14} className="text-ink-muted" />
                <span className="flex-1 text-[13px] text-ink truncate">{r.client}</span>
                <TypeChip type={r.type} size="sm" />
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function Header({ view, detailName, onBackToPipeline, onNewRequest, theme, onToggleTheme, onNavigate, openProject }) {
  const bellRef = React.useRef(null);
  const avatarRef = React.useRef(null);
  const searchRef = React.useRef(null);
  const { state } = useApp();
  const notifCount = window.selectNotifications ? window.selectNotifications(state).length : state.notifications.length;

  return (
    <header className="h-16 bg-white border-b border-line flex items-center gap-4 px-6 sticky top-0 z-10">
      <Breadcrumb
        view={view}
        detailName={detailName}
        onClickRoot={onBackToPipeline}
        onClickHome={() => window.scrollTo({top:0})}
      />

      <div className="flex-1 max-w-md mx-auto">
        <button ref={searchRef} onClick={() => window.showDropdown(searchRef.current, ({close}) => (
            <GlobalSearch onPick={(pick) => {
              close();
              if (pick.type === 'project') openProject(pick.id);
              else if (pick.type === 'client') onNavigate('clientes');
              else if (pick.type === 'rfq') onNavigate('rfq');
            }} />
          ), 420)}
          className="w-full bg-gray-50 hover:bg-gray-100 border border-transparent rounded-lg px-3 py-2 text-[13px] text-ink-faint inline-flex items-center gap-2 transition-colors">
          <Icon name="Search" size={15} />
          <span className="flex-1 text-left">Buscar proyecto, cliente, RFQ...</span>
          <span className="mono text-[10px] px-1.5 py-0.5 rounded border border-line text-ink-faint bg-white">⌘K</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {window.__canEdit && window.__canEdit() && <Btn variant="primary" size="md" icon="Plus" onClick={onNewRequest}>Nueva solicitud</Btn>}
        <button onClick={onToggleTheme} title={theme==='dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="w-9 h-9 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors inline-flex items-center justify-center">
          <Icon name={theme==='dark' ? 'Sun' : 'Moon'} size={17} />
        </button>
        <button ref={bellRef} onClick={() => window.showDropdown(bellRef.current, ({close}) => <NotificationsDropdown close={close} onNavigate={onNavigate} />, 360)}
          className="relative w-9 h-9 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors inline-flex items-center justify-center">
          <Icon name="Bell" size={17} />
          {notifCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 inline-flex items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-bold ring-2 ring-white num">{notifCount}</span>
          )}
        </button>
        <button ref={avatarRef} onClick={() => window.showDropdown(avatarRef.current, ({close}) => <AvatarMenu close={close} />, 240)}
          className="rounded-full focus:outline-none focus:ring-2 focus:ring-esgari-500/20">
          <Avatar initials={(window.__userName || "Luis Navarro").split(" ").map(s=>s[0]).slice(0,2).join("")} size={32} />
        </button>
      </div>
    </header>
  );
}

function ComingSoon({ title }) {
  return (
    <div className="space-y-5">
      <h1 className="text-[22px] font-semibold tracking-tight text-ink">{title}</h1>
      <Card className="p-16 text-center">
        <Icon name="Activity" size={32} className="text-ink-faint mx-auto" />
        <p className="text-[15px] font-medium text-ink mt-4">Módulo en desarrollo</p>
        <p className="text-[12.5px] text-ink-muted mt-1.5 max-w-md mx-auto">
          La vista de <span className="font-semibold text-ink">{title}</span> estará disponible en la próxima iteración. Mientras tanto, prueba las vistas Dashboard, Pipeline, RFQ y Centro de alertas.
        </p>
      </Card>
    </div>
  );
}

function App() {
  const { state } = useApp();
  const [view, setView] = React.useState('dashboard');
  const [openedProject, setOpenedProject] = React.useState(null);
  const [newRequestOpen, setNewRequestOpen] = React.useState(false);
  const [theme, setTheme] = React.useState('light');
  const isDarkView = (view === 'dashboard' || view === 'alertas') && theme === 'dark';

  const handleSetView = (v) => {
    setView(v);
    if (v !== 'detail') setOpenedProject(null);
    window.scrollTo({ top: 0 });
  };

  const openProject = (id) => {
    setOpenedProject(id);
    setView('detail');
    window.scrollTo({ top: 0 });
  };

  // Expose navigation globally so deep components can dispatch
  React.useEffect(() => {
    window.navigateTo = handleSetView;
    window.openProject = openProject;
    window.openNewRequest = () => setNewRequestOpen(true);
  });

  let main;
  switch (view) {
    case 'midia':     main = <ViewMiDia onOpenProject={openProject} />; break;
    case 'dashboard': main = <ViewDashboard onOpenProject={openProject} theme={theme} />; break;
    case 'pipeline':  main = <ViewPipeline onOpenProject={openProject} />; break;
    case 'rfq':       main = <ViewRfq />; break;
    case 'cotizador': main = <ViewCotizador />; break;
    case 'rutas':     main = <ViewRoutes />; break;
    case 'cambios':   main = <ViewChangeControl onOpenProject={openProject} />; break;
    case 'alertas':   main = <ViewAlerts theme={theme} />; break;
    case 'detail':    main = <ViewProjectDetail projectId={openedProject} onBack={() => handleSetView('rutas')} />; break;
    case 'kpis':      main = <ViewKpis />; break;
    case 'proyectos': main = <ViewProjects onOpenProject={openProject} />; break;
    case 'reportes':  main = <ViewReports />; break;
    case 'cambios':   main = <ViewChangeControl onOpenProject={openProject} />; break;
    case 'clientes':  main = <ViewClients />; break;
    case 'manual':    main = <ViewManual />; break;
    case 'config':    main = <ViewConfig theme={theme} setTheme={setTheme} />; break;
    default:          main = <ViewDashboard onOpenProject={openProject} theme={theme} />;
  }

  const detailName = openedProject ? (() => {
    const pr = state.projects.find(x => x.id === openedProject);
    if (pr) return pr.name || pr.project;
    // Buscar en pipeline
    if (state.pipeline) {
      for (const k of Object.keys(state.pipeline)) {
        const c = (state.pipeline[k].cards || []).find(x => x.id === openedProject || x.projectId === openedProject);
        if (c) return c.name || c.title;
      }
    }
    // Buscar en RFQ
    if (state.rfqs) {
      for (const L of ['pendientes','proceso','enviadas','ganadas','perdidas']) {
        const r = (state.rfqs[L] || []).find(x => x.id === openedProject);
        if (r) return `${r.client} ${r.vertical || ''}`.trim();
      }
    }
    return openedProject === MOCK.PROJECT_DETAIL.id ? MOCK.PROJECT_DETAIL.name : 'Proyecto';
  })() : null;

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <Sidebar view={view} setView={handleSetView} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Header view={view} detailName={detailName}
                onBackToPipeline={() => handleSetView('rutas')}
                onNewRequest={() => setNewRequestOpen(true)}
                theme={theme}
                onToggleTheme={() => setTheme(t => t==='dark' ? 'light' : 'dark')}
                onNavigate={handleSetView}
                openProject={openProject} />
        <main className={`flex-1 p-6 ${isDarkView ? 'theme-dark' : ''}`} style={isDarkView ? { background:'#0F172A' } : undefined}>{main}</main>
      </div>
      <NewRequestModal open={newRequestOpen} onClose={() => setNewRequestOpen(false)} />
      <Fx />
    </div>
  );
}

// ─── Error Boundary ──────────────────────────────────────────────────────────
// Si cualquier vista lanza un error de render, mostramos un mensaje claro en
// vez de dejar la pantalla en blanco. Es la red de seguridad de la plataforma.
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('PM·ESGARI render error:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FAFAFA', fontFamily:'Inter, system-ui, sans-serif', padding:24 }}>
          <div style={{ maxWidth:460, textAlign:'center', background:'#fff', border:'1px solid #E5E7EB', borderRadius:16, padding:'32px 28px', boxShadow:'0 8px 24px -8px rgba(0,0,0,.12)' }}>
            <div style={{ fontSize:28, marginBottom:8 }}>⚠️</div>
            <h2 style={{ fontSize:17, fontWeight:700, color:'#0B3D91', margin:'0 0 6px' }}>Algo falló al mostrar esta vista</h2>
            <p style={{ fontSize:13, color:'#6B7280', margin:'0 0 6px', lineHeight:1.5 }}>
              Tus datos están a salvo (guardados en Google Sheets). Solo se interrumpió el dibujado de la pantalla.
            </p>
            <p style={{ fontSize:11.5, color:'#9CA3AF', margin:'0 0 18px', fontFamily:'monospace', wordBreak:'break-word' }}>
              {String(this.state.error && this.state.error.message || this.state.error)}
            </p>
            <button onClick={() => location.reload()}
              style={{ padding:'9px 18px', border:'none', borderRadius:9, background:'#0B3D91', color:'#fff', fontWeight:600, fontSize:13, cursor:'pointer' }}>
              Recargar plataforma
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary><AppProvider><LoginGate><App /></LoginGate></AppProvider></ErrorBoundary>
);
