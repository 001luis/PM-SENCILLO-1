// View — Proyectos activos
const _num = (v, d = 0) => (typeof v === 'number' && isFinite(v)) ? v : (parseFloat(v) || d);
function otifTone(v) { v = _num(v); return v >= 95 ? 'good' : v >= 90 ? 'warn' : 'crit'; }
function marginTone(v) { v = _num(v); return v >= 13 ? 'good' : v >= 10 ? 'warn' : 'crit'; }
function statusTone(s) { return s === 'En ejecución' ? 'info' : s === 'En arranque' ? 'good' : 'muted'; }
function fmtMonthly(m) { m = _num(m); return m >= 1 ? `$${m.toFixed(1)}M` : `$${Math.round(m*1000)}K`; }

function KpiBadge({ v, tone }) {
  const tones = {
    good: { bg:'#DCFCE7', fg:'#166534' },
    warn: { bg:'#FEF3C7', fg:'#92400E' },
    crit: { bg:'#FEE2E2', fg:'#991B1B' },
  };
  const t = tones[tone] || tones.warn;
  return (
    <span className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold num"
          style={{ background:t.bg, color:t.fg }}>{v}</span>
  );
}

function ProjectsTable({ projects, total, onOpen, onExport, onClearFilters, onRowMore }) {
  if (projects.length === 0) {
    return <EmptyState icon="Search" title="Sin resultados" sub="Ningún proyecto coincide con los filtros aplicados."
      action={<Btn variant="outline" size="sm" className="mt-3" onClick={onClearFilters}>Limpiar filtros</Btn>} />;
  }
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50/60">
            <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-2.5 font-medium">Proyecto</th>
              <th className="px-3 py-2.5 font-medium">Cliente</th>
              <th className="px-3 py-2.5 font-medium">Tipo</th>
              <th className="px-3 py-2.5 font-medium">Vertical</th>
              <th className="px-3 py-2.5 font-medium">Inicio</th>
              <th className="px-3 py-2.5 font-medium text-right">Valor / mes</th>
              <th className="px-3 py-2.5 font-medium text-right">OTIF</th>
              <th className="px-3 py-2.5 font-medium text-right">Margen</th>
              <th className="px-3 py-2.5 font-medium text-right">Días</th>
              <th className="px-3 py-2.5 font-medium">PM</th>
              <th className="px-3 py-2.5 font-medium">Estado</th>
              <th className="px-5 py-2.5 font-medium text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id} className="border-t border-line hover:bg-gray-50/60 hover:shadow-card transition-all cursor-pointer"
                  onClick={() => onOpen && onOpen(p.id)}>
                <td className="px-5 py-3 font-medium text-ink whitespace-nowrap">{p.name}</td>
                <td className="px-3 py-3 text-ink-muted whitespace-nowrap">{p.client}</td>
                <td className="px-3 py-3"><TypeChip type={p.type} size="sm" /></td>
                <td className="px-3 py-3 text-ink-muted">{p.vertical}</td>
                <td className="px-3 py-3 text-ink-muted num whitespace-nowrap">{p.start}</td>
                <td className="px-3 py-3 text-right num font-semibold text-ink">{fmtMonthly(p.monthly)}</td>
                <td className="px-3 py-3 text-right"><KpiBadge v={`${p.otif}%`} tone={otifTone(p.otif)} /></td>
                <td className="px-3 py-3 text-right"><KpiBadge v={`${_num(p.margin).toFixed(1)}%`} tone={marginTone(p.margin)} /></td>
                <td className="px-3 py-3 text-right text-ink-muted num">{p.days}d</td>
                <td className="px-3 py-3"><Avatar initials={p.pm} size={22} /></td>
                <td className="px-3 py-3"><StatusChip tone={statusTone(p.status)}>{p.status}</StatusChip></td>
                <td className="px-5 py-3 text-right">
                  <span onClick={e => e.stopPropagation()}>
                    <button onClick={e => { e.stopPropagation(); onRowMore && onRowMore(p, e.currentTarget); }} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors">
                      <Icon name="MoreHorizontal" size={14} />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line px-5 py-3 flex items-center justify-between text-[12px] text-ink-muted">
        <div className="flex items-center gap-3">
          <span>Mostrando <span className="text-ink font-medium num">{projects.length}</span> de {total}</span>
          <span className="text-ink-faint">·</span>
          <label className="inline-flex items-center gap-2">Filas por página
            <select className="bg-white border border-line rounded-md px-2 py-1 text-[12px] outline-none">
              <option>25</option><option>50</option><option>100</option>
            </select>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="sm" icon="Download" onClick={onExport}>Exportar a Excel</Btn>
          <IconBtn title="Anterior"><Icon name="ChevronLeft" size={14} /></IconBtn>
          <span className="num font-medium text-ink">1 / 1</span>
          <IconBtn title="Siguiente"><Icon name="ChevronRight" size={14} /></IconBtn>
        </div>
      </div>
    </Card>
  );
}

