// View — Control de cambios de cotizaciones (dashboard global)
// Agrega todos los cambios registrados sobre cotizaciones a lo largo de los
// proyectos: % venta, forma de venta, gastos administrativos, tarifa, volumen,
// vigencia, penalizaciones, combustible, otros.

const CC_CATEGORIES = [
  '% Venta', 'Forma de venta', 'Gastos admin', 'Tarifa',
  'Volumen', 'Vigencia', 'Penalizaciones', 'Combustible', 'Otros',
];

// Campos sugeridos según la categoría del cambio. "Otra" abre captura libre.
const CC_FIELDS_BY_CAT = {
  '% Venta':        ['Margen comercial', 'UAI', 'Utilidad objetivo', 'Otra'],
  'Forma de venta': ['Contado', 'Crédito 30 días', 'Crédito 60 días', 'Crédito 90 días', 'Otra'],
  'Gastos admin':   ['G. Administración', 'Overhead', 'Gastos fijos', 'Gastos financieros', 'Otra'],
  'Tarifa':         ['Tarifa por km', 'Tarifa por viaje', 'Tarifa redondo', 'Tarifa sencillo', 'Casetas', 'Otra'],
  'Volumen':        ['Viajes/mes', 'Viajes/semana', 'Número de unidades', 'Toneladas', 'Otra'],
  'Vigencia':       ['Fecha inicio', 'Fecha fin', 'Plazo (días)', 'Renovación', 'Otra'],
  'Penalizaciones': ['Penalización por demora', 'Penalización por cancelación', 'Estadías', 'Otra'],
  'Combustible':    ['Precio diésel', 'Rendimiento km/L', 'Bono operador', 'Cláusula de ajuste', 'Otra'],
  'Otros':          ['Otra'],
};

const CC_CAT_STYLE = {
  '% Venta':         { bg:'#DBEAFE', fg:'#1E40AF', bar:'#3B82F6' },
  'Forma de venta':  { bg:'#E0E7FF', fg:'#3730A3', bar:'#6366F1' },
  'Gastos admin':    { bg:'#FEF3C7', fg:'#92400E', bar:'#F59E0B' },
  'Tarifa':          { bg:'#FCE7F3', fg:'#9D174D', bar:'#EC4899' },
  'Volumen':         { bg:'#D1FAE5', fg:'#065F46', bar:'#10B981' },
  'Vigencia':        { bg:'#F3E8FF', fg:'#6B21A8', bar:'#8B5CF6' },
  'Penalizaciones':  { bg:'#FEE2E2', fg:'#B91C1C', bar:'#EF4444' },
  'Combustible':     { bg:'#FFEDD5', fg:'#9A3412', bar:'#F97316' },
  'Otros':           { bg:'#E5E7EB', fg:'#374151', bar:'#6B7280' },
};

const CC_STATUS_TONE = {
  'Aplicado':       'good',
  'Pendiente':      'info',
  'En negociación': 'warn',
  'Rechazado':      'crit',
};

const CC_ORIGIN_STYLE = {
  'Cliente':              { bg:'#DBEAFE', fg:'#1E40AF' },
  'Interno - Comercial':  { bg:'#E0E7FF', fg:'#3730A3' },
  'Interno - Finanzas':   { bg:'#FEF3C7', fg:'#92400E' },
  'Interno - Ops':        { bg:'#D1FAE5', fg:'#065F46' },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function CCAllChanges() {
  const { state } = useApp();
  const map = state.changeLog || {};
  return React.useMemo(() => {
    const out = [];
    Object.keys(map).forEach(pid => {
      (map[pid] || []).forEach(c => out.push({ ...c, projectId: c.projectId || pid }));
    });
    out.sort((a, b) => (b.iso || '').localeCompare(a.iso || ''));
    return out;
  }, [map]);
}

function CCKpiCard({ label, value, sub, tone='info', icon }) {
  const tones = {
    good: { bar:'#10B981', fg:'text-emerald-600' },
    warn: { bar:'#F59E0B', fg:'text-amber-600' },
    crit: { bar:'#EF4444', fg:'text-red-600' },
    info: { bar:'#3B82F6', fg:'text-blue-600' },
  };
  const t = tones[tone] || tones.info;
  return (
    <div className="relative bg-white border border-line rounded-xl shadow-card p-5 overflow-hidden">
      <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: t.bar }} />
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] uppercase tracking-wider font-medium text-ink-muted">{label}</p>
        {icon && <span className="text-ink-faint shrink-0"><Icon name={icon} size={14} /></span>}
      </div>
      <p className="mt-2 text-[24px] font-bold tracking-tight text-ink num leading-none">{value}</p>
      {sub && <p className={`mt-2 text-[12px] font-medium ${t.fg}`}>{sub}</p>}
    </div>
  );
}

