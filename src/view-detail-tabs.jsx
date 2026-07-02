// View 4 — Tab contents (RFQ, Cotización, KPIs, Bitácora, Incidencias, Documentos, Equipo)
// Shared with view-detail.jsx. Loaded BEFORE view-detail.jsx.

// ─── RFQ tab ─────────────────────────────────────────────────────────────────
function TabRFQ({ projectId, project, onEdit }) {
  const { state, dispatch } = useApp();
  const p = project || {};

  // Buscar la solicitud original (en cualquier etapa) para editarla en su origen.
  const findRfq = () => {
    for (const L of ['pendientes','proceso','enviadas','ganadas','perdidas']) {
      const r = (state.rfqs[L] || []).find(x => x.id === projectId);
      if (r) return r;
    }
    return null;
  };

  const handleEditRequest = () => {
    const rfq = findRfq();
    if (!rfq) {
      // Si no hay solicitud original (ej. proyecto seed), edita el proyecto.
      if (onEdit) onEdit();
      else window.showToast('Esta ficha es de ejemplo y no tiene solicitud editable', 'info');
      return;
    }
    window.openModal({
      eyebrow:'Editar solicitud original',
      title:`Solicitud de ${rfq.client}`,
      body: () => {
        const [client, setClient] = React.useState(rfq.client || '');
        const [geo, setGeo] = React.useState(rfq.geo || '');
        const [unit, setUnit] = React.useState(rfq.unit || '');
        const [provider, setProvider] = React.useState(rfq.provider && rfq.provider !== '—' ? rfq.provider : '');
        const [target, setTarget] = React.useState(rfq.target && rfq.target !== '—' ? String(rfq.target).replace(/[^\d]/g,'') : '');
        const [notes, setNotes] = React.useState(rfq.notes || '');
        React.useEffect(() => { window.__editRfq = () => ({
          client, geo, unit,
          provider: provider || '—',
          target: target ? `$${Number(target).toLocaleString('es-MX')} MXN` : '—',
          notes,
        }); });
        const inp = (label, v, set, ph) => (
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">{label}</p>
            <input value={v} onChange={e => set(e.target.value)} placeholder={ph}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
        );
        return (
          <div className="space-y-3">
            <p className="text-[11.5px] text-ink-faint bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">Editas la solicitud original. Los cambios se reflejan aquí y en la sección de Solicitudes RFQ.</p>
            {inp('Cliente', client, setClient, 'Nombre del cliente')}
            {inp('Ruta (origen → destino)', geo, setGeo, 'CDMX → Monterrey')}
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo de unidad</p>
              <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {['Tracto full','Tracto sencillo','Rabón','Torton','3.5 ton','Refrigerado','Plataforma','Otro','—'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {inp('Proveedor', provider, setProvider, 'Transportes XYZ')}
              {inp('Target de venta (MXN)', target, setTarget, '18000')}
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Notas / requisitos</p>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 resize-none" />
            </div>
          </div>
        );
      },
      confirmLabel:'Guardar cambios',
      onConfirm: () => {
        const patch = window.__editRfq && window.__editRfq();
        if (patch) { dispatch({ type:'RFQ.UPDATE', id: projectId, patch }); window.showToast('Solicitud actualizada', 'success'); }
      },
    });
  };

  // Solo Pepsi (p501) muestra la ficha de muestra completa. El resto usa datos reales.
  const fields = projectId === 'p501' ? [
    { k:'Cliente',                     v:'Pepsi México (PBG México S. de R.L.)' },
    { k:'Vertical',                    v:'Bebidas / Mass Consumption' },
    { k:'Centro origen',               v:'Planta Cancún · Km 12 Carr. Cancún-Mérida' },
    { k:'Zona de cobertura',           v:'Quintana Roo · Yucatán · Campeche' },
    { k:'Modalidad solicitada',        v:'Dedicado 24/7 — flota asignada' },
    { k:'Vigencia propuesta',          v:'12 meses con renovación tácita' },
    { k:'Unidades requeridas',         v:'10 a 14 unidades T3-S2 · 28 t útiles' },
    { k:'Volumen estimado',            v:'≈ 320 viajes / mes · 1.2M km / año' },
    { k:'Ventana de servicio',         v:'24 / 7 — incluye fines de semana y festivos' },
    { k:'Tiempo de respuesta',         v:'Confirmación de unidad ≤ 90 min' },
    { k:'Indicadores requeridos',      v:'OTIF ≥ 95% · Fill-rate ≥ 98% · Incidencias < 3/mil km' },
    { k:'Modalidad de cobro',          v:'Tarifa fija mensual + variable por km excedente' },
  ] : [
    { k:'Cliente',          v: p.client || '—' },
    { k:'Vertical',         v: p.vertical || '—' },
    { k:'Tipo de proyecto', v: p.type || '—' },
    { k:'Tipo de unidad',   v: p.unit || '—' },
    { k:'Ruta',             v: p.route || '—' },
    { k:'Valor mensual',    v: typeof p.monthly === 'number' && p.monthly ? `$${p.monthly.toFixed(1)}M MXN` : (p.value || '—') },
    { k:'Estatus',          v: p.status || '—' },
    { k:'Project Manager',  v: p.pm || '—' },
  ];

  const reqs = [
    'Doble operador en rutas superiores a 600 km',
    'Rastreo satelital con visibilidad en tiempo real al cliente',
    'Seguro de carga ≥ $20M MXN por unidad',
    'Certificación C-TPAT y OEA vigente',
    'Operadores con licencia federal tipo E y curso DGAC vigente',
  ];

  return (
    <div className={projectId === 'p501' ? 'grid grid-cols-3 gap-4' : ''}>
      <Card className={projectId === 'p501' ? 'col-span-2' : ''}>
        <CardHeader
          title="Datos extraídos de la RFQ"
          subtitle="Capturados el 15 Feb 2026 · cotejados con anexo técnico"
          action={<Btn variant="ghost" size="sm" icon="Pencil" onClick={handleEditRequest}>Editar solicitud</Btn>}
        />
        <div className="px-5 pb-5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-1">
            {fields.map((f, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <span className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint">{f.k}</span>
                <span className="text-[13px] text-ink leading-snug">{f.v}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-line">
            <p className="text-[10.5px] uppercase tracking-wider font-semibold text-ink-faint mb-2.5">Requisitos especiales</p>
            <ul className="grid grid-cols-1 gap-1.5">
              {reqs.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] text-ink">
                  <Icon name="Check" size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {projectId === 'p501' && (
      <div className="space-y-4">
        <Card>
          <CardHeader title="Archivo original" subtitle="RFQ recibida por correo" />
          <div className="px-5 pb-5">
            <div className="border border-line rounded-lg overflow-hidden">
              {/* Faux PDF preview */}
              <div className="bg-gray-50 border-b border-line p-4 flex items-center gap-3">
                <span className="w-10 h-12 rounded bg-red-50 text-red-600 flex items-center justify-center shrink-0 shadow-sm border border-red-100">
                  <Icon name="FileText" size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-ink truncate">RFQ_Pepsi_CUN_2026.pdf</p>
                  <p className="text-[11px] text-ink-muted num">1.4 MB · 8 páginas · v3 final</p>
                </div>
              </div>
              {/* Fake page */}
              <div className="aspect-[8.5/11] bg-white p-4 space-y-2">
                <div className="h-2 bg-gray-200 rounded w-2/3" />
                <div className="h-1.5 bg-gray-100 rounded w-full" />
                <div className="h-1.5 bg-gray-100 rounded w-5/6" />
                <div className="h-1.5 bg-gray-100 rounded w-4/6" />
                <div className="h-3" />
                <div className="h-2 bg-gray-200 rounded w-1/2" />
                <div className="h-1.5 bg-gray-100 rounded w-full" />
                <div className="h-1.5 bg-gray-100 rounded w-11/12" />
                <div className="h-1.5 bg-gray-100 rounded w-9/12" />
                <div className="h-3" />
                <div className="h-16 border border-line rounded bg-gray-50" />
                <div className="h-1.5 bg-gray-100 rounded w-3/6" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Btn variant="outline" size="sm" icon="Download" className="flex-1 justify-center" onClick={() => window.showToast('Descargando archivo de la RFQ...', 'info')}>Descargar</Btn>
              <Btn variant="soft" size="sm" icon="ArrowUpRight" className="flex-1 justify-center" onClick={() => window.showToast('Abriendo vista previa...', 'info')}>Abrir</Btn>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Trazabilidad" />
          <ul className="px-5 pb-5 space-y-2.5 text-[12px]">
            {[
              { who:'EC', name:'Erika',  text:'capturó RFQ desde correo del cliente', time:'15 Feb · 09:42' },
              { who:'LM', name:'Luis',   text:'validó datos extraídos',                time:'15 Feb · 14:18' },
              { who:'OL', name:'Octavio',text:'asignó análisis de rentabilidad',        time:'16 Feb · 10:05' },
            ].map((e, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <Avatar initials={e.who} size={22} />
                <div className="flex-1 min-w-0">
                  <p className="text-ink leading-snug"><span className="font-semibold">{e.name}</span> {e.text}</p>
                  <p className="text-[11px] text-ink-faint mt-0.5 num">{e.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      )}
    </div>
  );
}

// ─── Cotización tab ──────────────────────────────────────────────────────────
function TabCotizacion({ projectId, project: projectData }) {
  const { state, dispatch } = useApp();
  const versions = state.quotes[projectId] || [];

  // Referencia del histórico de rutas: ¿esta ruta se cotizó antes?
  const routeRef = (() => {
    const p = projectData || {};
    const route = p.route || p.geo || '';
    const parts = route.split(/→|->/).map(s => s.trim().toLowerCase());
    if (parts.length < 2) return null;
    const matches = (state.routes || []).filter(r =>
      r.origin.trim().toLowerCase() === parts[0] && r.dest.trim().toLowerCase() === parts[1]);
    if (matches.length === 0) return null;
    const avgCost = Math.round(matches.reduce((a, r) => a + (r.cost||0), 0) / matches.length);
    const avgSell = Math.round(matches.reduce((a, r) => a + (r.sell||0), 0) / matches.length);
    const mg = avgSell > 0 ? ((avgSell - avgCost)/avgSell*100).toFixed(1) : '0';
    return { n: matches.length, avgCost, avgSell, mg };
  })();

  const handleNewVersion = () => window.openModal({
    eyebrow:'Cotización',
    title:'Nueva versión',
    subtitle:'Captura los datos de la nueva propuesta',
    body: ({close}) => {
      const last = versions[versions.length - 1];
      const nextNum = last ? (parseFloat(last.v.replace(/^v/,'')) + 0.1).toFixed(1) : '1.0';
      const [v, setV] = React.useState('v' + nextNum);
      const [amount, setAmount] = React.useState('$1.20M');
      const [margin, setMargin] = React.useState('15.0%');
      const [status, setStatus] = React.useState('Enviada');
      const [tone, setTone] = React.useState('info');
      const [note, setNote] = React.useState('');
      React.useEffect(() => { window.__newQuote = () => ({ v, amount, margin, status, tone, note }); });
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Versión</p>
              <input value={v} onChange={e => setV(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Monto / mes</p>
              <input value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Margen</p>
              <input value={margin} onChange={e => setMargin(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estado</p>
              <select value={tone} onChange={e => { setTone(e.target.value); setStatus({info:'Enviada',warn:'Negociación',good:'Aprobada — vigente',crit:'Rechazada'}[e.target.value]); }} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                <option value="info">Enviada</option>
                <option value="warn">Negociación</option>
                <option value="good">Aprobada</option>
                <option value="crit">Rechazada</option>
              </select>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nota</p>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="Ajuste de costos, comentario del cliente..." className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
        </div>
      );
    },
    confirmLabel:'Crear versión',
    onConfirm: () => {
      const d = window.__newQuote && window.__newQuote();
      if (!d) return;
      dispatch({ type:'QUOTE.ADD', projectId, quote: {
        id: window.uid('q'), v: d.v,
        date: new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
        author: 'LM', amount: d.amount, margin: d.margin,
        status: d.status, tone: d.tone, note: d.note || '—',
      }});
      window.showToast(`Versión ${d.v} creada`, 'success');
    },
  });

  const handleDownloadVersion = (q) => window.downloadJSON(`Cotizacion_${q.v}.json`, q);

  const handleExportAll = () => window.downloadCSV(`Cotizaciones_historial.csv`, versions,
    ['v','date','author','amount','margin','status','note']);

  // ── Change-control log (cambios solicitados sobre la cotización) ──────────
  const changes = (state.changeLog && state.changeLog[projectId]) || [];
  const project = state.projects.find(p => p.id === projectId);
  const projectName = project?.name || 'Proyecto';
  const lastVersion = versions[versions.length - 1]?.v || '—';
  const handleNewChange = () => window.openChangeModal({
    projectId, projectName, fromVersion: lastVersion, dispatch,
  });
  const handleExportChanges = () => window.downloadCSV(`Cambios_cotizacion_${projectName.replace(/\s+/g,'_')}.csv`, changes,
    ['date','category','field','before','after','delta','impact','requestedBy','requester','status','fromVersion','toVersion','reason']);

  // Mini KPIs for the change-log section
  const appliedCnt = changes.filter(c => c.status === 'Aplicado').length;
  const pendingCnt = changes.filter(c => c.status === 'Pendiente' || c.status === 'En negociación').length;
  const netImpact = changes.filter(c => c.status === 'Aplicado').reduce((s, c) => s + (c.impactValue || 0), 0);
  const impactTxt = netImpact === 0 ? '$0' : `${netImpact > 0 ? '+' : '−'}$${Math.abs(netImpact)}K`;

  // Headline metrics derived from the active version
  const latest = versions[versions.length - 1] || {};
  return (
    <div className="space-y-4">
      {routeRef && (
        <div className="rounded-lg border border-esgari-200 bg-esgari-50/60 px-4 py-3 flex items-center gap-3 flex-wrap">
          <Icon name="History" size={16} className="text-esgari-700 shrink-0" />
          <span className="text-[12.5px] text-esgari-900 font-medium">Referencia del histórico ({routeRef.n} {routeRef.n===1?'cotización':'cotizaciones'} de esta ruta):</span>
          <span className="text-[12.5px] text-ink-muted">costo prom. <span className="num font-semibold text-ink">${routeRef.avgCost.toLocaleString('es-MX')}</span></span>
          <span className="text-ink-faint">·</span>
          <span className="text-[12.5px] text-ink-muted">venta prom. <span className="num font-semibold text-ink">${routeRef.avgSell.toLocaleString('es-MX')}</span></span>
          <span className="text-ink-faint">·</span>
          <span className="text-[12.5px] text-ink-muted">margen <span className="num font-semibold" style={{ color: parseFloat(routeRef.mg)>=13?'#10B981':'#F59E0B' }}>{routeRef.mg}%</span></span>
          <button onClick={() => window.navigateTo && window.navigateTo('rutas')} className="ml-auto text-[12px] font-medium text-esgari-700 hover:underline">Ver histórico →</button>
        </div>
      )}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Versión vigente</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{latest.v || '—'}</p>
          <p className="mt-2 text-[12px] text-ink-muted">{latest.status || '—'}</p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Monto mensual cotizado</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{latest.amount || '—'}</p>
          <p className="mt-2 text-[12px] text-ink-muted">MXN · IVA incluido</p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Margen cotizado</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{latest.margin || '—'}</p>
          <p className="mt-2 text-[12px] text-red-600 font-medium">Real: 11.8% · −3.2 pp</p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Iteraciones</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{versions.length}</p>
          <p className="mt-2 text-[12px] text-ink-muted">{versions.length > 0 ? `${versions.length-1+1} versiones generadas` : 'Sin versiones'}</p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Historial de versiones"
          subtitle="Comparativo de propuestas enviadas al cliente"
          action={
            <div className="flex items-center gap-2">
              <Btn variant="outline" size="sm" icon="Download" onClick={handleExportAll}>Exportar</Btn>
              <Btn variant="primary" size="sm" icon="Plus" onClick={handleNewVersion}>Nueva versión</Btn>
            </div>
          }
        />
        <div className="overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Versión</th>
                <th className="px-3 py-2.5 font-medium">Fecha</th>
                <th className="px-3 py-2.5 font-medium">Autor</th>
                <th className="px-3 py-2.5 font-medium text-right">Monto / mes</th>
                <th className="px-3 py-2.5 font-medium text-right">Margen</th>
                <th className="px-3 py-2.5 font-medium">Estado</th>
                <th className="px-3 py-2.5 font-medium">Nota</th>
                <th className="px-5 py-2.5 font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {versions.length === 0 && (
                <tr><td colSpan="8" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">Sin versiones. Usa <span className="font-semibold text-ink">+ Nueva versión</span> para agregar la primera.</td></tr>
              )}
              {versions.map((v) => (
                <tr key={v.id} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3 font-semibold text-ink mono num">{v.v}</td>
                  <td className="px-3 py-3 text-ink-muted num">{v.date}</td>
                  <td className="px-3 py-3"><Avatar initials={v.author} size={22} /></td>
                  <td className="px-3 py-3 text-right num font-semibold text-ink">{v.amount}</td>
                  <td className="px-3 py-3 text-right num text-ink">{v.margin}</td>
                  <td className="px-3 py-3"><StatusChip tone={v.tone}>{v.status}</StatusChip></td>
                  <td className="px-3 py-3 text-ink-muted">{v.note}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconBtn title="Descargar" onClick={() => handleDownloadVersion(v)}><Icon name="Download" size={14} /></IconBtn>
                      <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar versión', message:`Se eliminará ${v.v}.`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'QUOTE.REMOVE', projectId, id: v.id }); window.showToast('Versión eliminada', 'info'); } })}><Icon name="X" size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Bitácora de cambios solicitados sobre la cotización ─────────── */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Cambios solicitados</p>
          <p className="mt-1.5 text-[22px] font-bold tracking-tight text-ink num leading-none">{changes.length}</p>
          <p className="mt-1.5 text-[11.5px] text-ink-muted">{appliedCnt} aplicados</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">En negociación / Pendiente</p>
          <p className="mt-1.5 text-[22px] font-bold tracking-tight text-ink num leading-none">{pendingCnt}</p>
          <p className="mt-1.5 text-[11.5px] text-amber-600 font-medium">Requieren decisión</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Impacto neto aplicado</p>
          <p className={`mt-1.5 text-[22px] font-bold tracking-tight num leading-none ${netImpact >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{impactTxt}</p>
          <p className="mt-1.5 text-[11.5px] text-ink-muted">MXN / mes</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Última versión</p>
          <p className="mt-1.5 text-[22px] font-bold tracking-tight text-ink num leading-none mono">{lastVersion}</p>
          <p className="mt-1.5 text-[11.5px] text-ink-muted">{versions[versions.length - 1]?.status || '—'}</p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Bitácora de cambios solicitados"
          subtitle="Modificaciones a esta cotización: % venta, forma de venta, gastos administrativos, tarifas, volúmenes…"
          action={
            <div className="flex items-center gap-2">
              <Btn variant="ghost" size="sm" icon="BarChart3" onClick={() => window.navigateTo && window.navigateTo('cambios')}>Ver dashboard global</Btn>
              <Btn variant="outline" size="sm" icon="Download" onClick={handleExportChanges}>Exportar</Btn>
              <Btn variant="primary" size="sm" icon="Plus" onClick={handleNewChange}>Registrar cambio</Btn>
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Fecha</th>
                <th className="px-3 py-2.5 font-medium">Categoría</th>
                <th className="px-3 py-2.5 font-medium">Campo · Δ</th>
                <th className="px-3 py-2.5 font-medium">Origen</th>
                <th className="px-3 py-2.5 font-medium">Versiones</th>
                <th className="px-3 py-2.5 font-medium">Impacto</th>
                <th className="px-3 py-2.5 font-medium">Estado</th>
                <th className="px-5 py-2.5 font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {changes.length === 0 && (
                <tr><td colSpan="8" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">
                  Sin cambios registrados. Usa <span className="font-semibold text-ink">+ Registrar cambio</span> cuando el cliente o el equipo solicite modificar la cotización vigente.
                </td></tr>
              )}
              {changes.map(c => {
                const tone = ({ 'Aplicado':'good','Pendiente':'info','En negociación':'warn','Rechazado':'crit' })[c.status] || 'info';
                const catStyle = ({
                  '% Venta':         { bg:'#DBEAFE', fg:'#1E40AF' },
                  'Forma de venta':  { bg:'#E0E7FF', fg:'#3730A3' },
                  'Gastos admin':    { bg:'#FEF3C7', fg:'#92400E' },
                  'Tarifa':          { bg:'#FCE7F3', fg:'#9D174D' },
                  'Volumen':         { bg:'#D1FAE5', fg:'#065F46' },
                  'Vigencia':        { bg:'#F3E8FF', fg:'#6B21A8' },
                  'Penalizaciones':  { bg:'#FEE2E2', fg:'#B91C1C' },
                  'Combustible':     { bg:'#FFEDD5', fg:'#9A3412' },
                  'Otros':           { bg:'#E5E7EB', fg:'#374151' },
                })[c.category] || { bg:'#E5E7EB', fg:'#374151' };
                const impactCls = (c.impactValue || 0) > 0 ? 'text-emerald-600' : (c.impactValue || 0) < 0 ? 'text-red-600' : 'text-ink-muted';
                return (
                  <tr key={c.id} className="border-t border-line hover:bg-gray-50/60 transition-colors align-top">
                    <td className="px-5 py-3 text-ink-muted num whitespace-nowrap">{c.date}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider whitespace-nowrap"
                            style={{ background: catStyle.bg, color: catStyle.fg }}>{c.category}</span>
                    </td>
                    <td className="px-3 py-3 min-w-[220px]">
                      <p className="font-medium text-ink">{c.field}</p>
                      <p className="text-[11.5px] text-ink-muted mt-0.5">
                        <span className="line-through text-ink-faint">{c.before}</span>
                        <span className="mx-1 text-ink-faint">→</span>
                        <span className="font-semibold text-ink">{c.after}</span>
                        <span className="ml-2 mono text-[10.5px] text-ink-faint">{c.delta}</span>
                      </p>
                    </td>
                    <td className="px-3 py-3 text-[12px] text-ink-muted">
                      <p className="text-ink">{c.requestedBy.replace(/^Interno - /, '')}</p>
                      <p className="text-[11px] text-ink-faint">{c.requester}</p>
                    </td>
                    <td className="px-3 py-3 mono text-[11.5px] text-ink-muted whitespace-nowrap">
                      {c.fromVersion}<span className="mx-1 text-ink-faint">→</span>{c.toVersion || <span className="text-amber-600">…</span>}
                    </td>
                    <td className={`px-3 py-3 num font-semibold ${impactCls}`}>{c.impact || '—'}</td>
                    <td className="px-3 py-3"><StatusChip tone={tone}>{c.status}</StatusChip></td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <IconBtn title="Ver motivo" onClick={() => window.openModal({
                          eyebrow:'Cambio de cotización',
                          title:`${c.field}`,
                          subtitle:`${c.date} · ${c.category}`,
                          body: () => (
                            <div className="space-y-3 text-[13px]">
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <p className="text-[10.5px] uppercase tracking-wider font-semibold text-ink-faint mb-1">Antes</p>
                                  <p className="font-medium text-ink">{c.before}</p>
                                </div>
                                <div className="bg-esgari-50 rounded-lg p-3">
                                  <p className="text-[10.5px] uppercase tracking-wider font-semibold text-esgari-700 mb-1">Después</p>
                                  <p className="font-bold text-ink">{c.after}</p>
                                </div>
                              </div>
                              <div>
                                <p className="text-[10.5px] uppercase tracking-wider font-semibold text-ink-faint mb-1">Motivo</p>
                                <p className="text-ink-muted leading-relaxed" style={{textWrap:'pretty'}}>{c.reason}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line">
                                <div><p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint">Solicitante</p><p className="text-ink mt-0.5">{c.requester} · {c.requestedBy}</p></div>
                                <div><p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint">Aprobador</p><p className="text-ink mt-0.5">{c.approver}</p></div>
                                <div><p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint">Versiones</p><p className="text-ink mt-0.5 mono">{c.fromVersion} → {c.toVersion || 'pendiente'}</p></div>
                                <div><p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint">Impacto</p><p className="text-ink mt-0.5">{c.impact}</p></div>
                              </div>
                            </div>
                          ),
                          confirmLabel:'Cerrar',
                          onConfirm: () => {},
                        })}><Icon name="Eye" size={14} /></IconBtn>
                        <IconBtn title="Eliminar" onClick={() => window.confirmAction({
                          title:'Eliminar cambio',
                          message:`Se eliminará el cambio "${c.field}".`,
                          confirmLabel:'Eliminar', danger:true,
                          onConfirm: () => {
                            dispatch({ type:'CHANGELOG.REMOVE', projectId, id: c.id });
                            window.showToast('Cambio eliminado', 'info');
                          },
                        })}><Icon name="X" size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── KPIs tab ────────────────────────────────────────────────────────────────
const PROJECT_KPIS = [
  { label:'OTIF',                 value:'92.0%',       target:'≥ 95%',     tone:'warn', icon:'CheckCircle',  color:'#F59E0B', series:[95,94,93,94,92,93,92,91,92] },
  { label:'Margen real',          value:'11.8%',       target:'15.0%',     tone:'crit', icon:'Percent',      color:'#EF4444', series:[14.2,13.8,13.5,12.9,12.4,12.1,11.9,11.8,11.8] },
  { label:'Fill-rate',            value:'97.4%',       target:'≥ 98%',     tone:'warn', icon:'Package',      color:'#F59E0B', series:[98.1,97.9,98.0,97.8,97.6,97.5,97.4,97.3,97.4] },
  { label:'Incidencias / mil km', value:'2.8',         target:'< 3.0',     tone:'good', icon:'AlertCircle',  color:'#10B981', series:[3.4,3.2,3.0,3.1,2.9,2.7,2.8,2.6,2.8] },
  { label:'Costo por km',         value:'$28.40',      target:'$26.80',    tone:'crit', icon:'DollarSign',   color:'#EF4444', series:[26.9,27.2,27.6,27.9,28.1,28.3,28.4,28.4,28.4] },
  { label:'Utilización de flota', value:'88.6%',       target:'≥ 85%',     tone:'good', icon:'Truck',        color:'#10B981', series:[82,84,85,86,87,88,88,88.5,88.6] },
  { label:'Cobranza',             value:'42 d',        target:'≤ 30 d',    tone:'crit', icon:'Clock',        color:'#EF4444', series:[28,30,33,36,38,40,41,42,42] },
  { label:'NPS cliente',          value:'8.2 / 10',    target:'≥ 8.0',     tone:'good', icon:'Activity',     color:'#10B981', series:[7.6,7.8,7.9,8.0,8.1,8.2,8.2,8.3,8.2] },
  { label:'Km recorridos',        value:'104.2K',      target:'mensual',   tone:'info', icon:'MapPin',       color:'#3B82F6', series:[88,92,95,98,99,102,103,104,104.2] },
  { label:'Rentabilidad neta',    value:'$142K',       target:'$180K',     tone:'warn', icon:'TrendingDown', color:'#F59E0B', series:[178,172,168,160,154,148,144,142,142] },
];

function MiniKpiCard({ k }) {
  const toneText = { good:'text-emerald-600', crit:'text-red-600', warn:'text-amber-600', info:'text-blue-600' }[k.tone] || 'text-ink-muted';
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted truncate">{k.label}</p>
        <span className="text-ink-faint shrink-0"><Icon name={k.icon} size={14} /></span>
      </div>
      <p className="num text-[22px] font-bold tracking-tight text-ink leading-none">{k.value}</p>
      <div className="mt-2 -mx-1 h-9">
        <Sparkline data={k.series} color={k.color} height={36} />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[10.5px]">
        <span className="text-ink-faint">Objetivo <span className="text-ink-muted num font-medium">{k.target}</span></span>
        <span className={`font-semibold ${toneText}`}>
          {k.tone==='good' && '● En meta'}
          {k.tone==='warn' && '● En alerta'}
          {k.tone==='crit' && '● Crítico'}
          {k.tone==='info' && '● Información'}
        </span>
      </div>
    </Card>
  );
}

function TabKPIs({ projectId, project }) {
  const p = project || {};
  // Solo Pepsi (p501) usa los KPIs de muestra. El resto usa sus KPIs reales.
  const isSeed = projectId === 'p501';
  const realKpis = [
    { label:'Margen real',  value: p.margin != null ? `${p.margin}%` : 'Sin dato', target:'≥ 13%', tone: p.margin == null ? 'info' : p.margin >= 13 ? 'good' : p.margin >= 11 ? 'warn' : 'crit' },
    { label:'OTIF',         value: p.otif != null ? `${p.otif}%` : 'Sin dato',     target:'≥ 95%', tone: p.otif == null ? 'info' : p.otif >= 95 ? 'good' : p.otif >= 90 ? 'warn' : 'crit' },
    { label:'Valor mensual',value: typeof p.monthly === 'number' && p.monthly ? `$${p.monthly.toFixed(1)}M` : (p.value || '—'), target:'—', tone:'info' },
    { label:'Tipo unidad',  value: p.unit || '—', target:'—', tone:'info' },
  ];
  const kpisToShow = isSeed ? PROJECT_KPIS : realKpis;
  const handleExport = () => window.downloadCSV('KPIs_proyecto.csv', kpisToShow,
    ['label','value','target','tone']);
  return (
    <div className="space-y-4">
      {!isSeed && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5 text-[12.5px] text-blue-800">
          Estos KPIs se calculan de los datos capturados del proyecto. Se enriquecerán conforme registres operación.
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FilterChip active>Últimos 30 días</FilterChip>
          <FilterChip>Trimestre</FilterChip>
          <FilterChip>YTD</FilterChip>
        </div>
        <Btn variant="outline" size="sm" icon="Download" onClick={handleExport}>Exportar reporte</Btn>
      </div>
      <div className={`grid gap-3 ${isSeed ? 'grid-cols-5' : 'grid-cols-4'}`}>
        {kpisToShow.map((k, i) => <MiniKpiCard key={i} k={k} />)}
      </div>
    </div>
  );
}

// ─── Bitácora tab ────────────────────────────────────────────────────────────
const LOG_ENTRIES = [
  { day:'Hoy · 17 May 2026', entries: [
    { time:'09:42', who:'EM', cat:'Ops',       sev:'crit', title:'Bloqueo carretero en CUN-MID', text:'Manifestación a la altura de Pisté. Retraso estimado 3 h en 2 unidades. Se notificó al cliente y se reasignó ruta vía libramiento.' },
    { time:'08:15', who:'LM', cat:'Cliente',   sev:'info', title:'Llamada de seguimiento Pepsi', text:'Gabriela Soto solicitó ampliar ventana de servicio en ruta a Tulum los viernes. Se evaluará costo adicional.' },
  ]},
  { day:'Ayer · 16 May 2026', entries: [
    { time:'17:30', who:'OL', cat:'Finanzas',  sev:'warn', title:'Cierre quincenal', text:'Margen del periodo 11.8% vs. 15.0% cotizado. Principal impacto: sobrecosto combustible (+8.4%) y horas extra de operadores.' },
    { time:'10:00', who:'LM', cat:'Minuta',    sev:'info', title:'Junta semanal de operación', text:'Asistentes: Luis, Edna, Octavio, Erika. Acuerdos: (1) revisar costo combustible con proveedor, (2) ajustar rolado de operadores, (3) preparar propuesta de ampliación de ventana para próxima junta con cliente.' },
  ]},
  { day:'14 May 2026', entries: [
    { time:'14:22', who:'EM', cat:'Ops',       sev:'warn', title:'Incidencia menor en unidad T-04', text:'Falla en sistema de enfriamiento. Carga reasignada a unidad T-08. Mantenimiento programado para mañana.' },
  ]},
  { day:'12 May 2026', entries: [
    { time:'11:00', who:'EC', cat:'Comercial', sev:'info', title:'Visita cliente — Cancún', text:'Recorrido a planta del cliente con Gabriela Soto y Mario Hinojosa. Validación de rampa de carga y tiempos de andén. Sin observaciones.' },
  ]},
];

const CAT_STYLE = {
  Ops:       { bg:'#DBEAFE', fg:'#1E40AF' },
  Cliente:   { bg:'#FCE7F3', fg:'#9D174D' },
  Finanzas:  { bg:'#FEF3C7', fg:'#92400E' },
  Comercial: { bg:'#E0E7FF', fg:'#3730A3' },
  Minuta:    { bg:'#D1FAE5', fg:'#065F46' },
};

function TabBitacora({ projectId, events: storeEvents }) {
  const [filter, setFilter] = React.useState('all');
  const cats = ['all','Ops','Cliente','Finanzas','Comercial','Minuta'];

  // Inject store events (registered via "Registrar evento" FAB) at the top
  const storeGroup = (storeEvents && storeEvents.length > 0) ? [{
    day:'Eventos registrados',
    entries: storeEvents.map(e => ({
      time: e.time || 'ahora', who: e.who || 'LM',
      cat: 'Ops', sev: e.sev || 'info', title: e.text, text:'',
    })),
  }] : [];
  // Seed de ejemplo → bitácora de muestra; proyecto nuevo → solo lo registrado.
  const baseLog = projectId === 'p501' ? LOG_ENTRIES : [];
  const groups = [...storeGroup, ...baseLog];

  const handleExport = () => {
    const rows = [];
    groups.forEach(g => g.entries.forEach(e => rows.push({
      día: g.day, hora: e.time, severidad: e.sev, categoría: e.cat,
      autor: e.who, título: e.title, descripción: e.text,
    })));
    window.downloadCSV('Bitacora.csv', rows);
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-2 space-y-5">
        <div className="flex items-center gap-2 flex-wrap">
          {cats.map(c => (
            <FilterChip key={c} active={filter === c} onClick={() => setFilter(c)}>
              {c === 'all' ? 'Toda la bitácora' : c}
            </FilterChip>
          ))}
          <div className="ml-auto"><Btn variant="outline" size="sm" icon="Download" onClick={handleExport}>Exportar</Btn></div>
        </div>
        {groups.length === 0 && (
          <EmptyState icon="FileText" title="Sin eventos en la bitácora" sub="Usa el botón flotante 'Registrar evento' para anotar llamadas, minutas y novedades de este proyecto." />
        )}
        {groups.map(group => {
          const entries = filter === 'all' ? group.entries : group.entries.filter(e => e.cat === filter);
          if (!entries.length) return null;
          return (
            <div key={group.day}>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-faint mb-2.5">{group.day}</p>
              <Card>
                <ul className="divide-y divide-line">
                  {entries.map((e, i) => {
                    const cs = CAT_STYLE[e.cat] || CAT_STYLE.Ops;
                    const sevDot = { crit:'#EF4444', warn:'#F59E0B', info:'#3B82F6' }[e.sev];
                    return (
                      <li key={i} className="flex items-start gap-3 p-4">
                        <div className="flex flex-col items-center gap-1 shrink-0 w-12">
                          <span className="text-[11px] num font-medium text-ink">{e.time}</span>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: sevDot }} />
                        </div>
                        <Avatar initials={e.who} size={28} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <p className="text-[13.5px] font-semibold text-ink">{e.title}</p>
                            <span className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                                  style={{ background:cs.bg, color:cs.fg }}>{e.cat}</span>
                          </div>
                          {e.text && <p className="text-[12.5px] text-ink-muted leading-relaxed" style={{textWrap:'pretty'}}>{e.text}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </div>
          );
        })}
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader title="Resumen de la bitácora" subtitle="Últimos 30 días" />
          <div className="px-5 pb-5 space-y-2.5 text-[12.5px]">
            {[
              { label:'Eventos registrados',  v: String(48 + (storeEvents?.length || 0)) },
              { label:'Minutas formales',      v:'4' },
              { label:'Incidencias críticas',  v:'3' },
              { label:'Llamadas al cliente',   v:'12' },
              { label:'Visitas en sitio',      v:'2' },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between border-b border-line last:border-0 pb-2 last:pb-0">
                <span className="text-ink-muted">{r.label}</span>
                <span className="num font-semibold text-ink">{r.v}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Notas fijadas" subtitle="Información clave del proyecto" />
          <ul className="px-5 pb-5 space-y-3 text-[12.5px]">
            <li className="border-l-2 border-esgari-700 pl-3">
              <p className="text-ink leading-snug"><span className="font-semibold">Contacto operativo:</span> Mario Hinojosa · +52 998 555 0123</p>
            </li>
            <li className="border-l-2 border-esgari-700 pl-3">
              <p className="text-ink leading-snug"><span className="font-semibold">Ventana de carga:</span> Lun-Sáb 06:00 - 22:00</p>
            </li>
            <li className="border-l-2 border-amber-500 pl-3">
              <p className="text-ink leading-snug"><span className="font-semibold">Penalización OTIF:</span> 2% por punto bajo 95%</p>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

// ─── Incidencias tab ─────────────────────────────────────────────────────────
const INCIDENTS = [
  { id:'INC-0142', date:'17 May · 09:42', sev:'crit', title:'Bloqueo carretero CUN-MID',         route:'Cancún → Mérida',    unit:'T-03', sla:14,  status:'Abierta',    pm:'EM' },
  { id:'INC-0141', date:'14 May · 14:22', sev:'warn', title:'Falla sistema de enfriamiento T-04', route:'Cancún → Chetumal', unit:'T-04', sla:62,  status:'En proceso', pm:'OL' },
  { id:'INC-0140', date:'11 May · 08:05', sev:'warn', title:'Retraso en carga andén planta',      route:'Origen Cancún',     unit:'T-08', sla:88,  status:'En proceso', pm:'EM' },
  { id:'INC-0138', date:'07 May · 19:18', sev:'crit', title:'Operador con licencia vencida',       route:'Mérida → Cancún',   unit:'T-11', sla:0,   status:'Cerrada',    pm:'LM' },
  { id:'INC-0135', date:'03 May · 11:30', sev:'info', title:'Documentación faltante a embarque',   route:'Cancún → Tulum',    unit:'T-06', sla:0,   status:'Cerrada',    pm:'EC' },
  { id:'INC-0131', date:'28 Abr · 06:22', sev:'warn', title:'Sobrepeso detectado en báscula',      route:'Cancún → Mérida',    unit:'T-09', sla:0,   status:'Cerrada',    pm:'EM' },
  { id:'INC-0128', date:'24 Abr · 22:15', sev:'crit', title:'Accidente menor — sin lesionados',    route:'Mérida → Campeche', unit:'T-02', sla:0,   status:'Cerrada',    pm:'LM' },
];

function SlaBar({ pct, sev }) {
  const color = sev === 'crit' ? '#EF4444' : sev === 'warn' ? '#F59E0B' : '#10B981';
  const fg = pct === 0 ? '#9CA3AF' : color;
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct === 0 ? 100 : pct}%`, background: pct === 0 ? '#D1D5DB' : fg }} />
      </div>
      <span className="text-[11px] num font-medium text-ink-muted w-8 text-right">{pct === 0 ? '—' : `${pct}%`}</span>
    </div>
  );
}

function TabIncidencias({ projectId }) {
  const { state, dispatch } = useApp();
  // Seed de ejemplo → muestra incidencias de muestra; proyecto nuevo → vacío hasta capturar.
  const stored = state.incidents[projectId];
  const list = stored || (projectId === 'p501' ? INCIDENTS : []);
  const open = list.filter(i => i.status !== 'Cerrada').length;
  const crit = list.filter(i => i.sev === 'crit' && i.status !== 'Cerrada').length;
  const tone = s => s === 'Abierta' ? 'crit' : s === 'En proceso' ? 'warn' : 'good';

  const handleNew = () => window.openModal({
    eyebrow:'Incidencia',
    title:'Reportar nueva incidencia',
    body: ({close}) => {
      const [sev, setSev] = React.useState('warn');
      const [title, setTitle] = React.useState('');
      const [route, setRoute] = React.useState('');
      const [unit, setUnit] = React.useState('');
      const [status, setStatus] = React.useState('Abierta');
      React.useEffect(() => { window.__newInc = () => ({ sev, title, route, unit, status }); });
      const sevs = [
        { id:'crit', label:'Crítica' },
        { id:'warn', label:'Advertencia' },
        { id:'info', label:'Informativa' },
      ];
      return (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Severidad</p>
            <div className="grid grid-cols-3 gap-2">
              {sevs.map(s => (
                <button key={s.id} onClick={() => setSev(s.id)} className={`px-3 py-2 rounded-lg border text-[12.5px] font-medium ${sev===s.id ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Descripción breve</p>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej. Bloqueo carretero CUN-MID" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Ruta</p>
              <input value={route} onChange={e => setRoute(e.target.value)} placeholder="Origen → Destino" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Unidad</p>
              <input value={unit} onChange={e => setUnit(e.target.value)} placeholder="Ej. T-04" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estado inicial</p>
            <select value={status} onChange={e => setStatus(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              <option>Abierta</option><option>En proceso</option><option>Cerrada</option>
            </select>
          </div>
        </div>
      );
    },
    confirmLabel:'Registrar',
    onConfirm: () => {
      const d = window.__newInc && window.__newInc();
      if (!d || !d.title.trim()) { window.showToast('Captura una descripción', 'warning'); return false; }
      const num = list.length + 1;
      dispatch({ type:'INC.ADD', projectId, inc: {
        id: 'INC-' + String(Math.floor(Math.random()*900)+100),
        date: new Date().toLocaleString('es-MX', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }).replace(',',' ·'),
        sev: d.sev, title: d.title, route: d.route || '—', unit: d.unit || '—',
        sla: d.status === 'Cerrada' ? 0 : 100, status: d.status, pm: 'LM',
      }});
      // Also push into bitácora as an event
      dispatch({ type:'PROJECT_EVENT.ADD', projectId, event: {
        id: window.uid('e'), sev: d.sev, who:'LM',
        text: `Incidencia registrada: ${d.title}`, time:'ahora',
      }});
      window.showToast(`Incidencia "${d.title}" registrada`, 'success');
    },
  });

  const handleExport = () => window.downloadCSV(`Incidencias.csv`, list,
    ['id','date','sev','title','route','unit','sla','status','pm']);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Abiertas</p><p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{open}</p><p className="mt-2 text-[12px] text-amber-600 font-medium">{crit} críticas activas</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Cerradas</p><p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{list.filter(i => i.status === 'Cerrada').length}</p><p className="mt-2 text-[12px] text-emerald-600 font-medium">Total histórico</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">MTTR</p><p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">3.2 h</p><p className="mt-2 text-[12px] text-ink-muted">Tiempo medio de resolución</p></Card>
        <Card className="p-5"><p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">SLA cumplido</p><p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">91%</p><p className="mt-2 text-[12px] text-emerald-600 font-medium">Objetivo 90%</p></Card>
      </div>

      <Card>
        <CardHeader
          title="Registro de incidencias"
          subtitle={`${list.length} incidencias registradas`}
          action={
            <div className="flex items-center gap-2">
              <Btn variant="outline" size="sm" icon="Download" onClick={handleExport}>Exportar</Btn>
              <Btn variant="primary" size="sm" icon="Plus" onClick={handleNew}>Reportar incidencia</Btn>
            </div>
          }
        />
        <div className="overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">ID</th>
                <th className="px-3 py-2.5 font-medium">Fecha</th>
                <th className="px-3 py-2.5 font-medium">Sev.</th>
                <th className="px-3 py-2.5 font-medium">Incidencia</th>
                <th className="px-3 py-2.5 font-medium">Ruta / Unidad</th>
                <th className="px-3 py-2.5 font-medium">SLA restante</th>
                <th className="px-3 py-2.5 font-medium">Estado</th>
                <th className="px-3 py-2.5 font-medium">Resp.</th>
                <th className="px-5 py-2.5 font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr><td colSpan="9" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">Sin incidencias. Usa <span className="font-semibold text-ink">+ Reportar incidencia</span> para crear la primera.</td></tr>
              )}
              {list.map(it => {
                const sevColor = { crit:'#EF4444', warn:'#F59E0B', info:'#3B82F6' }[it.sev];
                return (
                  <tr key={it.id} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3 mono num text-[11.5px] text-ink-muted">{it.id}</td>
                    <td className="px-3 py-3 num text-ink-muted whitespace-nowrap">{it.date}</td>
                    <td className="px-3 py-3"><span className="inline-flex w-2 h-2 rounded-full" style={{ background: sevColor }} /></td>
                    <td className="px-3 py-3 font-medium text-ink">{it.title}</td>
                    <td className="px-3 py-3 text-ink-muted">
                      <div>{it.route}</div>
                      <div className="text-[11px] mono text-ink-faint">{it.unit}</div>
                    </td>
                    <td className="px-3 py-3"><SlaBar pct={it.sla} sev={it.sev} /></td>
                    <td className="px-3 py-3">
                      <select value={it.status} onChange={e => dispatch({ type:'INC.UPDATE', projectId, id: it.id, patch: { status: e.target.value, sla: e.target.value === 'Cerrada' ? 0 : it.sla } })}
                        className="bg-transparent border border-line rounded-md px-2 py-0.5 text-[11.5px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15">
                        <option>Abierta</option><option>En proceso</option><option>Cerrada</option>
                      </select>
                    </td>
                    <td className="px-3 py-3"><Avatar initials={it.pm} size={22} /></td>
                    <td className="px-5 py-3 text-right">
                      <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar incidencia', message:`${it.id} — ${it.title}`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'INC.REMOVE', projectId, id: it.id }); window.showToast('Incidencia eliminada', 'info'); } })}><Icon name="X" size={14} /></IconBtn>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Documentos tab ──────────────────────────────────────────────────────────
const DOCS = [
  { name:'Contrato_Pepsi_CUN_2026.pdf',       type:'PDF',  cat:'Contrato',  size:'1.2 MB', author:'EC', date:'24 Feb 2026' },
  { name:'Anexo_Tecnico_v3.pdf',              type:'PDF',  cat:'Contrato',  size:'820 KB', author:'EC', date:'23 Feb 2026' },
  { name:'Cotización_v3_aprobada.xlsx',       type:'XLSX', cat:'Comercial', size:'420 KB', author:'EC', date:'19 Feb 2026' },
  { name:'Cotización_v2.1_negociación.xlsx',  type:'XLSX', cat:'Comercial', size:'418 KB', author:'LM', date:'21 Feb 2026' },
  { name:'RFQ_Pepsi_CUN_2026.pdf',            type:'PDF',  cat:'RFQ',       size:'1.4 MB', author:'EC', date:'15 Feb 2026' },
  { name:'Acta_kickoff_01Mar.docx',           type:'DOCX', cat:'Minutas',   size:'240 KB', author:'LM', date:'01 Mar 2026' },
  { name:'Minuta_revision_quincenal_Abr.docx',type:'DOCX', cat:'Minutas',   size:'192 KB', author:'LM', date:'15 Abr 2026' },
  { name:'KPIs_Marzo_2026.pdf',               type:'PDF',  cat:'KPIs',      size:'780 KB', author:'OL', date:'02 Abr 2026' },
  { name:'KPIs_Abril_2026.pdf',               type:'PDF',  cat:'KPIs',      size:'806 KB', author:'OL', date:'02 May 2026' },
  { name:'Reporte_Incidencias_Q1.xlsx',       type:'XLSX', cat:'Operación', size:'310 KB', author:'EM', date:'05 Abr 2026' },
  { name:'Layout_Rutas_QR.png',               type:'IMG',  cat:'Operación', size:'2.1 MB', author:'EM', date:'28 Feb 2026' },
  { name:'Certif_CTPAT_2026.pdf',             type:'PDF',  cat:'Compliance', size:'412 KB', author:'OL', date:'10 Ene 2026' },
];

const DOC_TYPE_STYLE = {
  PDF:  { bg:'#FEE2E2', fg:'#B91C1C' },
  XLSX: { bg:'#D1FAE5', fg:'#065F46' },
  DOCX: { bg:'#DBEAFE', fg:'#1E40AF' },
  IMG:  { bg:'#F3E8FF', fg:'#6B21A8' },
};

function TabDocumentos({ projectId }) {
  const { state, dispatch } = useApp();
  const stored = state.documents[projectId];
  const docs = stored || (projectId === 'p501' ? DOCS : []);
  const [cat, setCat] = React.useState('Todos');
  const [q, setQ] = React.useState('');
  const cats = ['Todos','Contrato','RFQ','Comercial','KPIs','Minutas','Operación','Compliance','Otros'];
  const filtered = docs.filter(d => (cat === 'Todos' || d.cat === cat) && (!q || d.name.toLowerCase().includes(q.toLowerCase())));

  const handleUpload = async () => {
    const files = await window.openFilePicker({ multiple:true });
    if (!files.length) return;
    files.forEach(f => {
      dispatch({ type:'DOCS.ADD', projectId, doc: {
        id: window.uid('d'), name: f.name, type: window.fileTypeFromName(f.name),
        cat: cat === 'Todos' ? 'Otros' : cat,
        size: window.humanFileSize(f.size),
        author: 'LM', date: new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
      }});
    });
    window.showToast(`${files.length} archivo${files.length>1?'s':''} subido${files.length>1?'s':''}`, 'success');
  };

  const handleExport = () => window.downloadCSV('Documentos.csv', docs, ['name','cat','type','size','author','date']);

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="col-span-1 space-y-4">
        <Card>
          <CardHeader title="Categorías" />
          <ul className="px-3 pb-3 space-y-0.5">
            {cats.map(c => {
              const count = c === 'Todos' ? docs.length : docs.filter(d => d.cat === c).length;
              const active = cat === c;
              return (
                <li key={c}>
                  <button onClick={() => setCat(c)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors ${active ? 'bg-esgari-50 text-esgari-700 font-medium' : 'text-ink-muted hover:bg-gray-50 hover:text-ink'}`}>
                    <span>{c}</span>
                    <span className="num text-[11px]">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Almacenamiento" />
          <div className="px-5 pb-5">
            <p className="text-[12px] text-ink-muted num">{docs.length} archivo{docs.length===1?'':'s'}</p>
            <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-esgari-700" style={{ width: `${Math.min(100, docs.length * 5)}%` }} />
            </div>
          </div>
        </Card>
      </div>

      <Card className="col-span-3">
        <CardHeader
          title={cat === 'Todos' ? 'Todos los documentos' : `Documentos · ${cat}`}
          subtitle={`${filtered.length} archivo${filtered.length===1?'':'s'} · ordenados por fecha`}
          action={
            <div className="flex items-center gap-2">
              <Btn variant="outline" size="sm" icon="Download" onClick={handleExport}>Exportar lista</Btn>
              <Btn variant="primary" size="sm" icon="Plus" onClick={handleUpload}>Subir archivo</Btn>
            </div>
          }
        />
        <div className="px-5 pb-3">
          <label className="relative block">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={13} /></span>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar archivo..."
              className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-line focus:outline-none focus:ring-2 focus:ring-esgari-500/15 rounded-lg pl-8 pr-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint" />
          </label>
        </div>
        <div className="overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Archivo</th>
                <th className="px-3 py-2.5 font-medium">Categoría</th>
                <th className="px-3 py-2.5 font-medium">Autor</th>
                <th className="px-3 py-2.5 font-medium text-right">Tamaño</th>
                <th className="px-3 py-2.5 font-medium">Fecha</th>
                <th className="px-5 py-2.5 font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">Sin documentos. Usa <span className="font-semibold text-ink">+ Subir archivo</span> para agregar.</td></tr>
              )}
              {filtered.map((d) => {
                const ts = DOC_TYPE_STYLE[d.type] || DOC_TYPE_STYLE.PDF;
                return (
                  <tr key={d.id} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-9 rounded flex items-center justify-center text-[10px] font-bold mono shrink-0"
                              style={{ background:ts.bg, color:ts.fg }}>
                          {d.type}
                        </span>
                        <span className="font-medium text-ink truncate">{d.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3"><StatusChip tone="muted" dot={false}>{d.cat}</StatusChip></td>
                    <td className="px-3 py-3"><Avatar initials={d.author} size={22} /></td>
                    <td className="px-3 py-3 text-right num text-ink-muted">{d.size}</td>
                    <td className="px-3 py-3 num text-ink-muted whitespace-nowrap">{d.date}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <IconBtn title="Descargar" onClick={() => window.showToast(`Descargando ${d.name}`, 'info')}><Icon name="Download" size={14} /></IconBtn>
                        <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar documento', message:`Se eliminará "${d.name}".`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'DOCS.REMOVE', projectId, id: d.id }); window.showToast('Documento eliminado', 'info'); } })}><Icon name="X" size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Equipo tab ──────────────────────────────────────────────────────────────
const TEAM_TREE = {
  lead: {
    who:'LM', name:'Luis Navarro', role:'Project Manager',
    contact:'luis.navarro@esgari.com', phone:'+52 55 5550 0142',
    resp:['Coordinación general del proyecto','Punto único de contacto con cliente','Revisión semanal de KPIs y márgenes','Escalamiento de incidencias críticas'],
  },
  branches: [
    {
      title:'Operaciones',
      members:[
        { who:'EM', name:'Edna Mata',     role:'Coordinadora Ops',  resp:['Rolado de operadores','Atención de incidencias','Reporte de OTIF y fill-rate'] },
        { who:'JR', name:'Jorge Ríos',    role:'Supervisor de flota', resp:['Mantenimiento de 12 unidades','Validación de bitácoras de operador'] },
      ],
    },
    {
      title:'Finanzas y cobranza',
      members:[
        { who:'OL', name:'Octavio Lugo',  role:'Analista Finanzas',  resp:['Conciliación quincenal de costos','Facturación al cliente','Seguimiento de cobranza'] },
      ],
    },
    {
      title:'Comercial',
      members:[
        { who:'EC', name:'Erika Castro',  role:'Ejecutiva Comercial', resp:['Renovación de contrato','Negociación de tarifas','Visitas mensuales a planta'] },
      ],
    },
    {
      title:'Cliente — Pepsi',
      members:[
        { who:'GS', name:'Gabriela Soto', role:'Gerente de logística', resp:['Aprobación de viajes','Validación de KPIs mensuales'] },
        { who:'MH', name:'Mario Hinojosa', role:'Coord. embarques',    resp:['Liberación de andén y rampa','Contacto operativo diario'] },
      ],
    },
  ],
};

const EXT_PM_COLOR = {
  JR:['#FEF3C7','#92400E'],
  GS:['#E0E7FF','#3730A3'],
  MH:['#FCE7F3','#9D174D'],
};

function ExtAvatar({ initials, size=32 }) {
  const internal = ['LM','EM','OL','EC'].includes(initials);
  if (internal) return <Avatar initials={initials} size={size} />;
  const [bg, fg] = EXT_PM_COLOR[initials] || ['#E5E7EB','#374151'];
  return (
    <span className="inline-flex items-center justify-center rounded-full font-semibold"
          style={{ width:size, height:size, background:bg, color:fg, fontSize: Math.max(10, size*0.42) }}>
      {initials}
    </span>
  );
}

function PersonCard({ p, lead = false }) {
  return (
    <div className={`bg-white border rounded-xl shadow-card p-4 ${lead ? 'border-esgari-700' : 'border-line'}`}>
      <div className="flex items-start gap-3">
        <ExtAvatar initials={p.who} size={lead ? 44 : 36} />
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-ink ${lead ? 'text-[15px]' : 'text-[13.5px]'} truncate`}>{p.name}</p>
          <p className="text-[12px] text-ink-muted">{p.role}</p>
          {lead && (
            <div className="mt-1.5 flex items-center gap-3 text-[11px] text-ink-faint">
              <span className="mono">{p.contact}</span>
              <span className="num">{p.phone}</span>
            </div>
          )}
        </div>
        {lead && <StatusChip tone="info">Responsable</StatusChip>}
      </div>
      {p.resp && p.resp.length > 0 && (
        <ul className="mt-3 pt-3 border-t border-line space-y-1.5">
          {p.resp.map((r, i) => (
            <li key={i} className="flex items-start gap-1.5 text-[11.5px] text-ink-muted leading-snug">
              <Icon name="CircleDot" size={9} className="mt-1 text-ink-faint shrink-0" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TabEquipo({ projectId, teamList }) {
  const { state, dispatch } = useApp();
  const tmList = teamList || state.team[projectId] || [];

  const handleAdd = () => window.openModal({
    eyebrow:'Equipo',
    title:'Asignar persona al proyecto',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [role, setRole] = React.useState('Operaciones');
      const [group, setGroup] = React.useState('Operaciones');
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
      dispatch({ type:'TEAM.ADD', projectId, member: {
        id: window.uid('tm'), who: initials, name: d.name.trim(), role: d.role,
        group: d.group, internal: d.group !== 'Cliente', resp: [],
      }});
      window.showToast(`${d.name} agregado al equipo`, 'success');
    },
  });

  const handleEdit = (m) => window.openModal({
    eyebrow:'Editar',
    title: m.name,
    body: ({close}) => {
      const [name, setName] = React.useState(m.name);
      const [role, setRole] = React.useState(m.role);
      const [group, setGroup] = React.useState(m.group || 'ESGARI');
      React.useEffect(() => { window.__editTm = () => ({ name, role, group }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Rol</p>
            <input value={role} onChange={e => setRole(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Grupo</p>
            <select value={group} onChange={e => setGroup(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              {['ESGARI','Operaciones','Finanzas','Comercial','Cliente'].map(g => <option key={g}>{g}</option>)}
            </select></div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editTm && window.__editTm();
      if (!d) return;
      const initials = d.name.trim().split(/\s+/).map(s => s[0]).slice(0,2).join('').toUpperCase();
      dispatch({ type:'TEAM.UPDATE', projectId, id: m.id, patch: { ...d, who: initials, internal: d.group !== 'Cliente' } });
      window.showToast('Persona actualizada', 'success');
    },
  });

  const groups = {};
  tmList.forEach(m => { (groups[m.group] = groups[m.group] || []).push(m); });
  const groupKeys = Object.keys(groups);
  const lead = tmList.find(m => /project manager/i.test(m.role)) || tmList[0];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Equipo total</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{tmList.length}</p>
          <p className="mt-2 text-[12px] text-ink-muted">Personas asignadas</p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Internos ESGARI</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{tmList.filter(m => m.internal).length}</p>
          <p className="mt-2 text-[12px] text-ink-muted">{groupKeys.filter(g => g !== 'Cliente').length} áreas</p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">Contactos del cliente</p>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-ink num leading-none">{tmList.filter(m => !m.internal).length}</p>
          <p className="mt-2 text-[12px] text-ink-muted">Lado del cliente</p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Equipo del proyecto"
          subtitle={lead ? `Liderado por ${lead.name}` : '—'}
          action={<Btn variant="primary" size="sm" icon="UserPlus" onClick={handleAdd}>Asignar persona</Btn>}
        />
        <div className="px-5 pb-5 space-y-5">
          {tmList.length === 0 && <p className="text-center py-8 text-[12.5px] text-ink-muted">Sin personas asignadas. Usa <span className="font-semibold text-ink">+ Asignar persona</span> para agregar la primera.</p>}
          {groupKeys.map(g => (
            <div key={g}>
              <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2">{g} · <span className="num">{groups[g].length}</span></p>
              <div className="grid grid-cols-3 gap-3">
                {groups[g].map(m => (
                  <div key={m.id} className={`relative bg-white border rounded-xl shadow-card p-3 ${/* lead === m ? 'border-esgari-700' : */ 'border-line'}`}>
                    <div className="flex items-start gap-3">
                      <ExtAvatar initials={m.who} size={36} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-ink truncate">{m.name}</p>
                        <p className="text-[11.5px] text-ink-muted truncate">{m.role}</p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <IconBtn title="Editar" onClick={() => handleEdit(m)}><Icon name="Pencil" size={12} /></IconBtn>
                        <IconBtn title="Quitar" onClick={() => window.confirmAction({ title:'Quitar del equipo', message:`${m.name} dejará de pertenecer al equipo del proyecto.`, confirmLabel:'Quitar', danger:true, onConfirm: () => { dispatch({ type:'TEAM.REMOVE', projectId, id: m.id }); window.showToast(`${m.name} removido del equipo`, 'info'); } })}><Icon name="X" size={13} /></IconBtn>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

window.TabRFQ = TabRFQ;
window.TabCotizacion = TabCotizacion;
window.TabKPIs = TabKPIs;
window.TabBitacora = TabBitacora;
window.TabIncidencias = TabIncidencias;
window.TabDocumentos = TabDocumentos;
window.TabEquipo = TabEquipo;
