// View 5 — Centro de alertas
function SevIcon({ sev, size=20 }) {
  const map = {
    crit: { bg:'#FEE2E2', fg:'#DC2626', icon:'AlertCircle' },
    warn: { bg:'#FEF3C7', fg:'#D97706', icon:'AlertTriangle' },
    info: { bg:'#FEF9C3', fg:'#A16207', icon:'Bell' },
  };
  const m = map[sev] || map.info;
  return (
    <span className="inline-flex items-center justify-center rounded-lg shrink-0"
          style={{ width: size+16, height: size+16, background: m.bg, color: m.fg }}>
      <Icon name={m.icon} size={size} />
    </span>
  );
}

function AlertRow({ a, onResolve, onAssign, onPostpone, onShowDetail }) {
  return (
    <button type="button" onClick={() => onShowDetail(a)}
      className="w-full text-left bg-white border border-line rounded-xl shadow-card hover:shadow-pop hover:border-gray-300 transition-all duration-150 p-4 flex items-center gap-4">
      <SevIcon sev={a.sev} size={18} />
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-ink leading-snug">{a.title}</p>
        <div className="mt-1 flex items-center gap-3 text-[12px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <ClientAvatar name={a.client} size={16} />
            <span className="font-medium text-ink">{a.project}</span>
          </span>
          <span className="text-ink-faint">·</span>
          <span>{a.client}</span>
          <span className="text-ink-faint">·</span>
          <span className="inline-flex items-center gap-1"><Icon name="Clock" size={11} className="text-ink-faint" />{a.time}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
        <Btn variant="primary" size="sm" icon="Check"        onClick={() => onResolve(a)}>Resolver</Btn>
        <Btn variant="outline" size="sm" icon="UserPlus"     onClick={() => onAssign(a)}>Asignar</Btn>
        <Btn variant="ghost"   size="sm" icon="PauseCircle"  onClick={() => onPostpone(a)}>Posponer</Btn>
      </div>
    </button>
  );
}

