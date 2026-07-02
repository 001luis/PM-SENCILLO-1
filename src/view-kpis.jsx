// View — KPIs
const KPI_TONE = {
  good: { bg:'#DCFCE7', fg:'#166534', dot:'#10B981', line:'#10B981' },
  warn: { bg:'#FEF3C7', fg:'#92400E', dot:'#F59E0B', line:'#F59E0B' },
  crit: { bg:'#FEE2E2', fg:'#991B1B', dot:'#EF4444', line:'#EF4444' },
  info: { bg:'#DBEAFE', fg:'#1E40AF', dot:'#3B82F6', line:'#3B82F6' },
};

function KpiTrendIcon({ sign }) {
  if (sign === 'up')   return <Icon name="ArrowUp" size={12} />;
  if (sign === 'down') return <Icon name="ArrowDown" size={12} />;
  return <span className="inline-block w-3 h-0.5 bg-current" />;
}

function KpiFullCard({ k }) {
  const { dispatch } = useApp();
  const t = KPI_TONE[k.tone] || KPI_TONE.info;
  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex w-9 h-9 rounded-lg items-center justify-center shrink-0" style={{ background:t.bg, color:t.fg }}>
            <Icon name={k.icon} size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink truncate">{k.name}</p>
            <p className="text-[11px] text-ink-muted">Meta {k.goal}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0"
              style={{ background:t.bg, color:t.fg }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background:t.dot }} />{k.status}
        </span>
      </div>

      {/* Value + chart */}
      <div className="mt-5 grid grid-cols-[auto_1fr] gap-4 items-end">
        <div>
          <p className="num font-bold tracking-tight text-ink leading-none" style={{ fontSize: 44 }}>{k.value}</p>
          <p className={`mt-2 inline-flex items-center gap-1 text-[12px] font-medium ${k.tone==='good' ? 'text-emerald-600' : k.tone==='warn' ? 'text-amber-600' : 'text-red-600'}`}>
            <KpiTrendIcon sign={k.deltaSign} />
            <span className="num">{k.delta}</span>
            <span className="text-ink-muted font-normal">vs. periodo ant.</span>
          </p>
        </div>
        <div className="h-[64px]">
          <Sparkline data={k.series} color={t.line} height={64} />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 mt-4 border-t border-line">
        <button onClick={() => window.navigateTo && window.navigateTo('proyectos')} className="text-[12px] font-medium text-esgari-700 hover:underline">Ver detalle por proyecto →</button>
        <Btn variant="outline" size="sm" icon="Settings" onClick={() => window.openModal({
          eyebrow:'Configurar KPI', title:`Meta de ${k.name}`,
          body: () => (
            <div className="space-y-3">
              <p className="text-[13px] text-ink-muted">Meta actual: <span className="font-semibold text-ink">{k.goal}</span></p>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nueva meta</p>
                <input id="__kpiGoal" defaultValue={k.goal} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
              </div>
              <p className="text-[11.5px] text-ink-faint">La meta define el umbral para considerar este indicador "en meta" en KPIs, Dashboard y Alertas.</p>
            </div>
          ),
          confirmLabel:'Guardar meta',
          onConfirm: () => {
            const v = (document.getElementById('__kpiGoal') || {}).value;
            if (v) { dispatch({ type:'KPI.UPDATE', id:k.id, patch:{ goal:v } }); window.showToast(`Meta de ${k.name} actualizada`, 'success'); }
          },
        })}>Configurar meta</Btn>
      </div>
    </Card>
  );
}

const KPI_RANK_KEYS = [
  { id:'otif',    label:'OTIF',          unit:'%', getter:p=>p.otif,                  goal:95, dir:'min' },
  { id:'margin',  label:'Margen real',   unit:'%', getter:p=>p.margin,                goal:13, dir:'min' },
  { id:'value',   label:'Valor mensual', unit:'M', getter:p=>p.monthly,               goal:1,  dir:'min' },
  { id:'days',    label:'Días op.',      unit:'d', getter:p=>p.days,                  goal:60, dir:'min' },
];

