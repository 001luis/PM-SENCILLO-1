// ─── Range toggle ────────────────────────────────────────────────────────────
const RANGE_OPTS = [
  { id:'hoy',  label:'Hoy' },
  { id:'7d',   label:'7 días' },
  { id:'30d',  label:'30 días' },
  { id:'q',    label:'Trimestre' },
];

function RangeToggle({ value, onChange }) {
  return (
    <div className="inline-flex items-center p-1 bg-gray-100 rounded-lg border border-line">
      {RANGE_OPTS.map(opt => {
        const active = value === opt.id;
        return (
          <button key={opt.id} onClick={() => onChange(opt.id)}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-all duration-150 ${
              active ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Sparkline (tiny inline svg, no recharts) ────────────────────────────────
function Sparkline({ data, color = '#0B3D91', width = 140, height = 32, fillOpacity = 0.12 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / span) * (height - 4) - 2;
    return [x, y];
  });
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${path} L${pts[pts.length-1][0]} ${height} L0 ${height} Z`;
  const [lx, ly] = pts[pts.length - 1];
  const gid = `sg-${color.replace('#','')}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" className="block">
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={fillOpacity * 2} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r="2.4" fill={color} />
      <circle cx={lx} cy={ly} r="4" fill={color} fillOpacity="0.15" />
    </svg>
  );
}

// ─── Stat card with sparkline ────────────────────────────────────────────────
function SparkStatCard({ label, value, deltaLabel, sub, tone='good', icon, series, sparkColor }) {
  const tones = {
    good:  'text-emerald-600',
    crit:  'text-red-600',
    warn:  'text-amber-600',
    info:  'text-blue-600',
    muted: 'text-ink-muted',
  };
  const arrowDown = tone === 'crit';
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-[12px] font-medium text-ink-muted uppercase tracking-wider">{label}</p>
        {icon && <span className="text-ink-faint"><Icon name={icon} size={16} /></span>}
      </div>
      <div className="mt-3 num">
        <span className="text-[28px] font-bold text-ink leading-none tracking-tight">{value}</span>
      </div>
      <div className="mt-3 -mx-1">
        <Sparkline data={series} color={sparkColor} height={36} />
      </div>
      {deltaLabel && (
        <div className={`mt-2 inline-flex items-center gap-1 text-[12px] font-medium ${tones[tone]}`}>
          <Icon name={arrowDown ? 'ArrowUp' : 'ArrowUp'} size={12} />
          <span>{deltaLabel}</span>
          {sub && <span className="text-ink-muted font-normal ml-1">{sub}</span>}
        </div>
      )}
    </Card>
  );
}

// ─── Stat series by range ────────────────────────────────────────────────────
const STAT_SERIES = {
  hoy: {
    margin:    [14.2,14.4,14.5,14.6,14.5,14.7,14.8],
    otif:      [93.2,93.6,93.9,94.0,94.1,94.2,94.3],
    risk:      [2,2,2,3,3,3,3],
    billing:   [5.2,6.1,5.8,6.4,6.9,7.5,8.7],
  },
  '7d': {
    margin:    [13.6,13.9,14.1,14.3,14.5,14.7,14.8],
    otif:      [93.0,93.4,93.7,94.0,94.1,94.2,94.3],
    risk:      [2,2,3,3,2,3,3],
    billing:   [28.4,31.2,33.5,35.1,38.0,40.4,42.6],
  },
  '30d': {
    margin:    [13.6,13.7,14.0,13.9,14.2,14.4,14.3,14.5,14.6,14.7,14.6,14.8],
    otif:      [93.8,94.0,93.7,93.9,94.1,94.0,94.2,94.1,94.2,94.3,94.3,94.3],
    risk:      [1,2,2,2,3,2,3,3,2,3,3,3],
    billing:   [18,22,26,28,31,33,34,36,38,40,41,42.6],
  },
  q: {
    margin:    [13.2,13.5,13.6,13.9,14.4,13.8,14.1,14.4,14.6,14.5,14.7,14.8],
    otif:      [92.4,92.9,93.1,93.5,93.6,93.9,94.0,94.1,94.0,94.1,94.2,94.3],
    risk:      [4,4,3,4,3,3,3,2,3,3,3,3],
    billing:   [32,34,36,38,37,39,40,41,40,41,42,42.6],
  },
};

const RANGE_DELTA_SUB = {
  hoy:  'vs. ayer',
  '7d': 'vs. semana pasada',
  '30d':'vs. mes anterior',
  q:    'vs. trimestre anterior',
};

// ─── Top 3 podium ────────────────────────────────────────────────────────────
const TOP3_BY_RANGE = {
  hoy: [
    { name:'FEMSA Occidente',    client:'FEMSA',    type:'DEDICADO',  margin:21.4, value:'$1.5M', delta:'+0.9 pp', pm:'OL' },
    { name:'Heineken Norte',     client:'Heineken', type:'DEDICADO',  margin:19.8, value:'$2.0M', delta:'+0.6 pp', pm:'EC' },
    { name:'Bimbo Norte',        client:'Bimbo',    type:'DEDICADO',  margin:18.2, value:'$1.7M', delta:'+0.4 pp', pm:'LM' },
  ],
  '7d': [
    { name:'Heineken Norte',     client:'Heineken', type:'DEDICADO',  margin:20.6, value:'$2.0M', delta:'+1.4 pp', pm:'EC' },
    { name:'FEMSA Occidente',    client:'FEMSA',    type:'DEDICADO',  margin:19.9, value:'$1.5M', delta:'+1.1 pp', pm:'OL' },
    { name:'Coppel Occidente',   client:'Coppel',   type:'DEDICADO',  margin:18.7, value:'$2.1M', delta:'+0.8 pp', pm:'LM' },
  ],
  '30d': [
    { name:'Heineken Norte',     client:'Heineken', type:'DEDICADO',  margin:19.4, value:'$2.0M', delta:'+2.1 pp', pm:'EC' },
    { name:'FEMSA Occidente',    client:'FEMSA',    type:'DEDICADO',  margin:18.6, value:'$1.5M', delta:'+1.7 pp', pm:'OL' },
    { name:'Bimbo Norte',        client:'Bimbo',    type:'DEDICADO',  margin:17.9, value:'$1.7M', delta:'+1.3 pp', pm:'LM' },
  ],
  q: [
    { name:'Heineken Norte',     client:'Heineken', type:'DEDICADO',  margin:18.7, value:'$2.0M', delta:'+3.2 pp', pm:'EC' },
    { name:'FEMSA Occidente',    client:'FEMSA',    type:'DEDICADO',  margin:17.9, value:'$1.5M', delta:'+2.5 pp', pm:'OL' },
    { name:'Coppel Occidente',   client:'Coppel',   type:'DEDICADO',  margin:17.2, value:'$2.1M', delta:'+1.9 pp', pm:'LM' },
  ],
};

const PODIUM_RANK = [
  { rank:2, height:88,  bg:'#E5E7EB', accent:'#6B7280', label:'2°', medal:'🥈' },
  { rank:1, height:120, bg:'#FEF3C7', accent:'#B45309', label:'1°', medal:'🥇' },
  { rank:3, height:64,  bg:'#FED7AA', accent:'#9A3412', label:'3°', medal:'🥉' },
];

function PodiumColumn({ slot, project, onOpen }) {
  if (!project) return null;
  const [bg, fg] = MOCK.clientChip(project.client);
  return (
    <div className="flex flex-col items-center justify-end">
      <button onClick={() => onOpen && onOpen(project.name)}
        className="w-full text-center group">
        <div className="mb-2 flex items-center justify-center gap-1.5">
          <span className="text-[18px]" aria-hidden="true">{slot.medal}</span>
          <span className="mono text-[10px] uppercase tracking-wider font-bold" style={{ color: slot.accent }}>
            {slot.label} lugar
          </span>
        </div>
        <div className="px-3 mb-2">
          <p className="text-[13px] font-semibold text-ink truncate group-hover:underline decoration-2 underline-offset-2">{project.name}</p>
          <p className="text-[11px] text-ink-muted">{project.client}</p>
        </div>
        <div className="num text-[22px] font-bold tracking-tight leading-none"
             style={{ color: slot.accent }}>
          {project.margin.toFixed(1)}%
        </div>
        <p className="mt-1 text-[10.5px] font-medium text-emerald-600 num">{project.delta}</p>
      </button>
      <div className="w-full mt-3 rounded-t-lg border border-b-0 relative overflow-hidden"
           style={{ height: slot.height, background: slot.bg, borderColor: slot.accent + '33' }}>
        <span className="absolute inset-x-0 top-2 text-center mono text-[28px] font-black tracking-tighter opacity-30"
              style={{ color: slot.accent }}>
          {slot.rank}
        </span>
        <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5">
          <TypeChip type={project.type} size="sm" />
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard widget visibility (persisted) ──────────────────────────────
const DASH_WIDGETS = [
  { id:'kpis',       label:'KPIs ejecutivos (4 tarjetas)',    desc:'Margen, OTIF, riesgo, facturación', icon:'TrendingUp' },
  { id:'margin',     label:'Margen real vs. cotizado',         desc:'Gráfica de tendencia 6 meses',     icon:'Activity' },
  { id:'pipeline',   label:'Pipeline en números',              desc:'Conteo por etapa',                 icon:'Kanban' },
  { id:'podium',     label:'Top 3 proyectos por margen',       desc:'Podio mensual',                    icon:'Award' },
  { id:'attention',  label:'Proyectos que requieren atención', desc:'Tabla con desviaciones',           icon:'AlertTriangle' },
  { id:'activity',   label:'Actividad reciente',               desc:'Bitácora del equipo',              icon:'Users' },
  { id:'milestones', label:'Próximos hitos',                   desc:'Calendario de la semana',          icon:'Calendar' },
];
const DASH_DEFAULT_VISIBLE = Object.fromEntries(DASH_WIDGETS.map(w => [w.id, true]));
const DASH_VIS_KEY = 'pm-esgari:dashboard-widgets';

function loadWidgetVis() {
  try {
    const raw = localStorage.getItem(DASH_VIS_KEY);
    if (!raw) return DASH_DEFAULT_VISIBLE;
    const data = JSON.parse(raw);
    return { ...DASH_DEFAULT_VISIBLE, ...data };
  } catch (e) { return DASH_DEFAULT_VISIBLE; }
}
function saveWidgetVis(v) {
  try { localStorage.setItem(DASH_VIS_KEY, JSON.stringify(v)); } catch (e) {}
}

function CustomizePanel({ open, vis, onChange, onClose, onReset }) {
  if (!open) return null;
  const visible = Object.values(vis).filter(Boolean).length;
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-end p-6 bg-ink/30 backdrop-blur-sm animate-[fadeIn_.15s_ease-out]" onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
           className="bg-white rounded-2xl shadow-pop w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden border border-line mt-16">
        <div className="px-5 pt-4 pb-3 border-b border-line flex items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] uppercase tracking-wider font-bold text-esgari-700">Personalizar dashboard</p>
            <h2 className="text-[17px] font-semibold tracking-tight text-ink mt-0.5">Tu vista ejecutiva</h2>
            <p className="text-[12px] text-ink-muted mt-1">Elige qué secciones se muestran y en qué orden. Los cambios se guardan automáticamente en este navegador.</p>
          </div>
          <IconBtn title="Cerrar" onClick={onClose}><Icon name="X" size={16} /></IconBtn>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 scrollbar-thin">
          {DASH_WIDGETS.map(w => {
            const on = !!vis[w.id];
            return (
              <div key={w.id} className={`flex items-start gap-3 px-3 py-2.5 rounded-lg border transition-colors ${on ? 'border-line bg-white' : 'border-line bg-gray-50/60'}`}>
                <span className={`inline-flex w-8 h-8 rounded-md items-center justify-center shrink-0 ${on ? 'bg-esgari-50 text-esgari-700' : 'bg-gray-100 text-ink-faint'}`}>
                  <Icon name={w.icon} size={14} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] font-semibold ${on ? 'text-ink' : 'text-ink-muted'}`}>{w.label}</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">{w.desc}</p>
                </div>
                <button onClick={() => onChange({ ...vis, [w.id]: !on })}
                  className={`shrink-0 inline-flex items-center w-10 h-5 rounded-full transition-colors ${on ? 'bg-esgari-700' : 'bg-gray-300'}`}>
                  <span className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            );
          })}
          <div className="mt-3 p-3 rounded-lg bg-esgari-50/60 border border-esgari-100">
            <p className="text-[11.5px] text-esgari-700 leading-snug">
              <strong>Tip:</strong> Esta vista guarda tu preferencia personal. Cada usuario puede ocultar o mostrar secciones sin afectar a los demás.
            </p>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-line bg-gray-50/40 flex items-center justify-between gap-3">
          <p className="text-[11.5px] text-ink-muted num">{visible}/{DASH_WIDGETS.length} secciones visibles</p>
          <div className="flex items-center gap-2">
            <Btn variant="ghost" size="sm" onClick={onReset}>Restablecer</Btn>
            <Btn variant="primary" size="sm" icon="Check" onClick={onClose}>Listo</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main view ───────────────────────────────────────────────────────────────
function ViewDashboard({ onOpenProject }) {
  const { state } = useApp();

  // ── Parse de valores monetarios "$2.4M", "120 viajes/mes", etc. → número en M MXN ──
  const parseM = (v) => {
    if (v == null) return 0;
    if (typeof v === 'number') return v;
    const s = String(v);
    const mM = s.match(/([\d.]+)\s*M/i);
    if (mM) return parseFloat(mM[1]);
    const mK = s.match(/([\d,]+)\s*MXN/i);
    if (mK) return (parseFloat(mK[1].replace(/,/g, '')) || 0) / 1e6;
    const n = parseFloat(s.replace(/[,$]/g, ''));
    return isFinite(n) ? (n > 1000 ? n / 1e6 : n) : 0;
  };

  const R = state.rfqs || {};
  const pendientes = R.pendientes || [];
  const proceso    = R.proceso || [];
  const enviadas   = R.enviadas || [];
  const ganadas    = R.ganadas || [];
  const perdidas   = R.perdidas || [];

  // ── KPIs de VENTAS (todos reales, derivados del estado) ──
  const activas      = pendientes.length + proceso.length + enviadas.length;
  const cerradas     = ganadas.length + perdidas.length;
  const winRate      = cerradas > 0 ? Math.round((ganadas.length / cerradas) * 100) : 0;
  const valorEnJuego = [...pendientes, ...proceso, ...enviadas].reduce((a, r) => a + parseM(r.target || r.value), 0);
  const valorGanado  = ganadas.reduce((a, r) => a + parseM(r.value), 0);

  // ── Funnel (mismo cálculo que la vista RFQ, para que coincidan) ──
  const recibidasMes = activas + cerradas;
  const funnel = [
    { label:'Recibidas',   count: recibidasMes,      tone:'info' },
    { label:'Por cotizar', count: pendientes.length, tone:'warn' },
    { label:'En proceso',  count: proceso.length,    tone:'info' },
    { label:'Enviadas',    count: enviadas.length,   tone:'info' },
    { label:'Ganadas',     count: ganadas.length,    tone:'good' },
    { label:'Perdidas',    count: perdidas.length,   tone:'crit' },
  ];
  const funnelMax = Math.max(1, ...funnel.map(f => f.count));

  // ── Margen estimado: target de venta vs costo de proveedor (donde haya datos) ──
  const conMargen = [...enviadas, ...proceso, ...ganadas].filter(r => r.target && r.target !== '—');

  // ── Motivos de pérdida (real, agrupado) ──
  const reasonMap = {};
  perdidas.forEach(r => { const k = r.reason || r.notes || 'Sin especificar'; reasonMap[k] = (reasonMap[k] || 0) + 1; });
  const reasons = Object.entries(reasonMap).map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count).slice(0, 4);
  const reasonsTotal = Math.max(1, ...reasons.map(r => r.count));

  const fmtM = (m) => m >= 1 ? `$${m.toFixed(1)}M` : `$${Math.round(m * 1000)}K`;

  const TONE = {
    info: '#3B82F6', warn: '#F59E0B', good: '#10B981', crit: '#EF4444',
  };

  return (
    <div className="space-y-5">
      {/* Título */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Dashboard comercial</h1>
          <p className="text-[13px] text-ink-muted mt-1">
            Qué estamos cotizando y qué vamos ganando · actualizado <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot" /> en vivo</span>
          </p>
        </div>
        <Btn variant="outline" size="md" icon="ArrowUpRight" onClick={() => window.navigateTo && window.navigateTo('rfq')}>Ir a solicitudes</Btn>
      </div>

      {/* A: 4 KPIs de ventas — todos reales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SalesKpi label="Cotizaciones activas" value={activas} sub={`${pendientes.length} por cotizar · ${proceso.length} en proceso · ${enviadas.length} enviadas`} icon="FileText" color="#3B82F6" />
        <SalesKpi label="Tasa de éxito (win rate)" value={`${winRate}%`} sub={`${ganadas.length} ganadas de ${cerradas} cerradas`} icon="Award" color="#10B981" />
        <SalesKpi label="Valor en juego" value={fmtM(valorEnJuego)} sub="Suma de target/valor de cotizaciones abiertas" icon="DollarSign" color="#F59E0B" />
        <SalesKpi label="Valor ganado" value={fmtM(valorGanado)} sub={`${ganadas.length} proyectos convertidos`} icon="TrendingUp" color="#0B3D91" />
      </div>

      {/* B: Funnel de conversión + Motivos de pérdida */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="col-span-2 p-5">
          <CardHeader title="Funnel de conversión" subtitle={`De recibida a ganada · ${recibidasMes} solicitudes en total`} />
          <div className="px-1 pt-3 space-y-2.5">
            {funnel.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-24 text-[12px] text-ink-muted shrink-0">{f.label}</span>
                <div className="flex-1 h-7 bg-gray-100 rounded-md overflow-hidden">
                  <div className="h-full rounded-md flex items-center justify-end px-2 transition-all duration-500"
                    style={{ width: `${Math.max(8, (f.count / funnelMax) * 100)}%`, background: TONE[f.tone] }}>
                    <span className="text-[11px] font-bold text-white num">{f.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="¿Por qué perdemos?" subtitle={`${perdidas.length} cotizaciones perdidas`} />
          <div className="pt-3">
            {reasons.length === 0 ? (
              <p className="text-[12.5px] text-ink-muted text-center py-8">Sin pérdidas registradas 🎉</p>
            ) : (
              <div className="space-y-3">
                {reasons.map((r, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] text-ink">{r.label}</span>
                      <span className="text-[12px] text-ink-muted num">{r.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-red-400 rounded-full" style={{ width: `${(r.count / reasonsTotal) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* C: Margen estimado por cotización (target venta vs costo proveedor) */}
      <Card>
        <CardHeader title="Margen estimado por cotización" subtitle="Target de venta vs. costo de proveedor · solo cotizaciones con datos capturados" />
        {conMargen.length === 0 ? (
          <div className="px-5 pb-8 pt-2 text-center">
            <Icon name="DollarSign" size={24} className="text-ink-faint mx-auto" />
            <p className="text-[13px] text-ink-muted mt-2">Aún no hay cotizaciones con target de venta capturado.</p>
            <p className="text-[12px] text-ink-faint mt-1">Captura el target y el proveedor al crear una solicitud para ver el margen aquí.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-ink-faint border-b border-line">
                  <th className="text-left font-semibold px-5 py-2.5">Cliente</th>
                  <th className="text-left font-semibold px-3 py-2.5">Proveedor</th>
                  <th className="text-left font-semibold px-3 py-2.5">Unidad</th>
                  <th className="text-right font-semibold px-3 py-2.5">Target venta</th>
                  <th className="text-left font-semibold px-5 py-2.5">Estado</th>
                </tr>
              </thead>
              <tbody>
                {conMargen.map((r, i) => {
                  const estado = ganadas.includes(r) ? 'Ganada' : enviadas.includes(r) ? 'Enviada' : 'En proceso';
                  const tone = estado === 'Ganada' ? 'good' : estado === 'Enviada' ? 'warn' : 'info';
                  return (
                    <tr key={i} className="border-b border-line/60 hover:bg-gray-50/60">
                      <td className="px-5 py-3 font-medium text-ink">{r.client}</td>
                      <td className="px-3 py-3 text-ink-muted">{r.provider || '—'}</td>
                      <td className="px-3 py-3 text-ink-muted">{r.unit || '—'}</td>
                      <td className="px-3 py-3 text-right num font-medium text-ink">{r.target || '—'}</td>
                      <td className="px-5 py-3"><StatusChip tone={tone}>{estado}</StatusChip></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// KPI card simple, sin sparkline de ejemplo — solo el número real.
function SalesKpi({ label, value, sub, icon, color }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className="inline-flex w-9 h-9 rounded-lg items-center justify-center" style={{ background: color + '18', color }}>
          <Icon name={icon} size={17} />
        </span>
      </div>
      <p className="text-[26px] font-semibold text-ink num mt-3 leading-none">{value}</p>
      <p className="text-[12.5px] font-medium text-ink mt-2">{label}</p>
      <p className="text-[11px] text-ink-muted mt-1 leading-snug">{sub}</p>
    </Card>
  );
}

window.ViewDashboard = ViewDashboard;
window.Sparkline = Sparkline;