function ViewAlerts() {
  const { state, dispatch } = useApp();

  // Alertas calculadas desde el selector compartido (misma fuente que el badge del menú).
  const alerts = window.selectAlerts ? window.selectAlerts(state) : [];

  const [filter, setFilter] = React.useState('all');
  const counts = {
    crit: alerts.filter(a => a.sev === 'crit').length,
    warn: alerts.filter(a => a.sev === 'warn').length,
    info: alerts.filter(a => a.sev === 'info').length,
  };
  const filters = [
    { id:'all',  label:'Todas',         count:alerts.length },
    { id:'crit', label:'Críticas',      count:counts.crit },
    { id:'warn', label:'Advertencias',  count:counts.warn },
    { id:'info', label:'Informativas',  count:counts.info },
  ];
  const items = filter === 'all' ? alerts : alerts.filter(a => a.sev === filter);

  const handleResolve = (a) => {
    dispatch({ type:'ALERT.RESOLVE', id:a.id });
    window.showToast(`Alerta resuelta: ${a.title}`, 'success');
  };
  const handleAssign = (a) => {
    const pms = [
      { who:'LM', name:'Luis Navarro' },
      { who:'EC', name:'Erika Castro' },
      { who:'OL', name:'Octavio Lerma' },
      { who:'EM', name:'Edna Mata' },
    ];
    window.openModal({
      eyebrow:'Asignar alerta',
      title: a.title,
      subtitle: `${a.project} · ${a.client}`,
      body: ({close}) => (
        <div className="space-y-2">
          {pms.map(p => (
            <button key={p.who} onClick={() => {
              close();
              window.showToast(`Alerta asignada a ${p.name}`, 'success');
            }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-line hover:bg-gray-50 hover:border-gray-300 transition-colors text-left">
              <Avatar initials={p.who} size={28} />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-ink">{p.name}</p>
              </div>
              <Icon name="ChevronRight" size={14} className="text-ink-faint" />
            </button>
          ))}
        </div>
      ),
      footer: false,
    });
  };
  const handlePostpone = (a) => {
    window.openModal({
      eyebrow:'Posponer alerta',
      title: a.title,
      subtitle:'Volverá a aparecer en el plazo elegido',
      body: ({close}) => (
        <div className="grid grid-cols-3 gap-2">
          {[['4h','en 4 horas'],['24h','en 1 día'],['3d','en 3 días']].map(([id, label]) => (
            <button key={id} onClick={() => {
              close();
              dispatch({ type:'ALERT.POSTPONE', id: a.id });
              window.showToast(`Alerta pospuesta ${label}`, 'info');
            }} className="px-3 py-3 rounded-lg border border-line hover:bg-gray-50 hover:border-gray-300 transition-colors text-center">
              <p className="text-[18px] font-bold text-ink num">{id}</p>
              <p className="text-[11px] text-ink-muted mt-0.5">{label}</p>
            </button>
          ))}
        </div>
      ),
      footer: false,
    });
  };
  const handleShowDetail = (a) => {
    window.openModal({
      eyebrow:'Detalle de alerta',
      title: a.title,
      subtitle: `${a.project} · ${a.client}`,
      size:'lg',
      body: () => (
        <div className="space-y-3 text-[13px]">
          <div className="flex items-center gap-2">
            <StatusChip tone={a.sev}>{a.sev==='crit'?'Crítica':a.sev==='warn'?'Advertencia':'Informativa'}</StatusChip>
            <span className="text-ink-muted">Detectada {a.time}</span>
          </div>
          <Card className="p-4">
            <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2.5">Métrica afectada</p>
            <div className="grid grid-cols-3 gap-3">
              <div><p className="text-[11px] text-ink-muted">Valor actual</p><p className="text-[18px] font-bold text-ink num mt-1">11.8%</p></div>
              <div><p className="text-[11px] text-ink-muted">Umbral</p>      <p className="text-[18px] font-bold text-ink num mt-1">14.0%</p></div>
              <div><p className="text-[11px] text-ink-muted">Desviación</p>  <p className="text-[18px] font-bold text-red-600 num mt-1">−2.2 pp</p></div>
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2">Sugerencia de acción</p>
            <ul className="space-y-1.5 text-[12.5px] text-ink-muted">
              <li>• Revisar costos de combustible del último corte quincenal</li>
              <li>• Validar rolado de operadores y horas extra</li>
              <li>• Programar junta de revisión con el PM y Finanzas</li>
            </ul>
          </Card>
        </div>
      ),
      footer: false,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Centro de alertas</h1>
          <p className="text-[13px] text-ink-muted mt-1">Configura reglas y monitorea desviaciones en tiempo real</p>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="md" icon="Download" onClick={() => window.downloadCSV('Alertas.csv', alerts, ['sev','title','project','client','time'])}>Exportar</Btn>
          <Btn variant="outline" size="md" icon="Settings" onClick={() => window.navigateTo && window.navigateTo('config')}>Configurar reglas</Btn>
          <Btn variant="primary" size="md" icon="Plus" onClick={() => window.navigateTo && window.navigateTo('config')}>Nueva regla</Btn>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-5 relative overflow-hidden">
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />
          <div className="flex items-start justify-between">
            <p className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">Críticas</p>
            <SevIcon sev="crit" size={16} />
          </div>
          <p className="mt-3 num text-[32px] font-bold tracking-tight text-ink leading-none">{counts.crit}</p>
          <p className="mt-3 text-[12px] text-red-600 font-medium">{counts.crit > 0 ? 'Requieren atención inmediata' : 'Sin críticas activas'}</p>
        </Card>
        <Card className="p-5 relative overflow-hidden">
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />
          <div className="flex items-start justify-between">
            <p className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">Advertencias</p>
            <SevIcon sev="warn" size={16} />
          </div>
          <p className="mt-3 num text-[32px] font-bold tracking-tight text-ink leading-none">{counts.warn}</p>
          <p className="mt-3 text-[12px] text-amber-600 font-medium">→ Sin cambios vs. ayer</p>
        </Card>
        <Card className="p-5 relative overflow-hidden">
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
          <div className="flex items-start justify-between">
            <p className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">Resueltas hoy</p>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600">
              <Icon name="CheckCircle" size={18} />
            </span>
          </div>
          <p className="mt-3 num text-[32px] font-bold tracking-tight text-ink leading-none">{state.alertsResolved}</p>
          <p className="mt-3 text-[12px] text-emerald-600 font-medium">Tiempo medio de resolución 3.2 h</p>
        </Card>
      </div>

      {/* Body: alerts list + rules sidebar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            {filters.map(f => (
              <FilterChip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} <span className="ml-1 num opacity-80">({f.count})</span>
              </FilterChip>
            ))}
            <div className="ml-auto text-[12px] text-ink-faint num">{items.length} alertas activas</div>
          </div>

          {items.length === 0 && (
            <EmptyState icon="CheckCircle" title="Sin alertas activas" sub="Todo en orden — los proyectos están dentro de umbrales." />
          )}
          {items.map(a => <AlertRow key={a.id} a={a}
            onResolve={handleResolve} onAssign={handleAssign} onPostpone={handlePostpone} onShowDetail={handleShowDetail} />)}
        </div>

        <Card>
          <CardHeader
            title="Reglas configuradas"
            subtitle={`${state.rules.filter(r=>r.on).length} reglas activas · ${state.rules.filter(r=>!r.on).length} pausada${state.rules.filter(r=>!r.on).length===1?'':'s'}`}
            action={<Btn variant="ghost" size="sm" icon="Plus" onClick={() => window.navigateTo('config')}>Nueva</Btn>}
          />
          <ul className="px-5 pb-5 space-y-3">
            {state.rules.map(r => (
              <li key={r.id} className="border border-line rounded-lg p-3 hover:bg-gray-50/60 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="mono text-[10px] uppercase tracking-wider text-ink-faint">{r.id.toUpperCase()}</span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${r.on ? 'text-emerald-600' : 'text-ink-faint'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${r.on ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                    {r.on ? 'Activa' : 'Pausada'}
                  </span>
                </div>
                <p className="text-[12px] leading-snug text-ink">
                  {(r.cond || r.text || '').split(/(SI|ENTONCES)/).map((part, i) => (
                    /^(SI|ENTONCES)$/.test(part)
                      ? <span key={i} className="mono text-[10px] font-bold tracking-wider text-esgari-700">{part}</span>
                      : <span key={i}>{part}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

window.ViewAlerts = ViewAlerts;
