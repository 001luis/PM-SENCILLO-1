// View 4 — Detalle de proyecto
function ProjectMiniKPI({ k }) {
  const tones = {
    good: { bar:'#10B981', text:'text-emerald-600' },
    warn: { bar:'#F59E0B', text:'text-amber-600' },
    crit: { bar:'#EF4444', text:'text-red-600' },
    info: { bar:'#3B82F6', text:'text-blue-600' },
  };
  const t = tones[k.tone] || tones.info;
  return (
    <div className="bg-white border border-line rounded-xl shadow-card p-4 relative overflow-hidden">
      <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: t.bar }} />
      <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">{k.label}</p>
      <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{k.value}</p>
      <p className={`mt-2 text-[12px] font-medium ${t.text}`}>{k.delta}</p>
    </div>
  );
}

function MilestoneTimeline({ items }) {
  const nextIdx = items.findIndex(i => i.next);
  return (
    <div className="relative px-2">
      <div className="absolute left-2 right-2 top-[14px] h-px bg-line" />
      {nextIdx > 0 && (
        <div className="absolute left-2 top-[14px] h-px bg-esgari-700" style={{ width: `${(nextIdx / (items.length - 1)) * 100}%` }} />
      )}
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => {
          const state = it.done ? 'done' : it.next ? 'next' : 'todo';
          const ring = state==='done' ? 'bg-esgari-700 text-white' : state==='next' ? 'bg-white border-2 border-esgari-700 text-esgari-700' : 'bg-white border border-line text-ink-faint';
          return (
            <div key={i} className="flex flex-col items-center">
              <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${ring}`}>
                {state === 'done' ? <Icon name="Check" size={14} /> : <span className="w-2 h-2 rounded-full" style={{ background: state==='next' ? '#0B3D91' : '#D1D5DB' }} />}
              </div>
              <p className={`mt-2 text-[11px] font-medium ${state==='done' ? 'text-ink' : state==='next' ? 'text-esgari-700' : 'text-ink-muted'}`}>{it.label}</p>
              <p className="text-[10px] text-ink-faint mt-0.5 num">{it.date}</p>
              {state === 'next' && <span className="mt-1 px-1.5 py-0.5 rounded-full bg-esgari-50 text-esgari-700 text-[9px] font-semibold uppercase tracking-wider">Próximo</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ViewProjectDetail({ projectId, onBack }) {
  const { state, dispatch } = useApp();
  const base = MOCK.PROJECT_DETAIL; // plantilla de campos "ricos" (timeline, etc.)
  const pid = projectId || base.id;
  const isPepsi = pid === base.id;

  // 1) Buscar el proyecto en state.projects (proyectos activos / ganados).
  let real = state.projects.find(x => x.id === pid);

  // 2) Si no está, buscar la tarjeta en el pipeline (el usuario abrió desde el tablero).
  let card = null;
  if (!real && state.pipeline) {
    for (const k of Object.keys(state.pipeline)) {
      const found = (state.pipeline[k].cards || []).find(c => c.id === pid || c.projectId === pid);
      if (found) { card = { ...found, stage: state.pipeline[k].name }; break; }
    }
  }

  // 3) También buscar en las RFQ (por si se abre desde ahí).
  let rfq = null;
  if (!real && !card && state.rfqs) {
    for (const L of ['pendientes','proceso','enviadas','ganadas','perdidas']) {
      const found = (state.rfqs[L] || []).find(r => r.id === pid);
      if (found) { rfq = found; break; }
    }
  }

  // Fuente de identidad: proyecto real > tarjeta de pipeline > rfq. Solo Pepsi usa la plantilla completa.
  const src = real || card || rfq;
  const parseMonthly = (v) => {
    if (typeof v === 'number') return v;
    const m = String(v || '').match(/([\d.]+)\s*M/i); return m ? parseFloat(m[1]) : 0;
  };
  const p = isPepsi ? base : (src ? {
    ...base,
    id: pid,
    name: src.name || src.project || (src.client ? `${src.client} ${src.vertical||''}`.trim() : base.name),
    client: src.client || base.client,
    type: src.type || base.type,
    vertical: src.vertical || base.vertical,
    pm: src.pm || base.pm,
    monthly: src.monthly != null ? src.monthly : parseMonthly(src.value),
    otif: src.otif != null ? src.otif : null,
    margin: src.margin != null ? src.margin : null,
    status: src.status || (card ? card.stage : (rfq ? 'En cotización' : base.status)),
    route: src.route || src.geo || base.route,
    unit: src.unit || '—',
    // Hitos/timeline reales (vacíos para no-Pepsi; se llenan conforme avance el proyecto).
    milestones: (base.milestones || []).map(m => ({ ...m, done:false, next:false })),
    // mini-KPIs reales del proyecto (margen / OTIF / valor), no los de Pepsi.
    miniKPIs: [
      { label:'Margen real',  value: (src.margin != null ? `${src.margin}%` : 'Sin dato'), delta: src.margin != null ? (src.margin >= 13 ? 'En meta' : 'Bajo meta') : '—', tone: src.margin == null ? 'info' : src.margin >= 13 ? 'good' : src.margin >= 11 ? 'warn' : 'crit' },
      { label:'OTIF',         value: (src.otif != null ? `${src.otif}%` : 'Sin dato'),     delta: src.otif != null ? (src.otif >= 95 ? 'En meta' : 'Bajo meta') : '—',  tone: src.otif == null ? 'info' : src.otif >= 95 ? 'good' : src.otif >= 90 ? 'warn' : 'crit' },
      { label:'Valor mensual',value: (parseMonthly(src.value || src.monthly) ? `$${parseMonthly(src.value||src.monthly).toFixed(1)}M` : (src.value || '—')), delta:'MXN', tone:'info' },
    ],
    // Limpiar textos específicos de Pepsi para proyectos reales nuevos.
    summary: `Proyecto ${src.type || ''} para ${src.client || 'cliente'}${src.route ? ' · ruta ' + src.route : ''}. La ficha se completará conforme se registre la operación.`,
    contract: [
      { k:'Cliente',        v: src.client || '—' },
      { k:'Tipo',           v: src.type || '—' },
      { k:'Tipo de unidad', v: src.unit || '—' },
      { k:'Ruta',           v: src.route || src.geo || '—' },
    ],
    team: [],
    start: src.start || 'reciente',
  } : base);
  const events = state.projectEvents[pid] || [];
  const teamList = state.team[pid] || p.team.map((m, i) => ({
    id: `tm_${pid}_${i}`, who: m.who, name: m.name, role: m.role,
    group: 'ESGARI', internal: true, resp: [],
  }));
  const docList = state.documents[pid] || [];
  const [tab, setTab] = React.useState('resumen');

  const handleEdit = () => window.openModal({
    eyebrow:'Editar proyecto',
    title:p.name,
    body: ({close}) => {
      const proj = state.projects.find(x => x.id === pid) || {};
      const [name, setName] = React.useState(proj.name || p.name);
      const [client, setClient] = React.useState(proj.client || p.client);
      const [monthly, setMonthly] = React.useState(proj.monthly != null ? String(proj.monthly) : '');
      const [otif, setOtif] = React.useState(proj.otif != null ? String(proj.otif) : '');
      const [margin, setMargin] = React.useState(proj.margin != null ? String(proj.margin) : '');
      const [days, setDays] = React.useState(proj.days != null ? String(proj.days) : '');
      const [pm, setPm] = React.useState(proj.pm || 'LM');
      const [status, setStatus] = React.useState(proj.status || 'En ejecución');
      React.useEffect(() => { window.__editProj = () => ({
        name, client, pm, status,
        monthly: monthly === '' ? null : parseFloat(monthly),
        otif:    otif === '' ? null : parseFloat(otif),
        margin:  margin === '' ? null : parseFloat(margin),
        days:    days === '' ? null : parseInt(days),
      }); });
      const field = (label, v, set, ph, hint) => (
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">{label}</p>
          <input value={v} onChange={e => set(e.target.value)} placeholder={ph}
            className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          {hint && <p className="text-[10.5px] text-ink-faint mt-1">{hint}</p>}
        </div>
      );
      return (
        <div className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted mb-2">Identidad</p>
            <div className="space-y-3">
              {field('Nombre del proyecto', name, setName)}
              {field('Cliente', client, setClient)}
              <div className="grid grid-cols-2 gap-3">
                {field('Project Manager', pm, setPm, 'LM')}
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estatus</p>
                  <select value={status} onChange={e => setStatus(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                    <option>En arranque</option><option>En ejecución</option><option>En riesgo</option><option>Cerrado</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-dashed border-line">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted mb-1">Indicadores operativos</p>
            <p className="text-[11px] text-ink-faint mb-2.5">Estos números alimentan automáticamente los KPIs, el Dashboard, los Reportes y las Alertas.</p>
            <div className="grid grid-cols-2 gap-3">
              {field('OTIF (%)', otif, setOtif, '95', 'Entregas a tiempo y completas · meta ≥ 95%')}
              {field('Margen real (%)', margin, setMargin, '13', 'Rentabilidad · meta ≥ 13%')}
              {field('Valor mensual (M MXN)', monthly, setMonthly, '1.2', 'Facturación al mes')}
              {field('Días en operación', days, setDays, '60', 'Desde el arranque')}
            </div>
          </div>
        </div>
      );
    },
    confirmLabel:'Guardar cambios',
    onConfirm: () => {
      const d = window.__editProj && window.__editProj();
      if (!d) return;
      // No sobreescribir con null campos opcionales vacíos (deja el valor previo).
      const patch = {};
      Object.keys(d).forEach(k => { if (d[k] !== null && d[k] !== '' && !(typeof d[k] === 'number' && isNaN(d[k]))) patch[k] = d[k]; });
      dispatch({ type:'PROJECTS.UPDATE', id: pid, patch });
      window.showToast(`Datos de ${patch.name || p.name} actualizados`, 'success');
    },
  });

  const handleExport = () => {
    const rows = [
      { campo:'Proyecto', valor: p.name },
      { campo:'Cliente', valor: p.client },
      { campo:'Tipo', valor: p.type },
      { campo:'Status', valor: p.status },
      { campo:'Valor mensual', valor: p.monthly },
      { campo:'PM', valor: p.pm },
      { campo:'Inicio', valor: p.start },
      ...p.miniKPIs.map(k => ({ campo: k.label, valor: `${k.value} (${k.delta})` })),
    ];
    window.downloadCSV(`Proyecto_${p.name.replace(/\s+/g,'_')}.csv`, rows, ['campo','valor']);
    dispatch({ type:'HIST.ADD', h: {
      id: window.uid('h'), name: `Reporte ${p.name}`, tpl:'Proyecto',
      gen: new Date().toLocaleString('es-MX'), by:'LM', period:'actual', size:'—',
    }});
  };

  const handleMore = (anchor) => window.showDropdown(anchor, ({close}) => (
    <ul className="py-1">
      <li><button onClick={() => { close(); window.showToast(`Proyecto "${p.name}" duplicado`, 'success'); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="FolderOpen" size={13} className="text-ink-muted" /> Duplicar</button></li>
      <li><button onClick={() => { close(); window.confirmAction({ title:'Archivar proyecto', message:`Se archivará "${p.name}". Podrás restaurarlo desde Configuración → Archivados.`, confirmLabel:'Archivar', onConfirm: () => { dispatch({ type:'PROJECTS.UPDATE', id: pid, patch:{ status:'Archivado' } }); window.showToast('Proyecto archivado', 'info'); } }); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="PauseCircle" size={13} className="text-ink-muted" /> Archivar</button></li>
      <li><div className="my-1 border-t border-line" /></li>
      <li><button onClick={() => { close(); window.confirmAction({ title:'Eliminar proyecto', message:`Esta acción quita "${p.name}" de la lista. ¿Continuar?`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'PROJECTS.REMOVE', id: pid }); window.showToast('Proyecto eliminado', 'warning'); onBack && onBack(); } }); }} className="w-full text-left px-4 py-2 text-[12.5px] text-red-600 hover:bg-red-50 flex items-center gap-2"><Icon name="X" size={13} /> Eliminar proyecto</button></li>
    </ul>
  ), 220);

  const handleUploadDoc = async () => {
    const files = await window.openFilePicker({ multiple:true });
    if (!files.length) return;
    files.forEach(f => {
      dispatch({ type:'DOCS.ADD', projectId: pid, doc: {
        id: window.uid('d'), name: f.name, type: window.fileTypeFromName(f.name),
        cat: 'Otros', size: window.humanFileSize(f.size),
        author: 'LM', date: new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
      }});
    });
    window.showToast(`${files.length} archivo${files.length>1?'s':''} subido${files.length>1?'s':''}`, 'success');
  };

  const handleAddTeam = () => window.openModal({
    eyebrow:'Asignar persona',
    title:`Agregar a ${p.name}`,
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [role, setRole] = React.useState('Operaciones');
      const [group, setGroup] = React.useState('ESGARI');
      React.useEffect(() => { window.__newTm = () => ({ name, role, group }); });
      return (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre completo</p>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Carla Pérez" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Rol</p>
              <input value={role} onChange={e => setRole(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Grupo</p>
              <select value={group} onChange={e => setGroup(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {['ESGARI','Operaciones','Finanzas','Comercial','Cliente'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
        </div>
      );
    },
    confirmLabel:'Agregar',
    onConfirm: () => {
      const d = window.__newTm && window.__newTm();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      const initials = d.name.trim().split(/\s+/).map(s => s[0]).slice(0,2).join('').toUpperCase();
      dispatch({ type:'TEAM.ADD', projectId: pid, member: {
        id: window.uid('tm'), who: initials, name: d.name.trim(), role: d.role,
        group: d.group, internal: d.group !== 'Cliente', resp: [],
      }});
      window.showToast(`${d.name} agregado al equipo`, 'success');
    },
  });

  const handleRegisterEvent = () => {
    window.openModal({
      eyebrow:'Bitácora',
      title:`Registrar evento — ${p.name}`,
      body: () => {
        const [sev, setSev] = React.useState('info');
        const [text, setText] = React.useState('');
        React.useEffect(() => { window.__newEvent = { get: () => ({ sev, text }) }; });
        const sevs = [
          { id:'info', label:'Informativo', tone:'info' },
          { id:'warn', label:'Advertencia', tone:'warn' },
          { id:'crit', label:'Crítico',     tone:'crit' },
        ];
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Severidad</p>
              <div className="grid grid-cols-3 gap-2">
                {sevs.map(s => (
                  <button key={s.id} onClick={() => setSev(s.id)}
                    className={`px-3 py-2 rounded-lg border text-[12.5px] font-medium transition-colors ${sev===s.id ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted hover:bg-gray-50'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Descripción</p>
              <textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Describe el evento (ej. retraso en ruta, hallazgo del cliente, decisión operativa...)"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 resize-none" />
            </div>
          </div>
        );
      },
      confirmLabel:'Guardar evento',
      onConfirm: () => {
        const d = window.__newEvent?.get() || {};
        if (!d.text || !d.text.trim()) { window.showToast('Escribe la descripción del evento', 'warning'); return false; }
        dispatch({ type:'PROJECT_EVENT.ADD', projectId: p.id, event: {
          id: 'e' + Date.now(),
          sev: d.sev,
          who: 'LM',
          text: d.text.trim(),
          time: 'ahora',
        }});
        window.showToast('Evento registrado en bitácora', 'success');
      },
    });
  };
  const tabs = [
    { id:'resumen',     label:'Resumen' },
    { id:'rfq',         label:'RFQ' },
    { id:'cotizacion',  label:'Cotización' },
    { id:'kpis',        label:'KPIs' },
    { id:'bitacora',    label:'Bitácora' },
    { id:'incidencias', label:'Incidencias', badge:3 },
    { id:'docs',        label:'Documentos' },
    { id:'equipo',      label:'Equipo' },
  ];

  return (
    <div className="space-y-5 relative pb-20">
      {/* Back link */}
      <button onClick={onBack} className="inline-flex items-center gap-1 text-[12px] text-ink-muted hover:text-ink transition-colors">
        <Icon name="ChevronLeft" size={14} /> Volver al pipeline
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <TypeChip type={p.type} />
            <StatusChip tone="info">{p.status}</StatusChip>
            {((p.otif != null && p.otif < 90) || (p.margin != null && p.margin < 12)) && <StatusChip tone="crit">En riesgo</StatusChip>}
          </div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink">{p.name}</h1>
          <div className="mt-3 flex items-center gap-x-6 gap-y-2 flex-wrap text-[12px]">
            <div><span className="text-ink-muted">Cliente · </span><span className="font-medium text-ink">{p.client}</span></div>
            <div><span className="text-ink-muted">Vertical · </span><span className="font-medium text-ink">{p.vertical}</span></div>
            <div><span className="text-ink-muted">Inicio · </span><span className="font-medium text-ink num">{p.start}</span></div>
            <div><span className="text-ink-muted">Valor mensual · </span><span className="font-semibold text-ink num">{typeof p.monthly === 'number' ? `$${p.monthly.toFixed(1)}M` : p.monthly}</span></div>
            <div><span className="text-ink-muted">PM · </span><span className="font-medium text-ink inline-flex items-center gap-1.5"><Avatar initials="LM" size={18} />{p.pm}</span></div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Btn variant="outline" size="md" icon="Pencil" onClick={handleEdit}>Editar</Btn>
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Exportar reporte</Btn>
          <button onClick={(e) => handleMore(e.currentTarget)}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors">
            <Icon name="MoreHorizontal" size={16} />
          </button>
        </div>
      </div>

      <Tabs items={tabs} active={tab} onChange={setTab} />

      {tab === 'resumen' && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            {/* Col 1: mini-KPIs */}
            <div className="space-y-3">
              {p.miniKPIs.map((k, i) => <ProjectMiniKPI key={i} k={k} />)}
            </div>

            {/* Col 2: Resumen */}
            <Card>
              <CardHeader title="Resumen del proyecto" subtitle="Contrato y operación" />
              <div className="px-5 pb-5 space-y-4">
                <p className="text-[13px] leading-relaxed text-ink-muted" style={{textWrap:'pretty'}}>{p.summary}</p>
                <div className="grid grid-cols-1 gap-2.5 pt-1 border-t border-line pt-3">
                  {p.contract.map((row, i) => (
                    <div key={i} className="flex items-start justify-between gap-3 text-[12.5px]">
                      <span className="text-ink-muted shrink-0">{row.k}</span>
                      <span className="text-ink text-right font-medium">{row.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Col 3: Equipo */}
            <Card>
              <CardHeader title="Equipo del proyecto" subtitle={`${teamList.length} personas asignadas`} action={<Btn variant="ghost" size="sm" icon="UserPlus" onClick={handleAddTeam}>Agregar</Btn>} />
              <ul className="px-5 pb-5 space-y-3">
                {teamList.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar initials={m.who} size={34} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-ink truncate">{m.name}</p>
                      <p className="text-[11.5px] text-ink-muted truncate">{m.role}</p>
                    </div>
                    <IconBtn title="Quitar" onClick={() => window.confirmAction({ title:'Quitar del equipo', message:`Se quitará a ${m.name} del proyecto.`, confirmLabel:'Quitar', danger:true, onConfirm: () => { dispatch({ type:'TEAM.REMOVE', projectId: pid, id: m.id }); window.showToast(`${m.name} removido del equipo`, 'info'); } })}><Icon name="X" size={13} /></IconBtn>
                  </li>
                ))}
                {teamList.length > 5 && (
                  <li><button onClick={() => setTab('equipo')} className="w-full text-[12px] font-medium text-esgari-700 hover:underline text-left">Ver los {teamList.length - 5} más en la pestaña Equipo →</button></li>
                )}
              </ul>
            </Card>
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader
              title="Hitos del proyecto"
              subtitle="Contrato a 12 meses · 3 hitos completados · 1 próximo"
              action={<Btn variant="ghost" size="sm" icon="Calendar" onClick={() => window.showToast('Vista de calendario próximamente', 'info')}>Ver calendario</Btn>}
            />
            <div className="px-2 pb-6 pt-2">
              <MilestoneTimeline items={p.hitos} />
            </div>
          </Card>

          {/* Bitácora preview */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="col-span-2">
              <CardHeader
                title="Bitácora reciente"
                subtitle={`${events.length} eventos registrados`}
                action={<Btn variant="ghost" size="sm" onClick={() => setTab('bitacora')}>Ver bitácora completa</Btn>}
              />
              <ul className="px-5 pb-5 space-y-3">
                {events.length === 0 && <li className="py-6 text-center text-[12.5px] text-ink-muted">Aún no hay eventos · usa <span className="font-semibold text-ink">+ Registrar evento</span> para agregar el primero.</li>}
                {events.slice(0,4).map(e => {
                  const dot = { crit:'#EF4444', warn:'#F59E0B', info:'#3B82F6' }[e.sev];
                  return (
                    <li key={e.id} className="flex items-start gap-3 pb-3 border-b border-line last:border-0 last:pb-0">
                      <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />
                      <Avatar initials={e.who} size={24} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] text-ink leading-snug">{e.text}</p>
                        <p className="text-[11px] text-ink-faint mt-0.5">{e.time}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Documentos" subtitle={`${docList.length} archivo${docList.length===1?'':'s'} en el proyecto`} action={<Btn variant="ghost" size="sm" icon="Plus" onClick={handleUploadDoc}>Subir</Btn>} />
              <ul className="px-5 pb-5 space-y-2">
                {docList.length === 0 && (
                  <li className="py-4 text-center text-[12px] text-ink-muted">Sin documentos. Usa <span className="font-semibold text-ink">+ Subir</span> para agregar.</li>
                )}
                {docList.slice(0, 4).map((d) => {
                  const ts = ({ PDF:{bg:'#FEE2E2',fg:'#B91C1C'}, XLSX:{bg:'#D1FAE5',fg:'#065F46'}, DOCX:{bg:'#DBEAFE',fg:'#1E40AF'}, IMG:{bg:'#F3E8FF',fg:'#6B21A8'} })[d.type] || {bg:'#E5E7EB',fg:'#374151'};
                  return (
                    <li key={d.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <span className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 text-[9px] font-bold mono" style={{ background: ts.bg, color: ts.fg }}>{d.type}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12.5px] font-medium text-ink truncate">{d.name}</p>
                        <p className="text-[11px] text-ink-faint">{d.size} · {d.date}</p>
                      </div>
                      <IconBtn title="Descargar" onClick={() => window.showToast(`Descargando ${d.name}`, 'info')}><Icon name="Download" size={13} /></IconBtn>
                    </li>
                  );
                })}
                {docList.length > 4 && (
                  <li><button onClick={() => setTab('docs')} className="w-full text-[12px] font-medium text-esgari-700 hover:underline text-left">Ver los {docList.length - 4} restantes →</button></li>
                )}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {tab !== 'resumen' && (
        <div>
          {tab === 'rfq'         && <TabRFQ projectId={pid} project={p} onEdit={handleEdit} />}
          {tab === 'cotizacion'  && <TabCotizacion projectId={pid} project={p} />}
          {tab === 'kpis'        && <TabKPIs projectId={pid} project={p} />}
          {tab === 'bitacora'    && <TabBitacora projectId={pid} events={events} />}
          {tab === 'incidencias' && <TabIncidencias projectId={pid} />}
          {tab === 'docs'        && <TabDocumentos projectId={pid} />}
          {tab === 'equipo'      && <TabEquipo projectId={pid} teamList={teamList} />}
        </div>
      )}

      {/* Floating action */}
      <button onClick={handleRegisterEvent} className="fixed bottom-6 right-6 z-20 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-esgari-700 hover:bg-esgari-800 text-white text-[13px] font-medium shadow-pop transition-colors">
        <Icon name="Plus" size={16} /> Registrar evento
      </button>
    </div>
  );
}

window.ViewProjectDetail = ViewProjectDetail;