function ProjectsGrid({ projects, onOpen }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {projects.map(p => (
        <button key={p.id} onClick={() => onOpen && onOpen(p.id)}
          className="text-left bg-white border border-line rounded-xl shadow-card hover:shadow-pop hover:border-gray-300 transition-all duration-150 p-4">
          <div className="flex items-center gap-2 mb-3">
            <TypeChip type={p.type} size="sm" />
            <StatusChip tone={statusTone(p.status)}>{p.status}</StatusChip>
          </div>
          <p className="text-[14px] font-semibold text-ink truncate">{p.name}</p>
          <p className="text-[12px] text-ink-muted mt-0.5">{p.client} · {p.vertical}</p>
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-line">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">OTIF</p>
              <KpiBadge v={`${p.otif}%`} tone={otifTone(p.otif)} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Margen</p>
              <KpiBadge v={`${_num(p.margin).toFixed(1)}%`} tone={marginTone(p.margin)} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Días op.</p>
              <p className="text-[13px] font-semibold text-ink num">{p.days} d</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Valor / mes</p>
              <p className="text-[13px] font-semibold text-ink num">{fmtMonthly(p.monthly)}</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-line">
            <Avatar initials={p.pm} size={22} />
            <span className="text-[12px] font-medium text-esgari-700">Ver detalle →</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function ChipMulti({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-colors ${
        active ? 'bg-esgari-700 border-esgari-700 text-white' : 'bg-white border-line text-ink-muted hover:text-ink hover:border-gray-300'
      }`}>{children}</button>
  );
}

function ViewProjects({ onOpenProject }) {
  const { state, dispatch } = useApp();
  const [view, setView] = React.useState('table'); // table | grid
  const [estado, setEstado] = React.useState('Todos');
  const [tipo, setTipo] = React.useState('Todos');
  const [vert, setVert] = React.useState('Todos');
  const [resp, setResp] = React.useState('Todos');
  const [riesgo, setRiesgo] = React.useState('Todos');
  const [q, setQ] = React.useState('');

  const projects = React.useMemo(() => state.projects.filter(p => {
    if (estado !== 'Todos' && p.status !== estado) return false;
    if (tipo !== 'Todos' && p.type !== tipo) return false;
    if (vert !== 'Todos' && p.vertical !== vert) return false;
    if (resp !== 'Todos' && p.pm !== resp) return false;
    if (riesgo === 'En riesgo' && p.otif >= 90 && p.margin >= 13) return false;
    if (riesgo === 'Saludables' && (p.otif < 95 || p.margin < 13)) return false;
    if (q && !(p.name+p.client).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [state.projects, estado, tipo, vert, resp, riesgo, q]);

  const handleClearFilters = () => { setEstado('Todos'); setTipo('Todos'); setVert('Todos'); setResp('Todos'); setRiesgo('Todos'); setQ(''); };

  const handleNewProject = () => window.openModal({
    eyebrow:'Nuevo proyecto',
    title:'Captura rápida de proyecto',
    subtitle:'Para flujos completos usa "+ Nueva solicitud"',
    body: () => {
      const [n, setN] = React.useState('');
      const [cl, setCl] = React.useState('');
      const [tp, setTp] = React.useState('DEDICADO');
      const [v, setV] = React.useState('Retail');
      React.useEffect(() => { window.__newProject = { get: () => ({ n, cl, tp, v }) }; });
      return (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre del proyecto</p>
            <input value={n} onChange={e=>setN(e.target.value)} placeholder="Ej. FEMSA Pacífico Q3" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Cliente</p>
              <input value={cl} onChange={e=>setCl(e.target.value)} placeholder="Ej. FEMSA" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Vertical</p>
              <select value={v} onChange={e=>setV(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {['Retail','Bebidas','Industrial','Portuario','Alimentos'].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo</p>
            <div className="grid grid-cols-2 gap-2">
              {['DEDICADO','SPOT'].map(t => (
                <button key={t} onClick={() => setTp(t)} className={`px-3 py-2 rounded-lg border text-[12.5px] font-medium ${tp===t?'border-esgari-700 bg-esgari-50 text-esgari-700':'border-line bg-white text-ink-muted'}`}>{t}</button>
              ))}
            </div>
          </div>
        </div>
      );
    },
    confirmLabel:'Crear proyecto',
    onConfirm: () => {
      const d = window.__newProject?.get() || {};
      if (!d.n || !d.cl) { window.showToast('Completa nombre y cliente', 'warning'); return false; }
      dispatch({ type:'PROJECTS.ADD', p: {
        id:'p'+Date.now(), name:d.n, client:d.cl, type:d.tp, vertical:d.v,
        start:'hoy', monthly:1.0, otif:95, margin:13.5, days:0, pm:'LM', status:'En arranque',
      }});
      window.showToast(`Proyecto "${d.n}" creado`, 'success');
    },
  });

  const handleExport = () => window.downloadCSV('Proyectos_activos.csv', projects,
    ['name','client','type','vertical','start','monthly','otif','margin','days','pm','status']);

  const handleRowMore = (p, anchor) => window.showDropdown(anchor, ({close}) => (
    <ul className="py-1">
      <li><button onClick={() => { close(); onOpenProject && onOpenProject(p.id); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="FolderOpen" size={13} className="text-ink-muted" /> Ver detalle</button></li>
      <li><button onClick={() => { close(); handleEditProject(p); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="Pencil" size={13} className="text-ink-muted" /> Editar</button></li>
      <li><div className="my-1 border-t border-line" /></li>
      <li><button onClick={() => { close(); window.confirmAction({ title:'Eliminar proyecto', message:`Se eliminará "${p.name}". Esta acción no se puede deshacer.`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'PROJECTS.REMOVE', id: p.id }); window.showToast(`"${p.name}" eliminado`, 'warning'); } }); }} className="w-full text-left px-4 py-2 text-[12.5px] text-red-600 hover:bg-red-50 flex items-center gap-2"><Icon name="X" size={13} /> Eliminar</button></li>
    </ul>
  ), 200);

  const handleEditProject = (p) => window.openModal({
    eyebrow:'Editar proyecto',
    title: p.name,
    body: ({close}) => {
      const [name, setName] = React.useState(p.name);
      const [client, setClient] = React.useState(p.client);
      const [monthly, setMonthly] = React.useState(String(p.monthly));
      const [otif, setOtif] = React.useState(String(p.otif));
      const [margin, setMargin] = React.useState(String(p.margin));
      const [status, setStatus] = React.useState(p.status);
      React.useEffect(() => { window.__editProj2 = () => ({ name, client, monthly: parseFloat(monthly)||0, otif: parseFloat(otif)||0, margin: parseFloat(margin)||0, status }); });
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
              <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Cliente</p>
              <input value={client} onChange={e=>setClient(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Valor M MXN/mes</p>
              <input value={monthly} onChange={e=>setMonthly(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">OTIF %</p>
              <input value={otif} onChange={e=>setOtif(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Margen %</p>
              <input value={margin} onChange={e=>setMargin(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estado</p>
            <select value={status} onChange={e=>setStatus(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              <option>En arranque</option><option>En ejecución</option><option>En cierre</option><option>Archivado</option>
            </select></div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editProj2 && window.__editProj2();
      if (!d) return;
      dispatch({ type:'PROJECTS.UPDATE', id: p.id, patch: d });
      window.showToast(`"${d.name}" actualizado`, 'success');
    },
  });

  const F = (label, cur, set, options) => (
    <div className="flex items-center gap-1.5">
      <span className="text-[10.5px] uppercase tracking-wider text-ink-faint font-semibold shrink-0">{label}</span>
      <div className="flex items-center gap-1 flex-wrap">
        {options.map(o => <ChipMulti key={o} active={cur === o} onClick={() => set(o)}>{o}</ChipMulti>)}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Proyectos activos</h1>
          <p className="text-[13px] text-ink-muted mt-1 num">
            <span className="font-medium text-ink">{state.projects.length}</span> proyectos en operación · <span className="font-medium text-ink">${state.projects.reduce((a,p) => a+_num(p.monthly),0).toFixed(1)}M MXN</span> facturación mensual
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 bg-gray-100 rounded-lg border border-line">
            <button onClick={() => setView('table')} className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-all ${view==='table'?'bg-white text-ink shadow-sm':'text-ink-muted'}`}><Icon name="FileText" size={13} /> Tabla</button>
            <button onClick={() => setView('grid')}  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-all ${view==='grid' ?'bg-white text-ink shadow-sm':'text-ink-muted'}`}><Icon name="LayoutDashboard" size={13} /> Grid</button>
          </div>
          <Btn variant="primary" size="md" icon="Plus" onClick={handleNewProject}>Nuevo proyecto</Btn>
        </div>
      </div>

      {/* Filters */}
      <Card className="px-4 py-3">
        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {F('Estado',     estado, setEstado, ['Todos','En arranque','En ejecución','En cierre'])}
            {F('Tipo',       tipo,   setTipo,   ['Todos','DEDICADO','SPOT'])}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {F('Vertical',    vert,   setVert,   ['Todos','Retail','Bebidas','Industrial','Portuario','Alimentos'])}
            {F('Responsable', resp,   setResp,   ['Todos','LM','EC','OL'])}
            {F('Riesgo',      riesgo, setRiesgo, ['Todos','En riesgo','Saludables'])}
          </div>
          <div className="flex items-center gap-2 pt-1.5">
            <div className="flex-1">
              <label className="relative block">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={14} /></span>
                <input value={q} onChange={e=>setQ(e.target.value)}
                  placeholder="Buscar por proyecto, cliente o ruta..."
                  className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-line focus:outline-none focus:ring-2 focus:ring-esgari-500/15 rounded-lg pl-9 pr-3 py-2 text-[12.5px] text-ink placeholder:text-ink-faint" />
              </label>
            </div>
            <span className="text-[11.5px] text-ink-faint num">{projects.length} resultado{projects.length===1?'':'s'}</span>
          </div>
        </div>
      </Card>

      {view === 'table'
        ? <ProjectsTable projects={projects} total={state.projects.length} onOpen={onOpenProject} onExport={handleExport} onClearFilters={handleClearFilters} onRowMore={handleRowMore} />
        : (projects.length === 0
            ? <EmptyState icon="Search" title="Sin resultados" sub="Ningún proyecto coincide con los filtros aplicados." action={<Btn variant="outline" size="sm" className="mt-3" onClick={handleClearFilters}>Limpiar filtros</Btn>} />
            : <ProjectsGrid  projects={projects} onOpen={onOpenProject} />)}
    </div>
  );
}

window.ViewProjects = ViewProjects;
window.ChipMulti = ChipMulti;
window.KpiBadge = KpiBadge;
window.fmtMonthly = fmtMonthly;
window.otifTone = otifTone;
window.marginTone = marginTone;
window.statusTone = statusTone;
