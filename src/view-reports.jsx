// View — Reportes
const TEMPLATES = [
  { id:'t1', name:'Reporte ejecutivo semanal',     desc:'Resumen para dirección con KPIs, proyectos en riesgo y próximos hitos', source:'KPIs + Alertas de proyectos', freq:'Semanal', format:'PDF',          recipients:['RA','AM'], icon:'TrendingUp',  tone:'good' },
  { id:'t2', name:'Rentabilidad por proyecto',     desc:'Análisis de margen real vs. cotizado por proyecto',                       source:'OTIF, margen y valor de cada proyecto', freq:'Mensual', format:'Excel + PDF',  recipients:['OL','LM'], icon:'DollarSign',  tone:'info' },
  { id:'t3', name:'Reporte operativo por cliente', desc:'Performance personalizado para enviar al cliente',                         source:'Clientes derivados de RFQ + proyectos', freq:'Mensual', format:'PDF brandeado', recipients:['cliente'],icon:'Users',       tone:'warn' },
  { id:'t4', name:'Incidencias y SLA',             desc:'Detalle de incidencias y cumplimiento de SLA',                              source:'Incidencias registradas por proyecto', freq:'Semanal', format:'Excel',        recipients:['EM','LM'], icon:'AlertTriangle',tone:'crit' },
  { id:'t5', name:'Pipeline comercial',            desc:'Estado del pipeline, cotizaciones pendientes, valor proyectado',           source:'Tarjetas del pipeline + RFQ', freq:'Semanal', format:'PDF',          recipients:['OS','AM'], icon:'Kanban',      tone:'info' },
  { id:'t6', name:'Cierre mensual integral',       desc:'Reporte 360° del mes con todos los KPIs y proyectos',                       source:'Todos los proyectos, KPIs y alertas', freq:'Mensual', format:'PDF',          recipients:['RA','AM','LM','EM','OL'], icon:'FileText', tone:'good' },
];

const TPL_TONE = {
  good: { bg:'#DCFCE7', fg:'#166534' },
  warn: { bg:'#FEF3C7', fg:'#92400E' },
  crit: { bg:'#FEE2E2', fg:'#991B1B' },
  info: { bg:'#DBEAFE', fg:'#1E40AF' },
};

