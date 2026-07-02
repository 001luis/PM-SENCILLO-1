// View 3 — Bandeja de solicitudes RFQ
// Mide el funnel completo: Recibidas → Cotizadas → Propuesta → Ganadas / Perdidas
// con motivos de pérdida y tiempos de cierre.

// ─── Pequeños componentes locales ───────────────────────────────────────────

function FunnelStep({ label, count, value, pct, tone, isLast }) {
  const tones = {
    info:  { bg:'#EFF6FF', fg:'#1E40AF', bar:'#3B82F6' },
    warn:  { bg:'#FFFBEB', fg:'#92400E', bar:'#F59E0B' },
    good:  { bg:'#ECFDF5', fg:'#065F46', bar:'#10B981' },
    crit:  { bg:'#FEF2F2', fg:'#991B1B', bar:'#EF4444' },
  };
  const t = tones[tone] || tones.info;
  return (
    <div className="flex-1 min-w-0 flex items-stretch gap-2">
      <div className="flex-1 bg-white border border-line rounded-xl px-4 py-3 shadow-card">
        <p className="text-[10.5px] uppercase tracking-wider text-ink-faint font-medium">{label}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-[26px] font-semibold text-ink num leading-none">{count}</span>
          {pct != null && <span className="text-[11px] text-ink-muted">{pct}%</span>}
        </div>
        {value && <p className="text-[11.5px] text-ink-muted mt-1.5 num">{value}</p>}
        <div className="h-1 rounded-full mt-2.5" style={{ background: t.bar, opacity: 0.85 }}></div>
      </div>
      {!isLast && (
        <div className="flex items-center text-ink-faint">
          <Icon name="ChevronRight" size={16} />
        </div>
      )}
    </div>
  );
}

function ReasonBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-ink font-medium">{label}</span>
        <span className="text-ink-muted num">{count} <span className="text-ink-faint">· {pct}%</span></span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }}></div>
      </div>
    </div>
  );
}

function SlaBadge({ sla, overdue }) {
  if (overdue || sla < 0) {
    return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-50 text-red-700 text-[10.5px] font-medium"><Icon name="Clock" size={10} /> SLA vencido {Math.abs(sla)} h</span>;
  }
  if (sla <= 12) {
    return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10.5px] font-medium"><Icon name="Clock" size={10} /> Vence en {sla} h</span>;
  }
  return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-medium"><Icon name="Clock" size={10} /> SLA {sla} h</span>;
}

// ─── Row layouts por estado ─────────────────────────────────────────────────

