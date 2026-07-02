// View — Clientes
function ClientCard({ c, onOpen, onEdit, onRemove }) {
  const handleMore = (e) => {
    e.stopPropagation();
    window.showDropdown(e.currentTarget, ({close}) => (
      <ul className="py-1">
        <li><button onClick={() => { close(); onEdit(c); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="Pencil" size={13} className="text-ink-muted" /> Editar</button></li>
        <li><div className="my-1 border-t border-line" /></li>
        <li><button onClick={() => { close(); onRemove(c); }} className="w-full text-left px-4 py-2 text-[12.5px] text-red-600 hover:bg-red-50 flex items-center gap-2"><Icon name="X" size={13} /> Eliminar</button></li>
      </ul>
    ), 200);
  };
  return (
    <div
      role="button" tabIndex={0}
      onClick={() => onOpen && onOpen(c)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen && onOpen(c); } }}
      className="text-left cursor-pointer"
    >
      <Card className="p-5 hover:shadow-pop hover:border-gray-300 transition-all duration-150">
        <div className="flex items-start gap-3">
          <ClientAvatar name={c.short} size={48} />
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-ink truncate">{c.name}</p>
            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              <StatusChip tone="info" dot={false}>{c.vertical}</StatusChip>
              <span className="text-[11px] text-ink-faint">Último contacto {c.lastContact}</span>
            </div>
          </div>
          <span onClick={e => e.stopPropagation()}>
            <button onClick={handleMore} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors">
              <Icon name="MoreHorizontal" size={14} />
            </button>
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3 mt-4 pt-4 border-t border-line">
          <div>
            <p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Proyectos</p>
            <p className="text-[16px] font-bold text-ink num leading-none mt-1">{c.projects}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Fact. mensual</p>
            <p className="text-[16px] font-bold text-ink num leading-none mt-1">${c.monthly.toFixed(1)}M</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">NPS</p>
            <p className={`text-[16px] font-bold num leading-none mt-1 ${c.nps >= 8 ? 'text-emerald-600' : c.nps >= 7.5 ? 'text-amber-600' : 'text-red-600'}`}>{c.nps.toFixed(1)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Margen</p>
            <p className={`text-[16px] font-bold num leading-none mt-1 ${c.margin >= 13 ? 'text-emerald-600' : c.margin >= 11 ? 'text-amber-600' : 'text-red-600'}`}>{c.margin.toFixed(1)}%</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-line text-[12px]">
          <div className="flex items-center gap-1.5">
            <span className="text-ink-muted">Ejecutivo</span>
            <Avatar initials={c.exec} size={20} />
            <span className="text-ink font-medium">{c.exec === 'OS' ? 'Oliver' : c.exec === 'EC' ? 'Erika' : 'Octavio'}</span>
          </div>
          <span className="font-medium text-esgari-700">Ver perfil →</span>
        </div>
      </Card>
    </div>
  );
}

function ClientDrawer({ client, onClose }) {
  const { state } = useApp();
  const [tab, setTab] = React.useState('resumen');
  if (!client) return null;
  const projects = state.projects.filter(p => p.client === client.short);
  const tabs = [
    { id:'resumen',  label:'Resumen' },
    { id:'projs',    label:'Proyectos',  badge:projects.length },
    { id:'cot',      label:'Cotizaciones' },
    { id:'contacts', label:'Contactos' },
    { id:'opps',     label:'Oportunidades', badge:2 },
  ];

  return (
    <div className="fixed inset-0 z-[80] flex justify-end animate-[fadeIn_.15s_ease-out]" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" />
      <div onClick={e => e.stopPropagation()} className="relative bg-white w-[640px] max-w-[95vw] h-full shadow-pop border-l border-line flex flex-col">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-line">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ClientAvatar name={client.short} size={56} />
              <div className="min-w-0">
                <h2 className="text-[20px] font-semibold tracking-tight text-ink truncate">{client.name}</h2>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <StatusChip tone="info" dot={false}>{client.vertical}</StatusChip>
                  <span className="text-[12px] text-ink-muted">Ejecutivo: <span className="text-ink font-medium">{client.exec}</span></span>
                </div>
              </div>
            </div>
            <IconBtn title="Cerrar" onClick={onClose}><Icon name="X" size={16} /></IconBtn>
          </div>

          <div className="grid grid-cols-4 gap-3 mt-4">
            <div><p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Proyectos</p><p className="text-[18px] font-bold text-ink num">{client.projects}</p></div>
            <div><p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Fact. mensual</p><p className="text-[18px] font-bold text-ink num">${client.monthly.toFixed(1)}M</p></div>
            <div><p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">NPS</p><p className="text-[18px] font-bold text-ink num">{client.nps.toFixed(1)}</p></div>
            <div><p className="text-[10px] uppercase tracking-wider font-medium text-ink-faint">Margen prom.</p><p className="text-[18px] font-bold text-ink num">{client.margin.toFixed(1)}%</p></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-2 border-b border-line">
          <Tabs items={tabs} active={tab} onChange={setTab} />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin space-y-4">
          {tab === 'resumen' && (
            <>
              <Card className="p-4">
                <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2.5">Información comercial</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px]">
                  <div className="flex justify-between"><span className="text-ink-muted">Razón social</span><span className="text-ink font-medium">{client.name} S.A. de C.V.</span></div>
                  <div className="flex justify-between"><span className="text-ink-muted">Vertical</span><span className="text-ink font-medium">{client.vertical}</span></div>
                  <div className="flex justify-between"><span className="text-ink-muted">Antigüedad</span><span className="text-ink font-medium num">3 años, 4 meses</span></div>
                  <div className="flex justify-between"><span className="text-ink-muted">Modelo de pago</span><span className="text-ink font-medium">30 días neto</span></div>
                  <div className="flex justify-between"><span className="text-ink-muted">Vol. anual</span><span className="text-ink font-medium num">${(client.monthly * 12).toFixed(1)}M MXN</span></div>
                  <div className="flex justify-between"><span className="text-ink-muted">Renovación</span><span className="text-ink font-medium num">15 Nov 2026</span></div>
                </div>
              </Card>
              <Card className="p-4">
                <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2.5">Salud del cliente</p>
                <div className="space-y-2">
                  {[
                    { l:'OTIF promedio',    v:'94%', tone:'good' },
                    { l:'Cumplimiento SLA', v:'97%', tone:'good' },
                    { l:'Cobranza prom.',   v:'38 d', tone:'good' },
                    { l:'Tickets abiertos', v:'2',  tone:'warn' },
                  ].map((r,i)=>(
                    <div key={i} className="flex items-center justify-between text-[12.5px]">
                      <span className="text-ink-muted">{r.l}</span>
                      <KpiBadge v={r.v} tone={r.tone} />
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {tab === 'projs' && (
            <Card>
              <ul className="divide-y divide-line">
                {projects.length === 0 && <li className="p-6 text-center text-[12.5px] text-ink-muted">Este cliente no tiene proyectos en operación.</li>}
                {projects.map(p => (
                  <li key={p.id} className="px-4 py-3 flex items-center gap-3">
                    <TypeChip type={p.type} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-ink truncate">{p.name}</p>
                      <p className="text-[11.5px] text-ink-muted">{p.vertical} · inicio {p.start}</p>
                    </div>
                    <KpiBadge v={`${p.otif}%`} tone={otifTone(p.otif)} />
                    <KpiBadge v={`${p.margin.toFixed(1)}%`} tone={marginTone(p.margin)} />
                    <span className="num font-semibold text-ink text-[13px]">{fmtMonthly(p.monthly)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {tab === 'cot' && (
            <Card className="p-6 text-center text-[12.5px] text-ink-muted">
              <Icon name="FileText" size={24} className="text-ink-faint mx-auto" />
              <p className="mt-3 text-[13.5px] text-ink font-medium">8 cotizaciones históricas</p>
              <p className="mt-1">4 ganadas · 3 perdidas · 1 en negociación · win-rate 50%</p>
            </Card>
          )}

          {tab === 'contacts' && (
            <Card>
              <ul className="divide-y divide-line">
                {[
                  { who:'GS', name:'Gabriela Soto', role:'Gerente de logística', email:'g.soto@cliente.com', phone:'+52 55 5550 0100' },
                  { who:'MH', name:'Mario Hinojosa', role:'Coordinador embarques', email:'m.hinojosa@cliente.com', phone:'+52 998 555 0123' },
                ].map(c => (
                  <li key={c.who} className="px-4 py-3 flex items-center gap-3">
                    <Avatar initials={c.who} size={32} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-ink">{c.name}</p>
                      <p className="text-[11.5px] text-ink-muted">{c.role}</p>
                    </div>
                    <div className="text-right text-[11.5px] mono text-ink-muted">{c.email}<br/>{c.phone}</div>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {tab === 'opps' && (
            <Card className="p-6 text-center text-[12.5px] text-ink-muted">
              <Icon name="Zap" size={24} className="text-ink-faint mx-auto" />
              <p className="mt-3 text-[13.5px] text-ink font-medium">2 oportunidades abiertas</p>
              <p className="mt-1">Renovación contrato 2027 · Expansión ruta Bajío</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ViewClients() {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = React.useState('Todos');
  const [drawer, setDrawer] = React.useState(null);
  const verticals = ['Todos','Retail','Bebidas','Industrial','Portuario','Alimentos'];

  // Clientes derivados desde el selector compartido (misma fuente en toda la plataforma).
  const derivedClients = window.selectClients ? window.selectClients(state) : (state.clients || []);

  const clients = derivedClients.filter(c => filter === 'Todos' || c.vertical === filter);
  const total = derivedClients.reduce((a,c) => a + (c.monthly || 0), 0);
  const withNps = derivedClients.filter(c => c.nps > 0);
  const avgNps = withNps.length ? (withNps.reduce((a,c) => a + c.nps, 0) / withNps.length).toFixed(1) : '—';

  const handleEdit = (c) => window.openModal({
    eyebrow:'Editar cliente',
    title: c.name,
    body: ({close}) => {
      const [name, setName] = React.useState(c.name);
      const [short, setShort] = React.useState(c.short);
      const [vertical, setVertical] = React.useState(c.vertical);
      const [exec, setExec] = React.useState(c.exec);
      React.useEffect(() => { window.__editCli = () => ({ name, short, vertical, exec }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Razón social</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre comercial</p>
              <input value={short} onChange={e=>setShort(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Vertical</p>
              <select value={vertical} onChange={e=>setVertical(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {['Retail','Bebidas','Industrial','Portuario','Alimentos','Farma','Automotriz'].map(v => <option key={v}>{v}</option>)}
              </select></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Ejecutivo</p>
              <input value={exec} onChange={e=>setExec(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editCli && window.__editCli();
      if (!d) return;
      dispatch({ type:'CLIENTS.UPDATE', short: c.short, patch: d });
      window.showToast(`"${d.name}" actualizado`, 'success');
    },
  });

  const handleRemove = (c) => window.confirmAction({
    title:'Eliminar cliente', message:`Se ocultará "${c.name}" de la lista. Si vuelve a aparecer en una cotización futura, se mostrará de nuevo.`,
    confirmLabel:'Eliminar', danger:true,
    onConfirm: () => { dispatch({ type:'CLIENTS.REMOVE', short: c.short || c.name }); window.showToast('Cliente eliminado', 'info'); }
  });

  const handleExport = () => window.downloadCSV('Clientes.csv', derivedClients, ['name','short','vertical','projects','monthly','margin','exec','lastContact']);

  const handleNew = () => window.openModal({
    eyebrow:'Nuevo cliente',
    title:'Registrar nuevo cliente',
    body: () => {
      const [n, setN] = React.useState('');
      const [s, setS] = React.useState('');
      const [v, setV] = React.useState('Retail');
      React.useEffect(() => { window.__newClient2 = { get: () => ({ n, s, v }) }; });
      return (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Razón social</p>
            <input value={n} onChange={e=>setN(e.target.value)} placeholder="Ej. Distribuidora del Sur S.A. de C.V." className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre comercial</p>
              <input value={s} onChange={e=>setS(e.target.value)} placeholder="Ej. DistriSur" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Vertical</p>
              <select value={v} onChange={e=>setV(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {['Retail','Bebidas','Industrial','Portuario','Alimentos'].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
          </div>
          <p className="text-[11px] text-ink-faint">El cliente quedará disponible para nuevas solicitudes RFQ.</p>
        </div>
      );
    },
    confirmLabel:'Crear cliente',
    onConfirm: () => {
      const d = window.__newClient2?.get() || {};
      if (!d.n || !d.s) { window.showToast('Completa razón social y nombre comercial', 'warning'); return false; }
      dispatch({ type:'CLIENTS.ADD', c: {
        name: d.n, short: d.s, vertical: d.v, projects: 0, monthly: 0, nps: 8.0, margin: 0,
        exec:'EC', lastContact:'ahora',
      }});
      window.showToast(`Cliente "${d.s}" registrado`, 'success');
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Clientes</h1>
          <p className="text-[13px] text-ink-muted mt-1 num">
            <span className="text-ink font-medium">{derivedClients.length}</span> clientes activos · <span className="text-ink font-medium">${total.toFixed(1)}M MXN</span> facturación mensual
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Exportar</Btn>
          <Btn variant="primary" size="md" icon="Plus" onClick={handleNew}>Nuevo cliente</Btn>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Clientes activos</p><p className="mt-2 text-[24px] font-bold tracking-tight text-ink num leading-none">{derivedClients.length}</p><p className="mt-2 text-[12px] text-emerald-600 font-medium">↑ 2 vs. trimestre anterior</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Facturación mensual</p><p className="mt-2 text-[24px] font-bold tracking-tight text-ink num leading-none">${total.toFixed(1)}M</p><p className="mt-2 text-[12px] text-emerald-600 font-medium">↑ 8% vs. mes ant.</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">NPS promedio</p><p className="mt-2 text-[24px] font-bold tracking-tight text-ink num leading-none">{avgNps} / 10</p><p className="mt-2 text-[12px] text-emerald-600 font-medium">↑ 0.3 pts vs. trim. ant.</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Renovación &lt; 90 días</p><p className="mt-2 text-[24px] font-bold tracking-tight text-ink num leading-none">3</p><p className="mt-2 text-[12px] text-amber-600 font-medium">requieren acción</p></Card>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {verticals.map(v => <FilterChip key={v} active={filter === v} onClick={() => setFilter(v)}>{v}</FilterChip>)}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {clients.length === 0
          ? <div className="col-span-2"><EmptyState icon="Search" title="Sin clientes en este filtro" sub="Prueba con otra vertical o crea un cliente nuevo." action={<Btn variant="outline" size="sm" className="mt-3" onClick={() => setFilter('Todos')}>Limpiar filtros</Btn>} /></div>
          : clients.map(c => <ClientCard key={c.short} c={c} onOpen={setDrawer} onEdit={handleEdit} onRemove={handleRemove} />)
        }
      </div>

      <ClientDrawer client={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}

window.ViewClients = ViewClients;