function TemplateCard({ t, onGenerate, onSchedule }) {
  const tone = TPL_TONE[t.tone];
  return (
    <Card className="p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="inline-flex w-10 h-10 rounded-lg items-center justify-center shrink-0" style={{ background:tone.bg, color:tone.fg }}>
          <Icon name={t.icon} size={18} />
        </span>
        <IconBtn title="Más"><Icon name="MoreHorizontal" size={14} /></IconBtn>
      </div>
      <p className="text-[14px] font-semibold text-ink">{t.name}</p>
      <p className="text-[12px] text-ink-muted mt-1 leading-snug flex-1" style={{textWrap:'pretty'}}>{t.desc}</p>
      {t.source && (
        <p className="text-[10.5px] text-ink-faint mt-2 flex items-center gap-1">
          <Icon name="Database" size={11} className="shrink-0" /> Fuente: {t.source}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5 mt-3">
        <StatusChip tone="info" dot={false}>{t.freq}</StatusChip>
        <StatusChip tone="muted" dot={false}>{t.format}</StatusChip>
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
          <Icon name="Users" size={11} />
          <span className="num">{t.recipients.length}</span>
        </span>
      </div>
      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-line">
        <Btn variant="primary" size="sm" icon="Zap" className="flex-1 justify-center" onClick={() => onGenerate(t)}>Generar ahora</Btn>
        <Btn variant="outline" size="sm" icon="Calendar" onClick={() => onSchedule(t)}>Programar</Btn>
      </div>
    </Card>
  );
}

const SCHEDULED = [
  { id:'s1', name:'Ejecutivo semanal',          tpl:'Reporte ejecutivo semanal', next:'Lunes 8:00 AM',     freq:'Semanal',      recipients:['RA','AM'],  on:true },
];

function ScheduledList() {
  const { state, dispatch } = useApp();
  const list = state.scheduledReports;

  const handleEdit = (s) => window.openModal({
    eyebrow:'Programación',
    title: s.name,
    body: ({close}) => {
      const [name, setName] = React.useState(s.name);
      const [freq, setFreq] = React.useState(s.freq);
      const [next, setNext] = React.useState(s.next);
      React.useEffect(() => { window.__editSched = () => ({ name, freq, next }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Frecuencia</p>
              <select value={freq} onChange={e=>setFreq(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                <option>Diaria</option><option>Semanal</option><option>Quincenal</option><option>Mensual</option><option>Trimestral</option>
              </select></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Próxima ejecución</p>
              <input value={next} onChange={e=>setNext(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editSched && window.__editSched();
      if (!d) return;
      dispatch({ type:'SCHED.UPDATE', id: s.id, patch: d });
      window.showToast('Programación actualizada', 'success');
    },
  });

  if (!list.length) return <EmptyState icon="Calendar" title="Sin reportes programados" sub="Programa una plantilla para entregarla automáticamente." />;

  return (
    <div className="space-y-3">
      {list.map(s => (
        <Card key={s.id} className="p-4 flex items-center gap-4">
          <span className={`inline-flex w-10 h-10 rounded-lg items-center justify-center shrink-0 ${s.on ? 'bg-esgari-50 text-esgari-700' : 'bg-gray-100 text-ink-faint'}`}>
            <Icon name="Calendar" size={18} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[13.5px] font-semibold text-ink truncate">{s.name}</p>
            <p className="text-[12px] text-ink-muted mt-0.5">Plantilla: {s.tpl}</p>
            <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-ink-muted">
              <span className="inline-flex items-center gap-1"><Icon name="Clock" size={11} className="text-ink-faint" /> Próxima: <span className="text-ink font-medium num">{s.next}</span></span>
              <span className="text-ink-faint">·</span>
              <StatusChip tone="muted" dot={false}>{s.freq}</StatusChip>
            </div>
          </div>
          <div className="flex items-center -space-x-1.5">
            {s.recipients.map(r => <Avatar key={r} initials={r} size={24} ring />)}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => dispatch({ type:'SCHED.TOGGLE', id: s.id })} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${s.on ? 'bg-esgari-700' : 'bg-gray-300'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${s.on ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
            <Btn variant="outline" size="sm" onClick={() => handleEdit(s)}>Editar</Btn>
            <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar programación', message:`Se eliminará "${s.name}".`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'SCHED.REMOVE', id: s.id }); window.showToast('Programación eliminada', 'info'); } })}><Icon name="X" size={14} /></IconBtn>
          </div>
        </Card>
      ))}
    </div>
  );
}

const HISTORY = [
  { name:'Ejecutivo semanal · 12 may',       tpl:'Ejecutivo semanal',     gen:'12 may · 8:02 AM',  by:'Sistema', period:'05 may–11 may', size:'2.4 MB' },
  { name:'Rentabilidad abril',                tpl:'Rentabilidad',          gen:'01 may · 9:14 AM',  by:'OL',      period:'Abril 2026',     size:'1.8 MB' },
  { name:'Pipeline 09 may',                   tpl:'Pipeline',              gen:'09 may · 5:00 PM',  by:'Sistema', period:'Semana 19',      size:'960 KB' },
  { name:'Incidencias Pepsi · semana 18',     tpl:'Incidencias y SLA',     gen:'05 may · 4:38 PM',  by:'EM',      period:'27 abr–03 may',  size:'1.2 MB' },
  { name:'Ejecutivo semanal · 05 may',       tpl:'Ejecutivo semanal',     gen:'05 may · 8:01 AM',  by:'Sistema', period:'28 abr–04 may',  size:'2.3 MB' },
  { name:'Cliente Bimbo · abril',             tpl:'Operativo por cliente', gen:'02 may · 11:24 AM', by:'LM',      period:'Abril 2026',     size:'1.5 MB' },
  { name:'Cierre integral abril',             tpl:'Cierre mensual',        gen:'02 may · 5:15 PM',  by:'LM',      period:'Abril 2026',     size:'5.8 MB' },
  { name:'Pipeline 02 may',                   tpl:'Pipeline',              gen:'02 may · 5:00 PM',  by:'Sistema', period:'Semana 18',      size:'910 KB' },
  { name:'Cliente Walmart · abril',           tpl:'Operativo por cliente', gen:'02 may · 10:48 AM', by:'EC',      period:'Abril 2026',     size:'1.6 MB' },
  { name:'Ejecutivo semanal · 28 abr',       tpl:'Ejecutivo semanal',     gen:'28 abr · 8:00 AM',  by:'Sistema', period:'21–27 abr',      size:'2.2 MB' },
];

function HistoryTable() {
  const { state } = useApp();
  const list = state.reportHistory;
  return (
    <Card>
      <CardHeader title="Últimos reportes generados" subtitle={`${list.length} archivos en el historial`} action={<Btn variant="outline" size="sm" icon="Download" onClick={() => window.downloadCSV('Historial_reportes.csv', list, ['name','tpl','gen','by','period','size'])}>Exportar</Btn>} />
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50/60">
            <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-2.5 font-medium">Reporte</th>
              <th className="px-3 py-2.5 font-medium">Plantilla</th>
              <th className="px-3 py-2.5 font-medium">Generado</th>
              <th className="px-3 py-2.5 font-medium">Por</th>
              <th className="px-3 py-2.5 font-medium">Periodo</th>
              <th className="px-3 py-2.5 font-medium text-right">Tamaño</th>
              <th className="px-5 py-2.5 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan="7" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">Aún no se han generado reportes. Usa "Generar ahora" en cualquier plantilla.</td></tr>
            )}
            {list.map((h) => (
              <tr key={h.id} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-9 rounded flex items-center justify-center text-[10px] font-bold mono shrink-0" style={{ background:'#FEE2E2', color:'#B91C1C' }}>PDF</span>
                    <span className="font-medium text-ink">{h.name}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-ink-muted">{h.tpl}</td>
                <td className="px-3 py-3 num text-ink-muted whitespace-nowrap">{h.gen}</td>
                <td className="px-3 py-3">{h.by === 'Sistema' ? <StatusChip tone="muted" dot={false}>Sistema</StatusChip> : <Avatar initials={h.by} size={22} />}</td>
                <td className="px-3 py-3 text-ink-muted whitespace-nowrap num">{h.period}</td>
                <td className="px-3 py-3 text-right text-ink-muted num">{h.size}</td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <IconBtn title="Descargar" onClick={() => window.showToast(`Descargando ${h.name}`, 'info')}><Icon name="Download" size={14} /></IconBtn>
                    <IconBtn title="Reenviar" onClick={() => window.showToast(`Reenviando ${h.name}`, 'info')}><Icon name="ArrowUpRight" size={14} /></IconBtn>
                    <IconBtn title="Ver" onClick={() => window.showToast(`Abriendo ${h.name}`, 'info')}><Icon name="MoreHorizontal" size={14} /></IconBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ViewReports() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = React.useState('plantillas');
  const tabs = [
    { id:'plantillas',  label:'Plantillas',  badge:TEMPLATES.length },
    { id:'programados', label:'Programados', badge:state.scheduledReports.length },
    { id:'historial',   label:'Historial',   badge:state.reportHistory.length },
  ];

  const realGenerate = (t) => {
    // Build CSV per template
    const today = new Date().toLocaleString('es-MX');
    const filename = `${t.name.replace(/\s+/g,'_')}.csv`;
    let rows = [];
    if (/pipeline/i.test(t.name)) {
      Object.values(state.pipeline).forEach(col => col.cards.forEach(c => rows.push({
        etapa: col.name, proyecto: c.name, cliente: c.client, tipo: c.type, valor: c.value, días: c.days, pm: c.pm,
      })));
    } else if (/rentabilidad/i.test(t.name)) {
      rows = state.projects.map(p => ({ proyecto:p.name, cliente:p.client, otif:p.otif, margen:p.margin, mensual:p.monthly, días:p.days, pm:p.pm }));
    } else if (/incidencia|sla/i.test(t.name)) {
      Object.keys(state.incidents).forEach(pid => state.incidents[pid].forEach(i => rows.push({ proyecto: pid, ...i })));
    } else if (/cliente/i.test(t.name)) {
      rows = (window.selectClients ? window.selectClients(state) : state.clients).map(c => ({ cliente: c.name, vertical: c.vertical, proyectos: c.projects, mensual: c.monthly, margen: c.margin, ejecutivo: c.exec }));
    } else {
      // Reporte ejecutivo / cierre mensual — KPIs + proyectos en riesgo (alertas reales)
      const liveAlerts = window.selectAlerts ? window.selectAlerts(state) : [];
      rows = [
        ...state.kpis.map(k => ({ sección:'KPI', nombre: k.name, valor: k.value, meta: k.goal, estado: k.status })),
        ...liveAlerts.map(a => ({ sección:'Alerta', nombre: a.title, valor: a.project, meta: a.client, estado: a.sev })),
      ];
    }
    window.downloadCSV(filename, rows);
    dispatch({ type:'HIST.ADD', h: {
      id: window.uid('h'), name: t.name, tpl: t.name, gen: today, by:'LM',
      period:'actual', size: window.humanFileSize((JSON.stringify(rows).length) || 0),
    }});
  };

  const handleSchedule = (t) => window.openModal({
    eyebrow:'Programar',
    title: `Programar "${t.name}"`,
    body: ({close}) => {
      const [name, setName] = React.useState(t.name);
      const [freq, setFreq] = React.useState(t.freq);
      const [next, setNext] = React.useState('Lunes 8:00 AM');
      React.useEffect(() => { window.__newSched = () => ({ name, freq, next }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Frecuencia</p>
              <select value={freq} onChange={e=>setFreq(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                <option>Diaria</option><option>Semanal</option><option>Quincenal</option><option>Mensual</option><option>Trimestral</option>
              </select></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Próxima</p>
              <input value={next} onChange={e=>setNext(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
        </div>
      );
    },
    confirmLabel:'Programar',
    onConfirm: () => {
      const d = window.__newSched && window.__newSched();
      if (!d) return;
      dispatch({ type:'SCHED.ADD', s: { id: window.uid('s'), name: d.name, tpl: t.name, next: d.next, freq: d.freq, recipients: t.recipients, on: true } });
      window.showToast(`"${d.name}" programado`, 'success');
      setTab('programados');
    },
  });

  const handleCreateCustom = () => window.openModal({
    eyebrow:'Reporte',
    title:'Crear reporte personalizado',
    subtitle:'Genera y descarga un reporte ad-hoc',
    body: ({close}) => {
      const [name, setName] = React.useState('Reporte personalizado');
      const [kind, setKind] = React.useState('pipeline');
      React.useEffect(() => { window.__customRpt = () => ({ name, kind }); });
      const kinds = [
        { id:'pipeline',    label:'Pipeline' },
        { id:'rentab',      label:'Rentabilidad' },
        { id:'incidentes',  label:'Incidencias' },
        { id:'cliente',     label:'Cliente' },
        { id:'ejecutivo',   label:'Ejecutivo' },
      ];
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo</p>
            <div className="grid grid-cols-5 gap-2">
              {kinds.map(k => <button key={k.id} onClick={() => setKind(k.id)} className={`px-2 py-2 rounded-lg border text-[11.5px] font-medium ${kind===k.id ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted'}`}>{k.label}</button>)}
            </div></div>
        </div>
      );
    },
    confirmLabel:'Generar',
    onConfirm: () => {
      const d = window.__customRpt && window.__customRpt();
      if (!d) return;
      realGenerate({ name: d.name, recipients: ['LM'], freq:'Manual' });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Reportes</h1>
          <p className="text-[13px] text-ink-muted mt-1">Genera, programa y distribuye reportes ejecutivos</p>
        </div>
        <Btn variant="primary" size="md" icon="Plus" onClick={handleCreateCustom}>Crear reporte</Btn>
      </div>

      <Tabs items={tabs} active={tab} onChange={setTab} />

      {tab === 'plantillas' && (
        <div className="grid grid-cols-3 gap-4">
          {TEMPLATES.map(t => <TemplateCard key={t.id} t={t} onGenerate={realGenerate} onSchedule={handleSchedule} />)}
        </div>
      )}
      {tab === 'programados' && <ScheduledList />}
      {tab === 'historial'   && <HistoryTable />}
    </div>
  );
}

window.ViewReports = ViewReports;