// Horizontal stacked bar by category (counts) with mini-legend per category.
function CCCategoryBars({ rows, total }) {
  const max = Math.max(1, ...rows.map(r => r.count));
  return (
    <div className="px-5 pb-5 space-y-2.5">
      {rows.map(r => {
        const w = (r.count / max) * 100;
        const cs = CC_CAT_STYLE[r.cat] || CC_CAT_STYLE.Otros;
        const pct = total ? Math.round((r.count / total) * 100) : 0;
        return (
          <div key={r.cat} className="grid grid-cols-[120px_1fr_auto] items-center gap-3">
            <span className="text-[12px] text-ink truncate">{r.cat}</span>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width:`${w}%`, background: cs.bar }} />
            </div>
            <span className="text-[11.5px] num font-medium text-ink-muted tabular-nums w-16 text-right">
              <span className="text-ink font-semibold">{r.count}</span>
              <span className="text-ink-faint"> · {pct}%</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Donut chart using SVG, no external lib.
function CCDonut({ slices, size=180, thickness=24 }) {
  const r = size / 2 - thickness / 2;
  const cx = size / 2, cy = size / 2;
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F3F4F6" strokeWidth={thickness} />
      {slices.map((s, i) => {
        const frac = s.value / total;
        const len = 2 * Math.PI * r;
        const dash = `${frac * len} ${len}`;
        const offset = -acc * len;
        acc += frac;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={s.color} strokeWidth={thickness}
            strokeDasharray={dash} strokeDashoffset={offset}
            transform={`rotate(-90 ${cx} ${cy})`} />
        );
      })}
      <text x={cx} y={cy - 4} textAnchor="middle" className="num"
            style={{ fontSize:24, fontWeight:700, fill:'#111827' }}>{total}</text>
      <text x={cx} y={cy + 14} textAnchor="middle"
            style={{ fontSize:10, fill:'#6B7280', textTransform:'uppercase', letterSpacing:'0.05em' }}>cambios</text>
    </svg>
  );
}

// Weekly trend line (simple SVG)
function CCTrend({ buckets, height=120 }) {
  if (!buckets.length) return null;
  const w = 560, h = height, pad = 24;
  const max = Math.max(1, ...buckets.map(b => b.count));
  const step = (w - pad * 2) / Math.max(1, buckets.length - 1);
  const points = buckets.map((b, i) => {
    const x = pad + i * step;
    const y = h - pad - (b.count / max) * (h - pad * 2);
    return [x, y];
  });
  const path = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const area = `${path} L ${points[points.length - 1][0]} ${h - pad} L ${points[0][0]} ${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
      {/* grid */}
      {[0.25, 0.5, 0.75].map(f => (
        <line key={f} x1={pad} y1={pad + f*(h-pad*2)} x2={w-pad} y2={pad + f*(h-pad*2)}
              stroke="#F3F4F6" strokeWidth="1" />
      ))}
      <path d={area} fill="#0B3D91" fillOpacity="0.06" />
      <path d={path} fill="none" stroke="#0B3D91" strokeWidth="1.8" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#fff" stroke="#0B3D91" strokeWidth="1.6" />
      ))}
      {buckets.map((b, i) => {
        const x = pad + i * step;
        return (
          <text key={i} x={x} y={h - 6} textAnchor="middle"
                style={{ fontSize:9.5, fill:'#9CA3AF' }}>{b.label}</text>
        );
      })}
    </svg>
  );
}

function CCStatusChip({ status }) {
  const tone = CC_STATUS_TONE[status] || 'info';
  return <StatusChip tone={tone}>{status}</StatusChip>;
}

function CCCatChip({ cat }) {
  const cs = CC_CAT_STYLE[cat] || CC_CAT_STYLE.Otros;
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider whitespace-nowrap"
          style={{ background: cs.bg, color: cs.fg }}>{cat}</span>
  );
}

function CCOriginChip({ who }) {
  const cs = CC_ORIGIN_STYLE[who] || { bg:'#E5E7EB', fg:'#374151' };
  const short = who.replace(/^Interno - /, '');
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap"
          style={{ background: cs.bg, color: cs.fg }}>{short}</span>
  );
}

function CCImpactCell({ impact, value }) {
  if (!value && (!impact || impact === '—')) {
    return <span className="text-[12px] text-ink-faint num">—</span>;
  }
  if (!value) {
    return <span className="text-[12px] text-ink-muted">{impact}</span>;
  }
  const cls = value > 0 ? 'text-emerald-600' : 'text-red-600';
  const sign = value > 0 ? '▲' : '▼';
  return (
    <span className={`text-[12.5px] font-semibold num ${cls}`}>
      {sign} {impact}
    </span>
  );
}

// ─── Modal: registrar nuevo cambio (proyecto + categoría + impacto…) ────────
function openChangeModal({ projectId, projectName, fromVersion, dispatch, onAfter }) {
  window.openModal({
    eyebrow:'Control de cambios',
    title: projectName ? `Registrar cambio — ${projectName}` : 'Registrar cambio de cotización',
    body: () => {
      const [cat, setCat] = React.useState('% Venta');
      const [field, setField] = React.useState('Margen comercial');
      const [fieldOtra, setFieldOtra] = React.useState('');
      const [before, setBefore] = React.useState('');
      const [after, setAfter] = React.useState('');
      const [reason, setReason] = React.useState('');
      const [origin, setOrigin] = React.useState('Cliente');
      const [requester, setRequester] = React.useState('');
      const [status, setStatus] = React.useState('Pendiente');
      const [impact, setImpact] = React.useState('');
      const [impactValue, setImpactValue] = React.useState('');
      const [delta, setDelta] = React.useState('');
      // Al cambiar de categoría, ajusta el campo al primer sugerido de esa categoría.
      const opcionesCampo = CC_FIELDS_BY_CAT[cat] || ['Otra'];
      React.useEffect(() => { setField(opcionesCampo[0]); setFieldOtra(''); }, [cat]);
      const fieldFinal = field === 'Otra' ? (fieldOtra.trim() || 'Otra') : field;
      React.useEffect(() => { window.__newCC = () => ({
        cat, field: fieldFinal, before, after, reason, origin, requester, status, impact, impactValue, delta,
      }); });
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Categoría</p>
              <select value={cat} onChange={e => setCat(e.target.value)}
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
                {CC_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Campo / partida</p>
              <select value={field} onChange={e => setField(e.target.value)}
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
                {opcionesCampo.map(f => <option key={f}>{f}</option>)}
              </select>
              {field === 'Otra' && (
                <input value={fieldOtra} onChange={e => setFieldOtra(e.target.value)} placeholder="Especifica el campo..."
                  className="w-full mt-2 bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Valor anterior</p>
              <input value={before} onChange={e => setBefore(e.target.value)} placeholder="Ej. 13.6%"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Valor nuevo</p>
              <input value={after} onChange={e => setAfter(e.target.value)} placeholder="Ej. 14.2%"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Δ delta</p>
              <input value={delta} onChange={e => setDelta(e.target.value)} placeholder="Ej. +0.6 pp"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Impacto $ (texto)</p>
              <input value={impact} onChange={e => setImpact(e.target.value)} placeholder="Ej. +$30K / mes"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Impacto numérico (miles MXN, signado)</p>
              <input value={impactValue} onChange={e => setImpactValue(e.target.value)} placeholder="Ej. 30 ó -45"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 num" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Origen</p>
              <select value={origin} onChange={e => setOrigin(e.target.value)}
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {Object.keys(CC_ORIGIN_STYLE).map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Solicitante</p>
              <input value={requester} onChange={e => setRequester(e.target.value)} placeholder="Ej. Gabriela Soto / EC"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Motivo / justificación</p>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
              placeholder="Describe por qué se solicita el cambio, contexto comercial u operativo..."
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 resize-none" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estado inicial</p>
            <div className="grid grid-cols-4 gap-2">
              {Object.keys(CC_STATUS_TONE).map(s => (
                <button key={s} type="button" onClick={() => setStatus(s)}
                  className={`px-2 py-2 rounded-lg border text-[12px] font-medium transition-colors ${status===s ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted hover:bg-gray-50'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    },
    confirmLabel:'Registrar cambio',
    onConfirm: () => {
      const d = window.__newCC && window.__newCC();
      if (!d || !d.field.trim() || !d.reason.trim()) {
        window.showToast('Completa campo y motivo', 'warning');
        return false;
      }
      const iv = parseFloat(d.impactValue) || 0;
      const tone = d.status === 'Aplicado' ? 'good' : d.status === 'Rechazado' ? 'crit' : d.status === 'En negociación' ? 'warn' : 'info';
      const today = new Date();
      const change = {
        id: window.uid('ch'),
        iso: today.toISOString().slice(0, 10),
        date: today.toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
        projectId, projectName: projectName || '—', client: '—',
        fromVersion: fromVersion || '—', toVersion: null,
        category: d.cat, field: d.field.trim(),
        before: d.before || '—', after: d.after || '—',
        delta: d.delta || '—',
        impact: d.impact || '—', impactValue: iv,
        requestedBy: d.origin, requester: d.requester || '—',
        reason: d.reason.trim(),
        status: d.status, approver: d.status === 'Aplicado' ? 'LM' : '—',
        tone,
      };
      dispatch({ type:'CHANGELOG.ADD', projectId, change });
      window.showToast(`Cambio "${d.field}" registrado`, 'success');
      onAfter && onAfter(change);
    },
  });
}
window.openChangeModal = openChangeModal;

// ─── Cards block ─────────────────────────────────────────────────────────────
function CCSummaryCards({ all, period }) {
  const total = all.length;
  const applied = all.filter(c => c.status === 'Aplicado').length;
  const pending = all.filter(c => c.status === 'Pendiente' || c.status === 'En negociación').length;
  const rejected = all.filter(c => c.status === 'Rechazado').length;
  const netImpact = all.filter(c => c.status === 'Aplicado').reduce((s, c) => s + (c.impactValue || 0), 0);
  const exposure = all.filter(c => c.status !== 'Rechazado').reduce((s, c) => s + (c.impactValue || 0), 0);

  const fmt = (n) => {
    if (n === 0) return '$0';
    const sign = n > 0 ? '+' : '−';
    return `${sign}$${Math.abs(n)}K`;
  };
  return (
    <div className="grid grid-cols-4 gap-4">
      <CCKpiCard label="Cambios totales" value={String(total)} sub={`${period}`} tone="info" icon="GitBranch" />
      <CCKpiCard label="Aplicados / Negociación" value={`${applied} / ${pending}`}
                 sub={`${total ? Math.round(applied/total*100) : 0}% aplicados`} tone="good" icon="CheckCircle" />
      <CCKpiCard label="Impacto neto aplicado" value={fmt(netImpact)} sub="MXN mensual" tone={netImpact >= 0 ? 'good' : 'crit'} icon="DollarSign" />
      <CCKpiCard label="Exposición en negociación" value={fmt(exposure - netImpact)}
                 sub={`${rejected} rechazados`} tone="warn" icon="AlertCircle" />
    </div>
  );
}

// ─── Main view ───────────────────────────────────────────────────────────────
function ViewChangeControl({ onOpenProject }) {
  const { state, dispatch } = useApp();
  const all = CCAllChanges();
  const [period, setPeriod] = React.useState('YTD');
  const [cat, setCat] = React.useState('Todas');
  const [status, setStatus] = React.useState('Todos');
  const [origin, setOrigin] = React.useState('Todos');
  const [q, setQ] = React.useState('');

  const periodFiltered = React.useMemo(() => {
    const now = new Date();
    if (period === '30d') {
      const cutoff = new Date(now); cutoff.setDate(now.getDate() - 30);
      return all.filter(c => new Date(c.iso) >= cutoff);
    }
    if (period === 'Q2') {
      return all.filter(c => { const d = new Date(c.iso); return d.getFullYear() === 2026 && d.getMonth() >= 3 && d.getMonth() <= 5; });
    }
    if (period === 'Q1') {
      return all.filter(c => { const d = new Date(c.iso); return d.getFullYear() === 2026 && d.getMonth() <= 2; });
    }
    return all;
  }, [all, period]);

  const filtered = React.useMemo(() => periodFiltered.filter(c =>
    (cat === 'Todas' || c.category === cat) &&
    (status === 'Todos' || c.status === status) &&
    (origin === 'Todos' || c.requestedBy === origin) &&
    (!q || `${c.projectName} ${c.field} ${c.reason} ${c.requester}`.toLowerCase().includes(q.toLowerCase()))
  ), [periodFiltered, cat, status, origin, q]);

  // Aggregations for charts (operate over period-filtered set, not text-filtered)
  const byCat = React.useMemo(() => CC_CATEGORIES.map(c => ({
    cat: c, count: periodFiltered.filter(x => x.category === c).length,
  })).sort((a, b) => b.count - a.count), [periodFiltered]);

  const byOrigin = React.useMemo(() => Object.keys(CC_ORIGIN_STYLE).map(o => ({
    label: o.replace(/^Interno - /, ''),
    full: o,
    value: periodFiltered.filter(x => x.requestedBy === o).length,
    color: { 'Cliente':'#3B82F6', 'Interno - Comercial':'#6366F1', 'Interno - Finanzas':'#F59E0B', 'Interno - Ops':'#10B981' }[o],
  })).filter(s => s.value > 0), [periodFiltered]);

  const byStatus = React.useMemo(() => Object.keys(CC_STATUS_TONE).map(s => ({
    status: s, count: periodFiltered.filter(x => x.status === s).length,
    color: { good:'#10B981', warn:'#F59E0B', info:'#3B82F6', crit:'#EF4444' }[CC_STATUS_TONE[s]],
  })), [periodFiltered]);

  // Weekly buckets (last 10 weeks of YTD)
  const weekly = React.useMemo(() => {
    if (!periodFiltered.length) return [];
    const dates = periodFiltered.map(c => new Date(c.iso));
    const minD = new Date(Math.min(...dates));
    const maxD = new Date(Math.max(...dates));
    minD.setDate(minD.getDate() - minD.getDay()); // Sunday
    const buckets = [];
    const cursor = new Date(minD);
    while (cursor <= maxD) {
      const start = new Date(cursor);
      const end = new Date(cursor); end.setDate(start.getDate() + 6);
      const count = periodFiltered.filter(c => {
        const d = new Date(c.iso); return d >= start && d <= end;
      }).length;
      buckets.push({
        start, end, count,
        label: start.toLocaleDateString('es-MX', { day:'2-digit', month:'short' }),
      });
      cursor.setDate(cursor.getDate() + 7);
    }
    return buckets;
  }, [periodFiltered]);

  // Top projects with most changes
  const topProjects = React.useMemo(() => {
    const m = {};
    periodFiltered.forEach(c => {
      if (!m[c.projectId]) m[c.projectId] = { projectId: c.projectId, name: c.projectName, client: c.client, count: 0, applied: 0, impact: 0 };
      m[c.projectId].count++;
      if (c.status === 'Aplicado') {
        m[c.projectId].applied++;
        m[c.projectId].impact += (c.impactValue || 0);
      }
    });
    return Object.values(m).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [periodFiltered]);

  const handleExport = () => window.downloadCSV('Control_de_cambios.csv', filtered,
    ['iso','projectName','client','category','field','before','after','delta','impact','impactValue','requestedBy','requester','status','fromVersion','toVersion','reason']);

  const handleNew = () => {
    // Opciones: TODOS los proyectos activos (incluye ganados) + propuestas enviadas.
    window.openModal({
      eyebrow:'Control de cambios',
      title:'¿Sobre qué proyecto o propuesta se registra el cambio?',
      body: () => {
        const projOpts = state.projects.map(p => ({ id:p.id, label:`${p.name} · ${p.client}`, group:'Proyectos activos' }));
        const rfqsAll = [
          ...(state.rfqs.proceso || []).map(r => ({ ...r, _et:'en cotización' })),
          ...(state.rfqs.enviadas || []).map(r => ({ ...r, _et:'propuesta enviada' })),
          ...(state.rfqs.pendientes || []).map(r => ({ ...r, _et:'por cotizar' })),
        ];
        const sentOpts = rfqsAll.map(r => ({ id:r.id, label:`${r.client} ${r.vertical||''} · ${r._et}`.trim(), group:'Solicitudes' }));
        const opts = [...projOpts, ...sentOpts];
        const [pid, setPid] = React.useState(opts[0]?.id || '__general__');
        React.useEffect(() => { window.__pickProj = () => pid; });
        return (
          <div className="space-y-2">
            <p className="text-[12.5px] text-ink-muted">Selecciona la cotización (proyecto o solicitud) cuyo cambio se va a registrar. El cambio quedará en su historial.</p>
            <select value={pid} onChange={e => setPid(e.target.value)}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
              {projOpts.length > 0 && <optgroup label="Proyectos activos">
                {projOpts.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
              </optgroup>}
              {sentOpts.length > 0 && <optgroup label="Solicitudes">
                {sentOpts.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
              </optgroup>}
              <option value="__general__">— Cambio general (sin cotización específica) —</option>
            </select>
          </div>
        );
      },
      confirmLabel:'Siguiente',
      onConfirm: () => {
        const pid = window.__pickProj && window.__pickProj();
        const proj = state.projects.find(p => p.id === pid);
        const rfqsAll = [...(state.rfqs.proceso||[]), ...(state.rfqs.enviadas||[]), ...(state.rfqs.pendientes||[])];
        const sent = rfqsAll.find(r => r.id === pid);
        let name, realPid;
        if (proj) { name = proj.name; realPid = pid; }
        else if (sent) { name = `${sent.client} ${sent.vertical||''}`.trim(); realPid = pid; }
        else { name = 'Cambio general'; realPid = 'general'; }
        const versions = state.quotes[realPid] || [];
        const lastV = versions[versions.length - 1]?.v || versions[versions.length - 1]?.version || '—';
        setTimeout(() => openChangeModal({ projectId: realPid, projectName: name, fromVersion: lastV, dispatch }), 50);
      },
    });
  };

  const periodOpts = [
    { id:'30d', label:'Últimos 30 días' },
    { id:'Q1',  label:'Q1 2026' },
    { id:'Q2',  label:'Q2 2026' },
    { id:'YTD', label:'YTD' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Control de cambios · Cotizaciones</h1>
          <p className="text-[12.5px] text-ink-muted mt-1" style={{textWrap:'pretty'}}>
            Registro y análisis de modificaciones a propuestas comerciales — % venta, forma de venta, gastos administrativos, tarifas, volúmenes y otras partidas.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Exportar</Btn>
          {window.__canEdit() && <Btn variant="primary" size="md" icon="Plus" onClick={handleNew}>Registrar cambio</Btn>}
        </div>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2 flex-wrap">
        {periodOpts.map(p => (
          <FilterChip key={p.id} active={period === p.id} onClick={() => setPeriod(p.id)}>{p.label}</FilterChip>
        ))}
        <span className="ml-2 text-ink-faint">·</span>
        <select value={cat} onChange={e => setCat(e.target.value)}
          className="bg-white border border-line rounded-lg px-3 py-1.5 text-[12.5px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15">
          <option value="Todas">Todas las categorías</option>
          {CC_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="bg-white border border-line rounded-lg px-3 py-1.5 text-[12.5px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15">
          <option value="Todos">Todos los estados</option>
          {Object.keys(CC_STATUS_TONE).map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={origin} onChange={e => setOrigin(e.target.value)}
          className="bg-white border border-line rounded-lg px-3 py-1.5 text-[12.5px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15">
          <option value="Todos">Todos los orígenes</option>
          {Object.keys(CC_ORIGIN_STYLE).map(o => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* KPIs */}
      <CCSummaryCards all={periodFiltered} period={periodOpts.find(p => p.id === period)?.label || ''} />

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader title="Cambios por categoría" subtitle="Frecuencia de partidas modificadas en el periodo" />
          <CCCategoryBars rows={byCat} total={periodFiltered.length} />
        </Card>

        <Card>
          <CardHeader title="Origen del cambio" subtitle="Quién lo solicita" />
          <div className="px-5 pb-5">
            <div className="flex items-center justify-center mb-3">
              <CCDonut slices={byOrigin} />
            </div>
            <ul className="space-y-1.5">
              {byOrigin.map(s => (
                <li key={s.full} className="flex items-center gap-2 text-[12px]">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
                  <span className="text-ink-muted flex-1">{s.label}</span>
                  <span className="num font-semibold text-ink">{s.value}</span>
                  <span className="text-ink-faint num">
                    {periodFiltered.length ? `· ${Math.round(s.value/periodFiltered.length*100)}%` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* Trend + Top projects */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader title="Tendencia semanal" subtitle="Cambios registrados por semana en el periodo" />
          <div className="px-3 pb-4">
            <CCTrend buckets={weekly} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Proyectos con más cambios" subtitle="Top 5 en el periodo" />
          <ul className="px-5 pb-5 space-y-3">
            {topProjects.length === 0 && (
              <li className="py-4 text-center text-[12px] text-ink-muted">Sin cambios registrados en este periodo.</li>
            )}
            {topProjects.map(p => {
              const impactCls = p.impact > 0 ? 'text-emerald-600' : p.impact < 0 ? 'text-red-600' : 'text-ink-faint';
              const impactTxt = p.impact === 0 ? '$0' : `${p.impact > 0 ? '+' : '−'}$${Math.abs(p.impact)}K`;
              return (
                <li key={p.projectId} className="flex items-center gap-3 border-b border-line last:border-0 pb-3 last:pb-0">
                  <button onClick={() => onOpenProject && onOpenProject(p.projectId)}
                    className="flex-1 text-left min-w-0 hover:text-esgari-700 transition-colors">
                    <p className="text-[13px] font-medium text-ink truncate">{p.name}</p>
                    <p className="text-[11px] text-ink-faint">{p.client} · {p.applied}/{p.count} aplicados</p>
                  </button>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] font-bold text-ink num leading-none">{p.count}</p>
                    <p className={`text-[11px] font-semibold num mt-0.5 ${impactCls}`}>{impactTxt}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Status breakdown bar */}
      <Card>
        <CardHeader title="Estado de los cambios" subtitle={`${periodFiltered.length} cambios en el periodo`} />
        <div className="px-5 pb-5">
          <div className="flex h-3 rounded-full overflow-hidden">
            {byStatus.map(s => {
              const pct = periodFiltered.length ? (s.count / periodFiltered.length) * 100 : 0;
              if (!pct) return null;
              return <div key={s.status} style={{ width:`${pct}%`, background: s.color }} title={`${s.status}: ${s.count}`} />;
            })}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {byStatus.map(s => (
              <div key={s.status} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
                <span className="text-[12px] text-ink-muted flex-1">{s.status}</span>
                <span className="text-[13px] font-semibold text-ink num">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabla maestro */}
      <Card>
        <CardHeader
          title="Registro detallado"
          subtitle={`${filtered.length} cambio${filtered.length === 1 ? '' : 's'} con los filtros actuales`}
          action={
            <label className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={13} /></span>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar proyecto, campo, motivo..."
                className="w-72 bg-gray-50 border border-transparent focus:bg-white focus:border-line focus:outline-none focus:ring-2 focus:ring-esgari-500/15 rounded-lg pl-7 pr-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint" />
            </label>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Fecha</th>
                <th className="px-3 py-2.5 font-medium">Proyecto</th>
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
              {filtered.length === 0 && (
                <tr><td colSpan="9" className="px-5 py-12 text-center text-[12.5px] text-ink-muted">
                  Sin cambios con los filtros actuales. Limpia filtros o usa <span className="font-semibold text-ink">+ Registrar cambio</span>.
                </td></tr>
              )}
              {filtered.map(c => (
                <tr key={c.id} className="border-t border-line hover:bg-gray-50/60 transition-colors align-top">
                  <td className="px-5 py-3 text-ink-muted num whitespace-nowrap">{c.date}</td>
                  <td className="px-3 py-3">
                    <button onClick={() => onOpenProject && onOpenProject(c.projectId)}
                      className="text-left hover:text-esgari-700 transition-colors">
                      <p className="font-medium text-ink leading-snug">{c.projectName}</p>
                      <p className="text-[11px] text-ink-faint">{c.client}</p>
                    </button>
                  </td>
                  <td className="px-3 py-3"><CCCatChip cat={c.category} /></td>
                  <td className="px-3 py-3 min-w-[220px]">
                    <p className="font-medium text-ink">{c.field}</p>
                    <p className="text-[11.5px] text-ink-muted mt-0.5">
                      <span className="line-through text-ink-faint">{c.before}</span>
                      <span className="mx-1 text-ink-faint">→</span>
                      <span className="font-semibold text-ink">{c.after}</span>
                      <span className="ml-2 mono text-[10.5px] text-ink-faint">{c.delta}</span>
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <CCOriginChip who={c.requestedBy} />
                    <p className="text-[11px] text-ink-muted mt-1">{c.requester}</p>
                  </td>
                  <td className="px-3 py-3 mono text-[11.5px] text-ink-muted whitespace-nowrap">
                    {c.fromVersion}<span className="mx-1 text-ink-faint">→</span>{c.toVersion || <span className="text-amber-600">…</span>}
                  </td>
                  <td className="px-3 py-3"><CCImpactCell impact={c.impact} value={c.impactValue} /></td>
                  <td className="px-3 py-3"><CCStatusChip status={c.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconBtn title="Ver detalle" onClick={() => window.openModal({
                        eyebrow:'Cambio de cotización',
                        title: `${c.projectName} · ${c.field}`,
                        subtitle: `${c.date} · ${c.category}`,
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
                      <IconBtn title="Abrir proyecto" onClick={() => onOpenProject && onOpenProject(c.projectId)}><Icon name="ArrowUpRight" size={14} /></IconBtn>
                      <IconBtn title="Editar" onClick={() => window.openModal({
                        eyebrow:'Editar cambio',
                        title:`${c.projectName} · ${c.field}`,
                        body: () => {
                          const [before, setBefore] = React.useState(c.before || '');
                          const [after, setAfter] = React.useState(c.after || '');
                          const [reason, setReason] = React.useState(c.reason || '');
                          const [status, setStatus] = React.useState(c.status || 'Pendiente');
                          React.useEffect(() => { window.__editChange = () => ({ before, after, reason: reason.trim(), status, approver: status === 'Aplicado' ? 'LM' : c.approver }); });
                          return (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Antes</p>
                                  <input value={before} onChange={e => setBefore(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
                                </div>
                                <div>
                                  <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Después</p>
                                  <input value={after} onChange={e => setAfter(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
                                </div>
                              </div>
                              <div>
                                <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Motivo</p>
                                <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
                                  className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 resize-none" />
                              </div>
                              <div>
                                <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estatus</p>
                                <select value={status} onChange={e => setStatus(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                                  {['Pendiente','Aplicado','Rechazado'].map(s => <option key={s}>{s}</option>)}
                                </select>
                              </div>
                            </div>
                          );
                        },
                        confirmLabel:'Guardar cambios',
                        onConfirm: () => {
                          const d = window.__editChange && window.__editChange();
                          if (!d) return;
                          dispatch({ type:'CHANGELOG.UPDATE', projectId: c.projectId, id: c.id, patch: d });
                          window.showToast('Cambio actualizado', 'success');
                        },
                      })}><Icon name="Pencil" size={13} /></IconBtn>
                      <IconBtn title="Eliminar" onClick={() => window.confirmAction({
                        title:'Eliminar cambio',
                        message:`Se eliminará el cambio "${c.field}" de ${c.projectName}.`,
                        confirmLabel:'Eliminar', danger:true,
                        onConfirm: () => {
                          dispatch({ type:'CHANGELOG.REMOVE', projectId: c.projectId, id: c.id });
                          window.showToast('Cambio eliminado', 'info');
                        },
                      })}><Icon name="X" size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

window.ViewChangeControl = ViewChangeControl;