function RfqRow({ r, onStart, onEdit, onDiscard, onDelete, onDownload, onShowDetail }) {
  const handleMore = (anchor) => window.showDropdown(anchor, ({close}) => (
    <ul className="py-1">
      <li><button onClick={() => { close(); onEdit(r); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="Pencil" size={13} className="text-ink-muted" /> Editar solicitud</button></li>
      <li><button onClick={() => { close(); onShowDetail(r); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="Activity" size={13} className="text-ink-muted" /> Ver detalle</button></li>
      <li><button onClick={() => { close(); window.showToast('Reasignando solicitud...', 'info'); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="UserPlus" size={13} className="text-ink-muted" /> Reasignar</button></li>
      <li><button onClick={() => { close(); onDownload(r); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink hover:bg-gray-50 flex items-center gap-2"><Icon name="Download" size={13} className="text-ink-muted" /> Descargar RFQ</button></li>
      <li><div className="my-1 border-t border-line" /></li>
      <li><button onClick={() => { close(); onDiscard(r); }} className="w-full text-left px-4 py-2 text-[12.5px] text-ink-muted hover:bg-gray-50 flex items-center gap-2"><Icon name="X" size={13} /> Descartar (quitar de bandeja)</button></li>
      <li><button onClick={() => { close(); onDelete(r); }} className="w-full text-left px-4 py-2 text-[12.5px] text-red-600 hover:bg-red-50 flex items-center gap-2"><Icon name="Trash2" size={13} /> Eliminar permanentemente</button></li>
    </ul>
  ), 240);

  return (
    <div className="bg-white border border-line rounded-xl shadow-card hover:shadow-pop hover:border-gray-300 transition-all duration-150 p-4 flex items-center gap-4">
      <ClientAvatar name={r.client} size={44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="text-[14px] font-semibold text-ink">{r.client}</h3>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-muted">{r.vertical}</span>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-faint">Recibida {r.received}</span>
          {r.sla != null && <SlaBadge sla={r.sla} overdue={r.overdue} />}
        </div>
        <div className="flex items-center gap-3 flex-wrap text-[12px] text-ink-muted">
          <TypeChip type={r.type} size="sm" />
          {r.vendedor && r.vendedor !== '—' && <span className="inline-flex items-center gap-1"><Icon name="User" size={12} className="text-ink-faint" /> {r.vendedor}</span>}
          {r.unit && r.unit !== '—' && <span className="inline-flex items-center gap-1"><Icon name="Truck" size={12} className="text-ink-faint" /> {r.unit}</span>}
          {r.volume && r.volume !== '—' && <span className="inline-flex items-center gap-1"><Icon name="Package" size={12} className="text-ink-faint" /> <span className="num">{r.volume}</span></span>}
          {r.geo && <span className="inline-flex items-center gap-1"><Icon name="MapPin" size={12} className="text-ink-faint" />{r.geo}</span>}
          {r.rutas && r.rutas.length > 1 && <span className="inline-flex items-center gap-1 text-esgari-700 font-medium"><Icon name="Layers" size={12} /> {r.rutas.length} rutas</span>}
          {r.limite && r.limite !== '—' && <span className="inline-flex items-center gap-1"><Icon name="Calendar" size={12} className="text-ink-faint" /> {r.limite}</span>}
          {r.seguimiento && <span className="inline-flex items-center gap-1 text-emerald-600"><Icon name="CheckCircle2" size={12} /> Con seguimiento</span>}
          {r.value && r.value !== '—' && <span className="inline-flex items-center gap-1 text-ink"><Icon name="DollarSign" size={12} className="text-ink-faint" /><span className="font-medium num">{r.value}</span></span>}
          {r.file && r.file !== '—' && (
            <button onClick={() => onDownload(r)} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-line bg-gray-50 hover:bg-white hover:border-gray-300 transition-colors">
              <Icon name="Paperclip" size={11} className="text-red-500" />
              <span className="mono text-[11px] text-ink">{r.file}</span>
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Btn variant="primary" size="md" icon="Zap" onClick={() => onStart(r)}>Iniciar cotización</Btn>
        <button onClick={(e) => handleMore(e.currentTarget)}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors">
          <Icon name="MoreHorizontal" size={16} />
        </button>
      </div>
    </div>
  );
}

function WonRow({ r, onDelete }) {
  return (
    <div className="bg-white border border-line rounded-xl shadow-card p-4 flex items-center gap-4">
      <div className="w-1 self-stretch rounded-full bg-emerald-500"></div>
      <ClientAvatar name={r.client} size={44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="text-[14px] font-semibold text-ink">{r.project}</h3>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-muted">{r.client}</span>
          <StatusChip tone="good">Ganada</StatusChip>
        </div>
        <div className="flex items-center gap-3 flex-wrap text-[12px] text-ink-muted">
          <TypeChip type={r.type} size="sm" />
          <span className="inline-flex items-center gap-1 text-ink"><Icon name="DollarSign" size={12} className="text-ink-faint" /><span className="font-medium num">{r.value}</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="Percent" size={12} className="text-ink-faint" /><span className="num">Margen {r.margin}%</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="Clock" size={12} className="text-ink-faint" /><span className="num">{r.daysToClose} d para cerrar</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="CheckCircle" size={12} className="text-emerald-500" /> Cerrada {r.closed}</span>
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        <Avatar initials={r.pm} size={28} />
        <IconBtn title="Eliminar" onClick={() => onDelete(r)}><Icon name="Trash2" size={14} className="text-ink-muted" /></IconBtn>
      </div>
    </div>
  );
}

function LostRow({ r, onViewLesson, onDelete }) {
  const reasonTone = { 'Precio':'crit','Tiempo respuesta':'warn','Capacidad':'warn','Cobertura':'info' };
  return (
    <div className="bg-white border border-line rounded-xl shadow-card p-4 flex items-start gap-4">
      <div className="w-1 self-stretch rounded-full bg-red-500"></div>
      <ClientAvatar name={r.client} size={44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="text-[14px] font-semibold text-ink">{r.project}</h3>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-muted">{r.client}</span>
          <StatusChip tone={reasonTone[r.reason] || 'warn'}>Perdida · {r.reason}</StatusChip>
        </div>
        <p className="text-[12.5px] text-ink mt-1.5">{r.detail}</p>
        <div className="flex items-center gap-3 flex-wrap text-[12px] text-ink-muted mt-2">
          <TypeChip type={r.type} size="sm" />
          <span className="inline-flex items-center gap-1"><Icon name="DollarSign" size={12} className="text-ink-faint" /><span className="num">{r.value}</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="Award" size={12} className="text-ink-faint" /> Ganó: <span className="text-ink font-medium">{r.winner}</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="Clock" size={12} className="text-ink-faint" /><span className="num">{r.daysToClose} d</span></span>
          <span className="inline-flex items-center gap-1"><Icon name="X" size={12} className="text-red-500" /> Cerrada {r.closed}</span>
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        <Btn variant="ghost" size="sm" icon="FileText" onClick={() => onViewLesson(r)}>Lección</Btn>
        <Avatar initials={r.pm} size={28} />
        <IconBtn title="Eliminar" onClick={() => onDelete(r)}><Icon name="Trash2" size={14} className="text-ink-muted" /></IconBtn>
      </div>
    </div>
  );
}

function InProgressRow({ r, onMarkWon, onMarkLost, onSend, onEdit }) {
  return (
    <div className="bg-white border border-line rounded-xl shadow-card p-4 flex items-center gap-4">
      <ClientAvatar name={r.client} size={44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="text-[14px] font-semibold text-ink">{r.client}</h3>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-muted">{r.vertical}</span>
          <StatusChip tone="info">En cotización</StatusChip>
        </div>
        <div className="flex items-center gap-3 flex-wrap text-[12px] text-ink-muted">
          <TypeChip type={r.type} size="sm" />
          {r.vendedor && r.vendedor !== '—' && <span className="inline-flex items-center gap-1"><Icon name="User" size={12} className="text-ink-faint" /> {r.vendedor}</span>}
          {r.volume && r.volume !== '—' && <><span className="num">{r.volume}</span><span>·</span></>}
          {r.geo && <span>{r.geo}</span>}
          {r.rutas && r.rutas.length > 1 && <span className="inline-flex items-center gap-1 text-esgari-700 font-medium"><Icon name="Layers" size={12} /> {r.rutas.length} rutas</span>}
          {r.limite && r.limite !== '—' && <><span>·</span><span className="inline-flex items-center gap-1"><Icon name="Calendar" size={12} className="text-ink-faint" /> {r.limite}</span></>}
          {r.value && r.value !== '—' && <><span>·</span><span className="num text-ink font-medium">{r.value}</span></>}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Btn variant="ghost" size="sm" icon="Pencil" onClick={() => onEdit(r)}>Editar</Btn>
        <Btn variant="outline" size="sm" icon="X" onClick={() => onMarkLost(r)}>Perdida</Btn>
        <Btn variant="outline" size="sm" icon="Send" onClick={() => onSend(r)}>Enviar propuesta</Btn>
        <Btn variant="primary" size="sm" icon="CheckCircle" onClick={() => onMarkWon(r)}>Ganada</Btn>
      </div>
    </div>
  );
}

// Fila para propuestas enviadas (esperando respuesta del cliente).
function SentRow({ r, onMarkWon, onMarkLost }) {
  return (
    <div className="bg-white border border-line rounded-xl shadow-card p-4 flex items-center gap-4">
      <ClientAvatar name={r.client} size={44} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="text-[14px] font-semibold text-ink">{r.client}</h3>
          <span className="text-ink-faint">·</span>
          <span className="text-[12px] text-ink-muted">{r.vertical}</span>
          <StatusChip tone="warn">Propuesta enviada</StatusChip>
        </div>
        <div className="flex items-center gap-3 flex-wrap text-[12px] text-ink-muted">
          <TypeChip type={r.type} size="sm" />
          <span className="num">{r.volume}</span>
          <span>·</span>
          <span>{r.geo}</span>
          {r.sentValue && <><span>·</span><span className="num text-ink font-medium">{r.sentValue}</span></>}
          <span>·</span>
          <span className="text-[11px]">Enviada {r.sentDate || 'hoy'}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Btn variant="outline" size="sm" icon="X" onClick={() => onMarkLost(r)}>Perdida</Btn>
        <Btn variant="primary" size="sm" icon="CheckCircle" onClick={() => onMarkWon(r)}>Ganada</Btn>
      </div>
    </div>
  );
}

// ─── Close-quote form (Ganada / Perdida) ───────────────────────────────────
const LOSS_REASONS_LIST = [
  { id:'Precio',            label:'Precio',             desc:'Tarifa fuera de rango competitivo',         color:'#EF4444' },
  { id:'Tiempo respuesta',  label:'Tiempo de respuesta', desc:'Llegamos tarde con la cotización',          color:'#F59E0B' },
  { id:'Capacidad',         label:'Capacidad',           desc:'No teníamos flota / cobertura suficiente',  color:'#8B5CF6' },
  { id:'Cobertura',         label:'Cobertura',           desc:'Ruta o región fuera de nuestro alcance',     color:'#3B82F6' },
  { id:'Servicio / SLA',    label:'Servicio / SLA',     desc:'Compromisos operativos no competitivos',     color:'#10B981' },
  { id:'Relación incumbente', label:'Relación incumbente', desc:'Cliente conservó proveedor actual',         color:'#6366F1' },
  { id:'Decisión interna',   label:'Decisión interna',   desc:'El cliente canceló o pospuso el proyecto',  color:'#6B7280' },
  { id:'Otro',              label:'Otro motivo',        desc:'Especificar en el detalle',                  color:'#9CA3AF' },
];

const LESSON_BY_REASON = {
  'Precio':              'Revisar tarifario y techo de margen objetivo en cuentas competidas. Considerar pricing dinámico por ruta.',
  'Tiempo respuesta':    'Reforzar SLA interno de 48 h; activar alerta automática a las 36 h.',
  'Capacidad':           'Validar disponibilidad de flota antes de cotizar volúmenes > 25 unidades.',
  'Cobertura':           'Evaluar alianzas con operadores locales en rutas no cubiertas.',
  'Servicio / SLA':      'Revisar compromisos de OTIF y ventanas de servicio en la propuesta.',
  'Relación incumbente': 'Construir relación a 6–12 meses; participar como segundo proveedor paíso.',
  'Decisión interna':    'Mantener seguimiento trimestral; cliente puede reactivar el proyecto.',
  'Otro':                'Documentar en bitácora para revisión en comité comercial.',
};

// Local form primitives (kept in this file so the modal doesn't depend on view-new-request).
function FieldLabel({ children, hint, required }) {
  return (
    <div className="flex items-end justify-between mb-1.5">
      <label className="text-[12px] font-medium text-ink">
        {children}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {hint && <span className="text-[11px] text-ink-faint">{hint}</span>}
    </div>
  );
}
function TextInput({ value, onChange, placeholder, prefix, suffix }) {
  return (
    <div className="flex items-center bg-white border border-line rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-esgari-500/15 focus-within:border-esgari-500 transition-all">
      {prefix && <span className="pl-3 text-ink-faint shrink-0">{prefix}</span>}
      <input
        type="text"
        value={value || ''}
        onChange={e => onChange && onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none bg-transparent"
      />
      {suffix && <span className="pr-3 text-ink-faint shrink-0 text-[12px]">{suffix}</span>}
    </div>
  );
}
function SelectInput({ value, onChange, options, placeholder = 'Selecciona…' }) {
  return (
    <div className="relative">
      <select
        value={value || ''}
        onChange={e => onChange && onChange(e.target.value)}
        className="w-full appearance-none bg-white border border-line rounded-lg px-3 py-2 pr-8 text-[13px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500 transition-all"
      >
        <option value="" disabled>{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none">
        <Icon name="ChevronDown" size={14} />
      </span>
    </div>
  );
}

function CloseQuoteModal({ rfq, kind, onCancel, onSubmit }) {
  // kind = 'won' | 'lost'
  const isLost = kind === 'lost';
  const [project, setProject]   = React.useState(`${rfq.client} ${rfq.vertical || ''}`.trim());
  const [value, setValue]       = React.useState(rfq.value || '');
  const [days, setDays]         = React.useState(8);
  const [margin, setMargin]     = React.useState(14.5);
  const [reason, setReason]     = React.useState('');
  const [winner, setWinner]     = React.useState('');
  const [gap, setGap]           = React.useState('');
  const [detail, setDetail]     = React.useState('');
  const [lesson, setLesson]     = React.useState('');
  const [notes, setNotes]       = React.useState('');

  React.useEffect(() => {
    if (reason) setLesson(LESSON_BY_REASON[reason] || '');
  }, [reason]);

  const canSubmit = isLost
    ? (reason && detail.trim().length >= 8)
    : (project.trim() && value.trim());

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (isLost) {
      onSubmit({ project, value, reason, winner, gap, detail, lesson, daysToClose: Number(days) || 0 });
    } else {
      onSubmit({ project, value, margin: Number(margin) || 0, daysToClose: Number(days) || 0, notes });
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-6 bg-ink/40 backdrop-blur-sm animate-[fadeIn_.15s_ease-out]" onClick={onCancel}>
      <div onClick={e => e.stopPropagation()}
           className="bg-white rounded-2xl shadow-pop w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-line">
        <div className="px-6 pt-5 pb-4 border-b border-line flex items-start justify-between gap-4">
          <div>
            <p className={`text-[10.5px] uppercase tracking-wider font-bold ${isLost ? 'text-red-600' : 'text-emerald-600'}`}>
              {isLost ? 'Registrar pérdida' : 'Registrar cotización ganada'}
            </p>
            <h2 className="text-[19px] font-semibold tracking-tight text-ink mt-0.5">
              {rfq.client} · {rfq.type}
            </h2>
            <p className="text-[12.5px] text-ink-muted mt-1">
              {isLost
                ? 'Captura por qué perdimos esta cotización — los datos alimentan el análisis de pérdidas y las acciones correctivas.'
                : 'Confirma los datos finales — quedará registrada como ganada del mes y se contará en el win rate.'}
            </p>
          </div>
          <IconBtn title="Cerrar" onClick={onCancel}><Icon name="X" size={16} /></IconBtn>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 scrollbar-thin space-y-5">
          {/* Datos básicos */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Nombre del proyecto</FieldLabel>
              <TextInput value={project} onChange={setProject} placeholder="Ej. Bimbo Norte Expansión" />
            </div>
            <div>
              <FieldLabel required>Valor cotizado</FieldLabel>
              <TextInput value={value} onChange={setValue} placeholder="$1.5M MXN/mes" />
            </div>
            <div>
              <FieldLabel>Días para cerrar</FieldLabel>
              <TextInput value={String(days)} onChange={v => setDays(v.replace(/[^0-9]/g,''))} placeholder="8" suffix="días" />
            </div>
            {!isLost ? (
              <div>
                <FieldLabel>Margen obtenido (%)</FieldLabel>
                <TextInput value={String(margin)} onChange={v => setMargin(v.replace(/[^0-9.]/g,''))} placeholder="14.5" suffix="%" />
              </div>
            ) : (
              <div>
                <FieldLabel>Brecha vs. competidor</FieldLabel>
                <TextInput value={gap} onChange={setGap} placeholder="-8% / +3 días / -10 unidades" />
              </div>
            )}
          </div>

          {isLost && (
            <>
              <div>
                <FieldLabel required>Motivo principal de pérdida</FieldLabel>
                <div className="grid grid-cols-2 gap-2">
                  {LOSS_REASONS_LIST.map(rs => {
                    const active = reason === rs.id;
                    return (
                      <button key={rs.id} onClick={() => setReason(rs.id)}
                        className={`flex items-start gap-3 px-3 py-2.5 rounded-lg border text-left transition-all duration-150 ${
                          active ? 'border-esgari-700 ring-2 ring-esgari-500/15 bg-esgari-50' : 'border-line bg-white hover:bg-gray-50 hover:border-gray-300'
                        }`}>
                        <span className="inline-flex w-7 h-7 rounded-md items-center justify-center shrink-0 mt-0.5"
                              style={{ background: rs.color + '22', color: rs.color }}>
                          <Icon name="AlertTriangle" size={13} />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[13px] font-semibold ${active ? 'text-esgari-700' : 'text-ink'}`}>{rs.label}</p>
                          <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">{rs.desc}</p>
                        </div>
                        {active && <Icon name="CheckCircle" size={15} className="text-esgari-700 shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Competidor que ganó</FieldLabel>
                  <TextInput value={winner} onChange={setWinner} placeholder="Ej. Transportes XYZ" />
                </div>
                <div>
                  <FieldLabel>Responsable del registro</FieldLabel>
                  <SelectInput value={rfq.pm || 'LM'} onChange={()=>{}} options={['LM','EC','OL','EM']} />
                </div>
              </div>

              <div>
                <FieldLabel required hint="Mínimo 8 caracteres">Detalle de la pérdida</FieldLabel>
                <textarea
                  value={detail}
                  onChange={e => setDetail(e.target.value)}
                  rows={3}
                  placeholder="Describe qué sucedió, quién decidió, contra qué nos comparamos…"
                  className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500 transition-all resize-none"
                />
              </div>

              <div>
                <FieldLabel>Lección aprendida / acción correctiva</FieldLabel>
                <textarea
                  value={lesson}
                  onChange={e => setLesson(e.target.value)}
                  rows={2}
                  placeholder="¿Qué haremos diferente la próxima vez?"
                  className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500 transition-all resize-none"
                />
                <p className="text-[11px] text-ink-faint mt-1">Sugerencia precargada según el motivo seleccionado — edítala libremente.</p>
              </div>
            </>
          )}

          {!isLost && (
            <div>
              <FieldLabel>Notas internas</FieldLabel>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                placeholder="Condiciones especiales, contactos, próximos pasos…"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500 transition-all resize-none"
              />
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-line bg-white flex items-center justify-between gap-3">
          <p className="text-[11.5px] text-ink-muted">
            {isLost
              ? 'Esta pérdida alimenta el bloque ¿ Por qué perdemos? y la matriz de aprendizajes.'
              : 'Esta cotización contará dentro del win rate del mes.'}
          </p>
          <div className="flex items-center gap-2">
            <Btn variant="ghost" size="md" onClick={onCancel}>Cancelar</Btn>
            <Btn variant={isLost ? 'dangerO' : 'primary'} size="md" icon={isLost ? 'X' : 'Check'}
                 onClick={handleSubmit}
                 className={canSubmit ? '' : 'opacity-50 pointer-events-none'}>
              {isLost ? 'Registrar pérdida' : 'Registrar ganada'}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Vista principal ────────────────────────────────────────────────────────

function ViewRfq() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = React.useState('pendientes');
  const [closeModal, setCloseModal] = React.useState(null); // { rfq, kind }

  const pendientes = state.rfqs.pendientes;
  const proceso    = state.rfqs.proceso;
  const enviadas   = state.rfqs.enviadas || [];
  const ganadas    = state.rfqs.ganadas || [];
  const perdidas   = state.rfqs.perdidas || [];
  const descartadas= state.rfqs.descartadas || [];

  // ── Métricas del mes ──
  const totalCerradas = ganadas.length + perdidas.length;
  const winRate = totalCerradas ? Math.round((ganadas.length / totalCerradas) * 100) : 0;
  const sumMonthlyMXN = (arr) => arr.reduce((s, r) => {
    const m = (r.value || '').match(/\$([\d.]+)/);
    return s + (m ? parseFloat(m[1]) : 0);
  }, 0);
  const valorGanado  = sumMonthlyMXN(ganadas).toFixed(1);
  const valorPerdido = sumMonthlyMXN(perdidas).toFixed(1);
  const valorEnJuego = sumMonthlyMXN([...pendientes, ...proceso]).toFixed(1);
  const avgDaysWin = ganadas.length
    ? Math.round(ganadas.reduce((s, r) => s + (r.daysToClose || 0), 0) / ganadas.length)
    : 0;
  const recibidasMes = pendientes.length + proceso.length + ganadas.length + perdidas.length + descartadas.length;
  const cotizadasMes = proceso.length + ganadas.length + perdidas.length;

  // ── Loss reasons aggregated from current perdidas list ──
  const reasonAgg = perdidas.reduce((m, r) => {
    m[r.reason] = (m[r.reason] || 0) + 1; return m;
  }, {});
  const reasonsTotal = perdidas.length || 1;
  const reasonColors = { 'Precio':'#EF4444','Tiempo respuesta':'#F59E0B','Capacidad':'#8B5CF6','Cobertura':'#3B82F6' };
  const reasons = Object.entries(reasonAgg)
    .map(([label, count]) => ({ label, count, color: reasonColors[label] || '#6B7280' }))
    .sort((a,b) => b.count - a.count);

  const tabs = [
    { id:'pendientes', label:'Por cotizar',      badge:pendientes.length },
    { id:'proceso',    label:'En cotización',    badge:proceso.length },
    { id:'enviadas',   label:'Propuesta enviada', badge:enviadas.length },
    { id:'ganadas',    label:'Ganadas',          badge:ganadas.length },
    { id:'perdidas',   label:'Perdidas',         badge:perdidas.length },
  ];

  const handleStart = (r) => {
    dispatch({ type:'RFQ.MOVE_TO_PROGRESS', id: r.id });
    window.showLoadingThenToast('Iniciando cotización...', `Cotización iniciada para ${r.client}`);
    setTimeout(() => setTab('proceso'), 700);
  };

  // Editar una solicitud (disponible en "Por cotizar" y "En cotización").
  const handleEditRfq = (r) => window.openModal({
    eyebrow:'Editar solicitud',
    title: r.client,
    size:'lg',
    body: () => {
      const cat = (state.catalogs) || {};
      const vendedores = cat.vendedores || ['Salvador Moreno','Jazmin','Victor'];
      const unidades = cat.unidades || [];
      const verticales = cat.verticales || [];
      const [modo, setModo] = React.useState(r.mode === 'completo' ? 'completo' : (r.cost && r.cost !== '—') || (r.volume && r.volume !== '—') ? 'completo' : 'rapido');
      const [client, setClient] = React.useState(r.client || '');
      const [vertical, setVertical] = React.useState(r.vertical || '');
      const [type, setType] = React.useState(r.type || 'SPOT');
      const [vendedor, setVendedor] = React.useState(r.vendedor || '');
      const [unit, setUnit] = React.useState(r.unit && r.unit !== '\u2014' ? r.unit : '');
      const [volume, setVolume] = React.useState(r.volume && r.volume !== '\u2014' ? r.volume : '');
      const [cost, setCost] = React.useState(r.cost && r.cost !== '\u2014' ? String(r.cost).replace(/[^\d.]/g,'') : '');
      const [target, setTarget] = React.useState(r.target && r.target !== '\u2014' ? String(r.target).replace(/[^\d.]/g,'') : '');
      const [provider, setProvider] = React.useState(r.provider && r.provider !== '\u2014' ? r.provider : '');
      const [value, setValue] = React.useState(r.value && r.value !== '\u2014' ? r.value : '');
      const [limite, setLimite] = React.useState(r.limite && r.limite !== '\u2014' ? r.limite : '');
      const [seguimiento, setSeguimiento] = React.useState(!!r.seguimiento);
      const [notes, setNotes] = React.useState(r.notes || '');
      const [priority, setPriority] = React.useState(r.priority || 'media');
      const [recipient, setRecipient] = React.useState(r.recipient && r.recipient !== '\u2014' ? r.recipient : '');
      const [targetDate, setTargetDate] = React.useState(r.targetDate && r.targetDate !== '\u2014' ? r.targetDate : '');
      const [likelihood, setLikelihood] = React.useState(r.likelihood || 'Media (40-70%)');
      const [ventana, setVentana] = React.useState(r.window || '24/7');
      const [files, setFiles] = React.useState(Array.isArray(r.files) ? r.files.map(f => ({ ...f })) : (r.file && r.file !== '\u2014' ? [{ id:'f0', name:r.file }] : []));
      const rutasIni = (r.rutas && r.rutas.length) ? r.rutas.map(x => ({ ...x })) : [{ origin:(r.geo||'').split('\u2192')[0] ? (r.geo||'').split('\u2192')[0].trim() : '', dest:(r.geo||'').split('\u2192')[1] ? (r.geo||'').split('\u2192')[1].trim() : '' }];
      const [rutas, setRutas] = React.useState(rutasIni);

      // Margen estimado en vivo
      const c = parseFloat(String(cost).replace(/[,$]/g,'')); const v = parseFloat(String(target).replace(/[,$]/g,''));
      const margen = (c && v && v > 0) ? ((v - c) / v * 100) : null;

      React.useEffect(() => { window.__editRfq = () => {
        const rutasLimpias = rutas.filter(x => x.origin || x.dest);
        return {
          client: client.trim() || r.client, vertical: vertical.trim() || 'Sin especificar', type, vendedor,
          unit: unit.trim() || '\u2014',
          volume: volume.trim() || '\u2014',
          cost: cost.trim() ? `$${cost.trim()} MXN` : '\u2014',
          target: target.trim() ? `$${target.trim()} MXN` : '\u2014',
          provider: provider.trim() || '\u2014',
          value: value.trim() || '\u2014',
          limite: limite.trim() || '\u2014', seguimiento, notes: notes.trim(), mode: modo,
          priority, recipient: recipient.trim() || '\u2014', targetDate: targetDate.trim() || '\u2014',
          likelihood, window: ventana, files,
          file: files[0] ? files[0].name : '\u2014',
          rutas: rutasLimpias,
          geo: rutasLimpias[0] ? `${rutasLimpias[0].origin} \u2192 ${rutasLimpias[0].dest}` : (r.geo || ''),
        };
      }; });

      const F = ({label, children, hint}) => (
        <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">{label}{hint && <span className="text-ink-faint normal-case font-normal"> \u00b7 {hint}</span>}</p>{children}</div>
      );
      const inp = "w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15";
      return (
        <div className="space-y-3">
          {/* Toggle modo rápido / completo */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
            <button onClick={() => setModo('rapido')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-all ${modo==='rapido'?'bg-white text-ink shadow-sm':'text-ink-muted'}`}>\u26a1 Rápida</button>
            <button onClick={() => setModo('completo')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-all ${modo==='completo'?'bg-white text-ink shadow-sm':'text-ink-muted'}`}>Completa</button>
          </div>

          {/* Datos esenciales (siempre) */}
          <div className="grid grid-cols-2 gap-3">
            <F label="Cliente"><input value={client} onChange={e => setClient(e.target.value)} className={inp} /></F>
            <F label="Categoría"><input value={vertical} onChange={e => setVertical(e.target.value)} list="vert-edit" className={inp} /><datalist id="vert-edit">{verticales.map(x => <option key={x} value={x} />)}</datalist></F>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <F label="Tipo"><select value={type} onChange={e => setType(e.target.value)} className={inp}><option>SPOT</option><option>DEDICADO</option></select></F>
            <F label="Vendedor"><select value={vendedor} onChange={e => setVendedor(e.target.value)} className={inp}><option value="">\u2014</option>{vendedores.map(x => <option key={x}>{x}</option>)}</select></F>
            <F label="Unidad"><input value={unit} onChange={e => setUnit(e.target.value)} list="unid-edit" className={inp} /><datalist id="unid-edit">{unidades.map(x => <option key={x} value={x} />)}</datalist></F>
          </div>

          {/* Rutas */}
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Rutas a cotizar</p>
            {rutas.map((rt, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 items-center mb-2">
                <input value={rt.origin} onChange={e => { const n=[...rutas]; n[i]={...n[i],origin:e.target.value}; setRutas(n); }} placeholder="Origen" className={inp} />
                <Icon name="ChevronRight" size={14} className="text-ink-faint" />
                <input value={rt.dest} onChange={e => { const n=[...rutas]; n[i]={...n[i],dest:e.target.value}; setRutas(n); }} placeholder="Destino" className={inp} />
                {rutas.length > 1
                  ? <button onClick={() => setRutas(rutas.filter((_,j)=>j!==i))} className="text-ink-faint hover:text-red-500 p-1.5"><Icon name="Trash2" size={14} /></button>
                  : <span className="w-7" />}
              </div>
            ))}
            <button onClick={() => setRutas([...rutas, { origin:'', dest:'' }])}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-esgari-700 hover:text-esgari-900">
              <Icon name="Plus" size={14} /> Agregar otra ruta
            </button>
          </div>

          {/* Compra / Venta (siempre editable: el usuario puede llenarlo) */}
          <div className="grid grid-cols-2 gap-3">
            <F label="Compra (costo)" hint="lo que cuesta"><input value={cost} onChange={e => setCost(e.target.value)} placeholder="10,000" className={inp} /></F>
            <F label="Venta (precio)" hint="lo que se cobra"><input value={target} onChange={e => setTarget(e.target.value)} placeholder="18,000" className={inp} /></F>
          </div>
          {margen != null && (
            <div className="flex items-center justify-between rounded-lg bg-gray-50 border border-line px-3 py-2">
              <span className="text-[12px] text-ink-muted">Margen estimado:</span>
              <span className="text-[13px] font-semibold num" style={{ color: margen >= 13 ? '#10B981' : margen >= 8 ? '#F59E0B' : '#EF4444' }}>{margen.toFixed(1)}%</span>
            </div>
          )}

          {/* Campos adicionales solo en modo completo */}
          {modo === 'completo' && (
            <div className="space-y-3 pt-3 border-t border-dashed border-line">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-faint">Detalle adicional</p>
              <div className="grid grid-cols-3 gap-3">
                <F label="Volumen"><input value={volume} onChange={e => setVolume(e.target.value)} placeholder="120 viajes/mes" className={inp} /></F>
                <F label="Proveedor"><input value={provider} onChange={e => setProvider(e.target.value)} placeholder="Transportista" className={inp} /></F>
                <F label="Valor mensual"><input value={value} onChange={e => setValue(e.target.value)} placeholder="$1.5M MXN/mes" className={inp} /></F>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <F label="Fecha límite"><input value={limite} onChange={e => setLimite(e.target.value)} placeholder="11 jun 2026" className={inp} /></F>
                <F label="Dirigido a"><input value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="Nombre · área · puesto" className={inp} /></F>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <F label="Fecha objetivo de cierre"><input value={targetDate} onChange={e => setTargetDate(e.target.value)} placeholder="22 jun 2026" className={inp} /></F>
                <F label="Probabilidad de cierre"><select value={likelihood} onChange={e => setLikelihood(e.target.value)} className={inp}>{['Alta (>70%)','Media (40-70%)','Baja (<40%)'].map(x => <option key={x}>{x}</option>)}</select></F>
              </div>
              <F label="Prioridad">
                <div className="grid grid-cols-3 gap-2">
                  {[{id:'alta',label:'Alta',bg:'#FEE2E2',fg:'#991B1B'},{id:'media',label:'Media',bg:'#FEF3C7',fg:'#92400E'},{id:'baja',label:'Baja',bg:'#DBEAFE',fg:'#1E40AF'}].map(p => (
                    <button key={p.id} onClick={() => setPriority(p.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all ${priority===p.id ? 'border-esgari-700 ring-2 ring-esgari-500/15 bg-white' : 'border-line bg-white hover:border-gray-300'}`}>
                      <span className="inline-flex w-6 h-6 rounded-md items-center justify-center" style={{ background:p.bg, color:p.fg }}><Icon name="Flag" size={12} /></span>
                      <span className="text-[12.5px] font-medium text-ink">{p.label}</span>
                    </button>
                  ))}
                </div>
              </F>
              <F label="Ventana de operación">
                <div className="grid grid-cols-4 gap-2">
                  {[{id:'24/7',label:'24/7'},{id:'lab',label:'L–V'},{id:'lab-sab',label:'L–S'},{id:'noct',label:'Nocturno'}].map(w => (
                    <button key={w.id} onClick={() => setVentana(w.id)}
                      className={`p-2 rounded-lg border text-[12px] font-medium transition-all ${ventana===w.id ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink hover:border-gray-300'}`}>{w.label}</button>
                  ))}
                </div>
              </F>
              {/* Documentación / archivos adjuntos */}
              <F label="Documentación adjunta">
                <div className="space-y-1.5">
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-line bg-gray-50/60 px-3 py-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-ink"><Icon name="Paperclip" size={12} className="text-red-500" /> {f.name}</span>
                      <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-ink-faint hover:text-red-500"><Icon name="Trash2" size={13} /></button>
                    </div>
                  ))}
                  <button onClick={async () => {
                    const list = await window.openFilePicker({ multiple:true, accept:'.pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg' });
                    if (list && list.length) setFiles([...files, ...list.map(f => ({ id: window.uid('f'), name: f.name, size: window.humanFileSize ? window.humanFileSize(f.size) : '', _blob: f }))]);
                  }} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-esgari-700 hover:text-esgari-900">
                    <Icon name="Plus" size={14} /> Adjuntar documento
                  </button>
                </div>
              </F>
              <F label="Notas"><textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Requisitos especiales, certificaciones, sensibilidad de carga, etc." className={inp + " resize-none"} /></F>
            </div>
          )}

          {/* Fecha límite también en rápido */}
          {modo === 'rapido' && (
            <F label="Fecha límite"><input value={limite} onChange={e => setLimite(e.target.value)} placeholder="11 jun 2026" className={inp} /></F>
          )}

          <label className="flex items-center gap-2 text-[12.5px] text-ink-muted cursor-pointer">
            <input type="checkbox" checked={seguimiento} onChange={e => setSeguimiento(e.target.checked)} /> Marcar con seguimiento
          </label>
        </div>
      );
    },
    confirmLabel:'Guardar cambios',
    onConfirm: () => {
      const patch = window.__editRfq && window.__editRfq();
      if (patch) { dispatch({ type:'RFQ.UPDATE', id: r.id, patch }); window.showToast('Solicitud actualizada', 'success'); }
    },
  });
  const handleSendProposal = (r) => {
    dispatch({ type:'RFQ.MOVE_TO_SENT', id: r.id, payload: { sentDate:'hoy', value: r.value } });
    window.showLoadingThenToast('Enviando propuesta...', `Propuesta enviada a ${r.client}`);
    setTimeout(() => setTab('enviadas'), 700);
  };
  const handleMarkWon  = (r) => setCloseModal({ rfq: r, kind: 'won' });
  const handleMarkLost = (r) => setCloseModal({ rfq: r, kind: 'lost' });
  const handleCloseSubmit = (payload) => {
    const { rfq, kind } = closeModal;
    if (kind === 'won') {
      dispatch({ type:'RFQ.MARK_WON', id: rfq.id, payload });
      window.showToast(`Cotización de ${rfq.client} marcada como ganada`, 'success');
      setTab('ganadas');
    } else {
      dispatch({ type:'RFQ.MARK_LOST', id: rfq.id, payload });
      window.showToast(`Pérdida registrada para ${rfq.client} · motivo: ${payload.reason}`, 'warning');
      setTab('perdidas');
    }
    setCloseModal(null);
  };
  const handleDiscard = (r) => window.confirmAction({
    title: `Descartar solicitud de ${r.client}`,
    message: 'Esta acción quitará la solicitud de la bandeja. ¿Continuar?',
    confirmLabel: 'Descartar',
    danger: true,
    onConfirm: () => { dispatch({ type:'RFQ.DISCARD', id: r.id }); window.showToast(`Solicitud de ${r.client} descartada`, 'warning'); },
  });
  const handleDelete = (r) => window.confirmAction({
    title: `Eliminar solicitud de ${r.client}`,
    message: 'Se eliminará permanentemente, junto con el proyecto, pipeline y cotización asociados (si existen). Útil para limpiar ejemplos. ¿Continuar?',
    confirmLabel: 'Eliminar',
    danger: true,
    onConfirm: () => { dispatch({ type:'RFQ.DELETE', id: r.id }); window.showToast(`Solicitud de ${r.client} eliminada`, 'info'); },
  });
  const handleDownload = (r) => window.showToast(`Descargando ${r.file}`, 'info');
  const handleShowDetail = (r) => window.openModal({
    eyebrow:'Detalle de solicitud',
    title: `${r.client} · ${r.type}`,
    subtitle: `Recibida ${r.received}`,
    size:'lg',
    body: (
      <div className="space-y-3 text-[13px]">
        <div className="grid grid-cols-2 gap-3">
          {[
            ['Cliente', r.client], ['Categoría', r.vertical], ['Tipo', r.type],
            ['Vendedor', r.vendedor || '—'], ['Estado', r.estado || '—'],
            ['Fecha límite', r.limite || '—'], ['Seguimiento', r.seguimiento ? 'Sí' : 'No'],
            ['Unidad', r.unit || '—'], ['Volumen', r.volume || '—'],
            ['Valor estimado', r.value || '—'],
          ].filter(([,v]) => v != null && v !== '—' || true).map(([k,v]) => (
            <div key={k} className="border border-line rounded-lg px-3 py-2 bg-gray-50/40">
              <p className="text-[10px] uppercase tracking-wider text-ink-faint font-medium">{k}</p>
              <p className="text-[13px] text-ink font-medium mt-0.5">{v}</p>
            </div>
          ))}
        </div>
        {r.rutas && r.rutas.length > 0 && (
          <div className="border border-line rounded-lg p-3">
            <p className="text-[10px] uppercase tracking-wider text-ink-faint font-medium mb-2">Rutas a cotizar ({r.rutas.length})</p>
            <div className="space-y-1.5">
              {r.rutas.map((rt, i) => (
                <div key={i} className="flex items-center gap-2 text-[12.5px] text-ink">
                  <Icon name="MapPin" size={12} className="text-ink-faint" />
                  <span>{rt.origin || '—'}</span>
                  <Icon name="ChevronRight" size={12} className="text-ink-faint" />
                  <span>{rt.dest || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    ),
    footer: false,
  });

  const handleViewLesson = (r) => window.openModal({
    eyebrow:'Cotización perdida',
    title: `${r.project}`,
    subtitle: `${r.client} · Cerrada ${r.closed}`,
    size:'lg',
    body: (
      <div className="space-y-4 text-[13px]">
        <div className="grid grid-cols-3 gap-3">
          {[
            ['Motivo principal', r.reason],
            ['Valor', r.value],
            ['Ganador', r.winner],
            ['Días a cierre', `${r.daysToClose} d`],
            ['Tipo', r.type],
            ['Responsable', r.pm],
          ].map(([k,v]) => (
            <div key={k} className="border border-line rounded-lg px-3 py-2 bg-gray-50/40">
              <p className="text-[10px] uppercase tracking-wider text-ink-faint font-medium">{k}</p>
              <p className="text-[13px] text-ink font-medium mt-0.5">{v}</p>
            </div>
          ))}
        </div>
        <div className="border border-line rounded-lg p-3">
          <p className="text-[10px] uppercase tracking-wider text-ink-faint font-medium">Detalle</p>
          <p className="text-[13px] text-ink mt-1">{r.detail}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-[11px] uppercase tracking-wider text-amber-800 font-semibold">Acción correctiva</p>
          <p className="text-[12.5px] text-ink mt-1">
            {r.reason === 'Precio'      && 'Revisar tarifario y techo de margen objetivo en cuentas competidas.'}
            {r.reason === 'Tiempo respuesta' && 'Reforzar SLA interno de 48 h; activar alerta a las 36 h.'}
            {r.reason === 'Capacidad'   && 'Validar disponibilidad de flota antes de cotizar volúmenes > 25 unidades.'}
            {r.reason === 'Cobertura'   && 'Evaluar alianzas con operadores locales en rutas no cubiertas.'}
          </p>
        </div>
      </div>
    ),
    footer: false,
  });

  return (
    <div className="space-y-5">
      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Solicitudes y cotizaciones</h1>
          <p className="text-[13px] text-ink-muted mt-1">
            <span className="font-medium text-ink num">{pendientes.length}</span> por cotizar ·
            <span className="font-medium text-ink num"> {proceso.length}</span> en proceso ·
            <span className="font-medium text-ink num"> {totalCerradas}</span> cerradas este mes ·
            <span className="font-medium text-ink num"> Win rate {winRate}%</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {window.__canEdit() && <Btn variant="outline" size="md" icon="RefreshCw" onClick={() => window.confirmAction({
            title:'Recargar solicitudes de junio',
            message:'Esto reemplaza las solicitudes actuales por las solicitudes de junio del Excel y descarta las de prueba o ejemplo. No afecta rutas ni cambios.',
            confirmLabel:'Recargar', danger:false,
            onConfirm: () => { dispatch({ type:'RFQ.RELOAD_SEED' }); window.showToast('Solicitudes del Excel recargadas', 'success'); },
          })}>Recargar del Excel</Btn>}
          {window.__canEdit() && <Btn variant="primary" size="md" icon="Plus" onClick={() => window.openNewRequest && window.openNewRequest()}>Capturar nueva solicitud</Btn>}
        </div>
      </div>

      {/* ─── 4 KPI cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white border border-line rounded-xl shadow-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] uppercase tracking-wider text-ink-faint font-medium">Por cotizar</p>
            <Icon name="Inbox" size={14} className="text-ink-faint" />
          </div>
          <p className="text-[28px] font-semibold text-ink num leading-none mt-2">{pendientes.length}</p>
          <p className="text-[11.5px] text-ink-muted mt-1.5">≈ <span className="num text-ink font-medium">${valorEnJuego}M MXN</span> en juego</p>
          {pendientes.some(p => p.overdue) && (
            <p className="text-[11px] text-red-600 font-medium mt-1.5 inline-flex items-center gap-1">
              <Icon name="AlertCircle" size={11} /> {pendientes.filter(p => p.overdue).length} fuera de SLA
            </p>
          )}
        </div>

        <div className="bg-white border border-line rounded-xl shadow-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] uppercase tracking-wider text-ink-faint font-medium">En cotización</p>
            <Icon name="Zap" size={14} className="text-ink-faint" />
          </div>
          <p className="text-[28px] font-semibold text-ink num leading-none mt-2">{proceso.length}</p>
          <p className="text-[11.5px] text-ink-muted mt-1.5">PM trabajando propuesta</p>
        </div>

        <div className="bg-white border border-line rounded-xl shadow-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] uppercase tracking-wider text-ink-faint font-medium">Ganadas (mes)</p>
            <Icon name="CheckCircle" size={14} className="text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-[28px] font-semibold text-ink num leading-none">{ganadas.length}</p>
            <p className="text-[12px] text-emerald-600 font-semibold num">Win rate {winRate}%</p>
          </div>
          <p className="text-[11.5px] text-ink-muted mt-1.5">
            <span className="num text-ink font-medium">${valorGanado}M</span> ganados · cierre prom. <span className="num">{avgDaysWin} d</span>
          </p>
        </div>

        <div className="bg-white border border-line rounded-xl shadow-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] uppercase tracking-wider text-ink-faint font-medium">Perdidas (mes)</p>
            <Icon name="X" size={14} className="text-red-500" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-[28px] font-semibold text-ink num leading-none">{perdidas.length}</p>
            <p className="text-[12px] text-red-600 font-semibold num">{100 - winRate}%</p>
          </div>
          <p className="text-[11.5px] text-ink-muted mt-1.5">
            <span className="num text-ink font-medium">${valorPerdido}M</span> · principal motivo: <span className="text-ink font-medium">{reasons[0]?.label || '—'}</span>
          </p>
        </div>
      </div>

      {/* ─── Funnel + Loss reasons ──────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="col-span-2 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[13px] font-semibold text-ink">Funnel de conversión · mes en curso</p>
              <p className="text-[11.5px] text-ink-muted mt-0.5">De recibida a ganada — {recibidasMes} solicitudes totales</p>
            </div>
            <span className="text-[11px] text-ink-faint">Cotizadas {cotizadasMes}/{recibidasMes} · {Math.round((cotizadasMes/recibidasMes)*100)}%</span>
          </div>
          <div className="flex items-stretch gap-1">
            <FunnelStep label="Recibidas"    count={recibidasMes}              pct={100} tone="info"  />
            <FunnelStep label="Por cotizar"  count={pendientes.length}         pct={Math.round((pendientes.length/recibidasMes)*100)} tone="warn"  />
            <FunnelStep label="En proceso"   count={proceso.length}            pct={Math.round((proceso.length/recibidasMes)*100)}    tone="info"  />
            <FunnelStep label="Ganadas"      count={ganadas.length}            pct={Math.round((ganadas.length/recibidasMes)*100)}    tone="good"  />
            <FunnelStep label="Perdidas"     count={perdidas.length}           pct={Math.round((perdidas.length/recibidasMes)*100)}   tone="crit"  isLast />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-semibold text-ink">¿Por qué perdemos?</p>
            <span className="text-[11px] text-ink-faint">{perdidas.length} cotizaciones</span>
          </div>
          {reasons.length === 0 ? (
            <p className="text-[12px] text-ink-muted text-center py-6">Sin pérdidas este mes 🎉</p>
          ) : (
            <div className="space-y-2.5">
              {reasons.map(r => (
                <ReasonBar key={r.label} label={r.label} count={r.count} total={reasonsTotal} color={r.color} />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ─── Tabs ──────────────────────────────────────────────────────── */}
      <Tabs items={tabs} active={tab} onChange={setTab} />

      {/* ─── Tab content ───────────────────────────────────────────────── */}
      {tab === 'pendientes' && (
        pendientes.length === 0
          ? <EmptyState icon="Inbox" title="Sin solicitudes pendientes" sub="Cuando llegue una RFQ aparecerá aquí." />
          : <div className="space-y-3">{pendientes.map(r => (
              <RfqRow key={r.id} r={r}
                onStart={handleStart}
                onEdit={handleEditRfq}
                onDiscard={handleDiscard}
                onDelete={handleDelete}
                onDownload={handleDownload}
                onShowDetail={handleShowDetail} />
            ))}</div>
      )}

      {tab === 'proceso' && (
        proceso.length === 0
          ? <EmptyState icon="Zap" title="Sin cotizaciones en proceso" sub="Inicia una cotización desde Por cotizar." />
          : <div className="space-y-3">{proceso.map(r => (
              <InProgressRow key={r.id} r={r} onMarkWon={handleMarkWon} onMarkLost={handleMarkLost} onSend={handleSendProposal} onEdit={handleEditRfq} />
            ))}</div>
      )}

      {tab === 'enviadas' && (
        enviadas.length === 0
          ? <EmptyState icon="Send" title="Sin propuestas enviadas" sub="Las cotizaciones enviadas al cliente, en espera de respuesta, aparecen aquí." />
          : <div className="space-y-3">{enviadas.map(r => (
              <SentRow key={r.id} r={r} onMarkWon={handleMarkWon} onMarkLost={handleMarkLost} />
            ))}</div>
      )}

      {tab === 'ganadas' && (
        ganadas.length === 0
          ? <EmptyState icon="CheckCircle" title="Sin cotizaciones ganadas en el mes" sub="Las cotizaciones cerradas con éxito aparecen aquí." />
          : <div className="space-y-3">{ganadas.map(r => <WonRow key={r.id} r={r} onDelete={handleDelete} />)}</div>
      )}

      {tab === 'perdidas' && (
        perdidas.length === 0
          ? <EmptyState icon="Award" title="Sin pérdidas en el mes" sub="No se ha registrado ninguna cotización perdida." />
          : <div className="space-y-3">{perdidas.map(r => <LostRow key={r.id} r={r} onViewLesson={handleViewLesson} onDelete={handleDelete} />)}</div>
      )}

      {closeModal && (
        <CloseQuoteModal
          rfq={closeModal.rfq}
          kind={closeModal.kind}
          onCancel={() => setCloseModal(null)}
          onSubmit={handleCloseSubmit} />
      )}
    </div>
  );
}

function EmptyState({ icon='Activity', title, sub, action }) {
  return (
    <Card className="p-12 text-center">
      <Icon name={icon} size={28} className="text-ink-faint mx-auto" />
      <p className="text-[14px] font-medium text-ink mt-3">{title}</p>
      {sub && <p className="text-[12.5px] text-ink-muted mt-1">{sub}</p>}
      {action}
    </Card>
  );
}

window.ViewRfq = ViewRfq;
window.EmptyState = EmptyState;