function KpiRanking({ keyId, setKey }) {
  const { state } = useApp();
  const cfg = KPI_RANK_KEYS.find(k => k.id === keyId);
  const sorted = [...state.projects].sort((a,b) => cfg.getter(b) - cfg.getter(a));
  const max = Math.max(...sorted.map(cfg.getter), 1);
  const fmt = (v) => cfg.unit === '%' ? `${v}%` : cfg.unit === 'M' ? fmtMonthly(v) : `${v} ${cfg.unit}`;
  return (
    <Card>
      <CardHeader
        title="Ranking por proyecto"
        subtitle="Comparativo de los 18 proyectos activos · ordenado de mayor a menor"
        action={
          <div className="flex items-center gap-1">
            {KPI_RANK_KEYS.map(k => (
              <ChipMulti key={k.id} active={keyId===k.id} onClick={() => setKey(k.id)}>{k.label}</ChipMulti>
            ))}
          </div>
        }
      />
      <div className="px-5 pb-5 space-y-2">
        {sorted.map(p => {
          const v = cfg.getter(p);
          const pct = (v / max) * 100;
          let tone = 'info';
          if (keyId === 'otif')    tone = otifTone(v);
          if (keyId === 'margin')  tone = marginTone(v);
          const color = KPI_TONE[tone]?.line || '#3B82F6';
          return (
            <div key={p.id} className="grid grid-cols-[170px_1fr_72px] items-center gap-3">
              <p className="text-[12.5px] text-ink truncate">{p.name}</p>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width:`${pct}%`, background:color }} />
              </div>
              <p className="text-[12px] font-semibold text-ink num text-right">{fmt(v)}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ViewKpis() {
  const { state } = useApp();
  const [period, setPeriod] = React.useState('30d');
  const [vert,   setVert]   = React.useState('Todos');
  const [rankKey, setRankKey] = React.useState('otif');
  const kpis = state.kpis.filter(k => state.kpiEnabled[k.id] !== false);
  const projects = state.projects;
  const top3    = [...projects].sort((a,b) => b.otif - a.otif).slice(0,3);
  const bottom3 = [...projects].sort((a,b) => a.otif - b.otif).slice(0,3);
  const bottomReasons = {
    'p502':'OTIF 87% · margen bajo cotización · ruta saturada',
    'p711':'OTIF 88% · capacidad portuaria insuficiente',
    'p707':'OTIF 90% · operación en arranque · ajuste de rutas',
  };

  const handleExport = () => {
    const rows = kpis.map(k => ({ kpi: k.name, valor: k.value, meta: k.goal, estado: k.status, delta: k.delta, periodo: period, vertical: vert }));
    window.downloadCSV(`KPIs_${period}_${vert}.csv`, rows);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">KPIs operativos</h1>
          <p className="text-[13px] text-ink-muted mt-1 num">{kpis.length} indicadores clave · {projects.length} proyectos monitoreados</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 bg-gray-100 rounded-lg border border-line">
            {['7d','30d','90d','YTD'].map(p => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-2.5 py-1 text-[12px] font-medium rounded-md ${period===p?'bg-white text-ink shadow-sm':'text-ink-muted'}`}>{p}</button>
            ))}
          </div>
          <select value={vert} onChange={e=>setVert(e.target.value)}
            className="bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink outline-none">
            <option>Todos</option><option>Retail</option><option>Bebidas</option><option>Industrial</option><option>Portuario</option><option>Alimentos</option>
          </select>
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Exportar</Btn>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5 flex items-start gap-2.5">
        <Icon name="Info" size={15} className="text-blue-500 mt-0.5 shrink-0" />
        <p className="text-[12px] text-blue-800 leading-snug">
          Estos indicadores se calculan automáticamente del OTIF, margen y valor que capturas en cada proyecto (botón <span className="font-semibold">Editar</span> en su ficha). Actualiza un proyecto y estos números cambian al instante.
        </p>
      </div>

      {/* A — Resumen ejecutivo (calculado en vivo desde los proyectos) */}
      <Card className="p-5">
        <div className="grid grid-cols-3 gap-6">
          {(() => {
            const ps = projects || [];
            const n = ps.length || 1;
            const enMetaMargin = ps.filter(p => (p.margin ?? 0) >= 13).length;
            const enMetaOtif   = ps.filter(p => (p.otif ?? 0) >= 95).length;
            const saludables   = ps.filter(p => (p.margin ?? 0) >= 11 && (p.otif ?? 0) >= 90).length;
            // Score global: promedio simple de % de cumplimiento de margen y OTIF.
            const score = Math.round(((enMetaMargin / n) + (enMetaOtif / n)) / 2 * 100);
            return [
              { label:'Proyectos con margen en meta', a:String(enMetaMargin), b:String(ps.length), tone:'good', sub:`${Math.round(enMetaMargin/n*100)}% cumple margen ≥ 13%` },
              { label:'Proyectos saludables',         a:String(saludables),   b:String(ps.length), tone:'good', sub:`Margen ≥ 11% y OTIF ≥ 90%` },
              { label:'Score global de cumplimiento', a:String(score),        b:'100',             tone: score>=70?'good':'warn', sub:`Promedio de cumplimiento margen + OTIF` },
            ].map((s, i) => {
              const t = KPI_TONE[s.tone];
              return (
                <div key={i} className={`${i ? 'border-l border-line pl-6' : ''}`}>
                  <p className="text-[12px] uppercase tracking-wider font-medium text-ink-muted">{s.label}</p>
                  <div className="mt-3 flex items-end gap-2 num">
                    <span className="text-[36px] font-bold tracking-tight leading-none text-ink">{s.a}</span>
                    <span className="text-[16px] font-medium text-ink-muted leading-none mb-1">/ {s.b}</span>
                  </div>
                  <p className="mt-2 text-[12px]" style={{ color:t.fg }}>{s.sub}</p>
                </div>
              );
            });
          })()}
        </div>
      </Card>

      {/* B — KPI grid */}
      <div className="grid grid-cols-2 gap-4">
        {kpis.map(k => <KpiFullCard key={k.id} k={k} />)}
      </div>

      {/* C — Ranking by KPI */}
      <KpiRanking keyId={rankKey} setKey={setRankKey} />

      {/* D — Top & bottom */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Top 3 performers" subtitle="Mejor desempeño operativo del periodo" />
          <ul className="px-5 pb-5 space-y-3">
            {top3.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 p-3 rounded-lg border border-line bg-emerald-50/30">
                <span className="inline-flex w-7 h-7 rounded-full items-center justify-center text-[12px] font-bold num"
                      style={{ background:'#DCFCE7', color:'#166534' }}>{i+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-ink truncate">{p.name}</p>
                  <p className="text-[11.5px] text-ink-muted">{p.client} · {p.vertical}</p>
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <div className="text-right"><p className="text-[10px] uppercase tracking-wider text-ink-faint">OTIF</p><KpiBadge v={`${p.otif}%`} tone="good" /></div>
                  <div className="text-right"><p className="text-[10px] uppercase tracking-wider text-ink-faint">Margen</p><KpiBadge v={`${p.margin.toFixed(1)}%`} tone={marginTone(p.margin)} /></div>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Bottom 3 — atención requerida" subtitle="Desempeño por debajo de umbrales" action={<StatusChip tone="crit">Acción</StatusChip>} />
          <ul className="px-5 pb-5 space-y-3">
            {bottom3.map((p, i) => (
              <li key={p.id} className="flex items-start gap-3 p-3 rounded-lg border border-line bg-red-50/30">
                <span className="inline-flex w-7 h-7 rounded-full items-center justify-center text-[12px] font-bold num"
                      style={{ background:'#FEE2E2', color:'#991B1B' }}>{i+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-ink truncate">{p.name}</p>
                  <p className="text-[11.5px] text-ink-muted mt-0.5 leading-snug">{bottomReasons[p.id] || `${p.client} · ${p.vertical}`}</p>
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <div className="text-right"><p className="text-[10px] uppercase tracking-wider text-ink-faint">OTIF</p><KpiBadge v={`${p.otif}%`} tone={otifTone(p.otif)} /></div>
                  <div className="text-right"><p className="text-[10px] uppercase tracking-wider text-ink-faint">Margen</p><KpiBadge v={`${p.margin.toFixed(1)}%`} tone={marginTone(p.margin)} /></div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

window.ViewKpis = ViewKpis;
