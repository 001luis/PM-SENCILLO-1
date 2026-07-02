// View 6 — Nueva solicitud (modal de 4 pasos)
// Mounted at app level; opens via window.dispatchEvent(new CustomEvent('pm:new-request'))

const NR_STEPS = [
  { id:1, title:'Cliente',        subtitle:'Selecciona o crea',         icon:'Building2' },
  { id:2, title:'Características', subtitle:'Tipo, geografía, volumen', icon:'Package' },
  { id:3, title:'Archivos',        subtitle:'Opcional',                  icon:'Paperclip' },
  { id:4, title:'Asignación',      subtitle:'PM y prioridad',           icon:'UserPlus' },
];

const EXISTING_CLIENTS = [
  { name:'Pepsi',     vertical:'Bebidas' },
  { name:'Walmart',   vertical:'Retail' },
  { name:'Chedraui',  vertical:'Retail' },
  { name:'Jabil',     vertical:'Manufactura' },
  { name:'PMI',       vertical:'Industrial' },
  { name:'Bimbo',     vertical:'Consumo masivo' },
  { name:'FEMSA',     vertical:'Bebidas' },
  { name:'Heineken',  vertical:'Bebidas' },
  { name:'Liverpool', vertical:'Retail' },
  { name:'Coppel',    vertical:'Retail' },
  { name:'Soriana',   vertical:'Retail' },
  { name:'Costco',    vertical:'Retail' },
  { name:'La Comer',  vertical:'Retail' },
];

const PM_OPTIONS = [
  { who:'LM', name:'Luis Navarro',  load:'6 proyectos · 14 RFQ',  role:'Senior PM' },
  { who:'EC', name:'Erika Castro',  load:'4 proyectos · 8 RFQ',   role:'PM Comercial' },
  { who:'OL', name:'Octavio Lugo',  load:'5 proyectos · 6 RFQ',   role:'PM Financiero' },
  { who:'EM', name:'Edna Mata',     load:'3 proyectos · 4 RFQ',   role:'Coord. Ops' },
];

const VERTICAL_OPTIONS = ['Bebidas','Retail / Consumo masivo','Manufactura','Industrial / Químicos','Farmacéutico','Automotriz','Agroalimentario','E-commerce'];

const WINDOW_OPTIONS = [
  { id:'24/7',       label:'24 / 7',           note:'Sin restricción de horario' },
  { id:'lab',        label:'L–V laboral',      note:'06:00 — 22:00' },
  { id:'lab-sab',    label:'L–S laboral',      note:'06:00 — 22:00' },
  { id:'noct',       label:'Nocturno',         note:'20:00 — 06:00' },
];

// Tipos de unidad — selección rápida (lo esencial de toda cotización).
const UNIT_OPTIONS = [
  { id:'Tracto full',     note:'48–53 ft · doble caja' },
  { id:'Tracto sencillo', note:'48–53 ft · caja seca' },
  { id:'Rabón',           note:'Carga media urbana' },
  { id:'Torton',          note:'Mayor capacidad rabón' },
  { id:'3.5 ton',         note:'Última milla / urbano' },
  { id:'Refrigerado',     note:'Cadena de frío' },
  { id:'Plataforma',      note:'Carga sobredimensionada' },
  { id:'Otro',            note:'Especificar en notas' },
];

// ─── Step indicator ──────────────────────────────────────────────────────────
function Stepper({ current, total, steps }) {
  const pct = ((current - 1) / (total - 1)) * 100;
  return (
    <div className="relative">
      <div className="absolute left-[24px] right-[24px] top-[24px] h-px bg-line" />
      <div className="absolute left-[24px] top-[24px] h-px bg-esgari-700 transition-all duration-300" style={{ width: `calc((100% - 48px) * ${(current - 1) / (total - 1)})` }} />
      <ol className="relative grid" style={{ gridTemplateColumns:`repeat(${total}, 1fr)` }}>
        {steps.map((s, i) => {
          const done = current > s.id;
          const active = current === s.id;
          return (
            <li key={s.id} className="flex flex-col items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                done ? 'bg-esgari-700 text-white' :
                active ? 'bg-white text-esgari-700 border-2 border-esgari-700 shadow-pop' :
                'bg-white text-ink-faint border border-line'
              }`}>
                {done ? <Icon name="Check" size={18} /> : <Icon name={s.icon} size={16} />}
              </div>
              <div className="mt-3 text-center px-2">
                <p className={`text-[10px] uppercase tracking-wider font-bold ${active ? 'text-esgari-700' : 'text-ink-faint'}`}>
                  Paso {s.id}
                </p>
                <p className={`text-[13px] font-semibold mt-0.5 ${active || done ? 'text-ink' : 'text-ink-muted'}`}>{s.title}</p>
                <p className="text-[11px] text-ink-faint mt-0.5">{s.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ─── Field components ────────────────────────────────────────────────────────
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
    <div className={`flex items-center bg-white border border-line rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-esgari-500/15 focus-within:border-esgari-500 transition-all`}>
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

// ─── Step 1: Cliente ─────────────────────────────────────────────────────────
function Step1Client({ state, set }) {
  const { state: appState, dispatch } = useApp();
  const [search, setSearch] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  // Pull live client list from the store (so newly-created ones show up here).
  const clients = appState.clients.map(c => ({ name: c.short, vertical: c.vertical }));
  const list = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  if (creating) {
    return (
      <div className="space-y-5">
        <div>
          <button onClick={() => setCreating(false)} className="inline-flex items-center gap-1 text-[12px] text-ink-muted hover:text-ink transition-colors mb-3">
            <Icon name="ChevronLeft" size={14} /> Volver a selección
          </button>
          <h3 className="text-[16px] font-semibold text-ink">Capturar nuevo cliente</h3>
          <p className="text-[12.5px] text-ink-muted mt-0.5">Estos datos quedarán disponibles para futuras solicitudes</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel required>Razón social</FieldLabel>
            <TextInput value={state.newClient?.legal} onChange={v => set({ newClient:{ ...state.newClient, legal:v } })} placeholder="Ej. Bimbo S.A. de C.V." />
          </div>
          <div>
            <FieldLabel required>Nombre comercial</FieldLabel>
            <TextInput value={state.newClient?.name} onChange={v => set({ newClient:{ ...state.newClient, name:v }, client:v })} placeholder="Ej. Bimbo" />
          </div>
          <div>
            <FieldLabel required>RFC</FieldLabel>
            <TextInput value={state.newClient?.rfc} onChange={v => set({ newClient:{ ...state.newClient, rfc:v } })} placeholder="ABC123456ABC" />
          </div>
          <div>
            <FieldLabel required>Vertical</FieldLabel>
            <SelectInput value={state.newClient?.vertical || state.vertical} onChange={v => set({ newClient:{ ...state.newClient, vertical:v }, vertical:v })} options={VERTICAL_OPTIONS} />
          </div>
          <div className="col-span-2">
            <FieldLabel>Contacto principal</FieldLabel>
            <div className="grid grid-cols-3 gap-3">
              <TextInput value={state.newClient?.contact} onChange={v => set({ newClient:{ ...state.newClient, contact:v } })} placeholder="Nombre y apellido" />
              <TextInput value={state.newClient?.email} onChange={v => set({ newClient:{ ...state.newClient, email:v } })} placeholder="correo@cliente.com" />
              <TextInput value={state.newClient?.phone} onChange={v => set({ newClient:{ ...state.newClient, phone:v } })} placeholder="+52 55 0000 0000" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-[16px] font-semibold text-ink">¿Quién es el cliente?</h3>
        <p className="text-[12.5px] text-ink-muted mt-0.5">Selecciona un cliente existente o registra uno nuevo</p>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1">
          <TextInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar cliente por nombre o RFC..."
            prefix={<Icon name="Search" size={14} />}
          />
        </div>
        <Btn variant="primary" size="md" icon="Plus" onClick={() => setCreating(true)}>Nuevo cliente</Btn>
      </div>

      <div className="grid grid-cols-3 gap-2 max-h-[380px] overflow-y-auto scrollbar-thin pr-1">
        {list.map(c => {
          const active = state.client === c.name;
          return (
            <button
              key={c.name}
              onClick={() => set({ client:c.name, vertical:c.vertical })}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all duration-150 ${
                active
                  ? 'border-esgari-700 bg-esgari-50 ring-2 ring-esgari-500/15'
                  : 'border-line bg-white hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              <ClientAvatar name={c.name} size={36} />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-ink truncate">{c.name}</p>
                <p className="text-[11.5px] text-ink-muted truncate">{c.vertical}</p>
              </div>
              {active && <Icon name="CheckCircle" size={16} className="text-esgari-700" />}
            </button>
          );
        })}
        {list.length === 0 && (
          <div className="col-span-3 text-center py-12 text-[12px] text-ink-muted">
            Sin resultados. Pulsa <span className="font-semibold text-ink">Nuevo cliente</span> para registrarlo.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Step 2: Características ─────────────────────────────────────────────────
function Step2Specs({ state, set, routes = [] }) {
  const types = [
    { id:'DEDICADO',  desc:'Flota asignada al cliente', icon:'Truck',   color:'#1E40AF', bg:'#DBEAFE' },
    { id:'SPOT',      desc:'Carga puntual o por viaje',  icon:'Zap',     color:'#065F46', bg:'#D1FAE5' },
  ];
  const mode = state.mode || 'rapido'; // rapido | completo
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[16px] font-semibold text-ink">Características de la operación</h3>
          <p className="text-[12.5px] text-ink-muted mt-0.5">Solo lo esencial. Agrega más detalle si lo tienes.</p>
        </div>
        {/* Toggle Rápido / Completo */}
        <div className="inline-flex items-center p-1 bg-gray-100 rounded-lg border border-line shrink-0">
          <button onClick={() => set({ mode:'rapido' })}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-all ${mode==='rapido'?'bg-white text-ink shadow-sm':'text-ink-muted'}`}>⚡ Rápida</button>
          <button onClick={() => set({ mode:'completo' })}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-all ${mode==='completo'?'bg-white text-ink shadow-sm':'text-ink-muted'}`}>Completa</button>
        </div>
      </div>

      {/* Tipo de proyecto */}
      <div>
        <FieldLabel required>Tipo de proyecto</FieldLabel>
        <div className="grid grid-cols-2 gap-2">
          {types.map(t => {
            const active = state.type === t.id;
            return (
              <button key={t.id} onClick={() => set({ type:t.id })}
                className={`relative text-left p-3 rounded-lg border transition-all duration-150 ${
                  active ? 'border-esgari-700 ring-2 ring-esgari-500/15 bg-white' : 'border-line bg-white hover:border-gray-300'
                }`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="inline-flex w-7 h-7 rounded-md items-center justify-center" style={{ background:t.bg, color:t.color }}>
                    <Icon name={t.icon} size={14} />
                  </span>
                  <span className="text-[13px] font-bold tracking-wide" style={{ color:t.color }}>{t.id}</span>
                  {active && <Icon name="CheckCircle" size={14} className="ml-auto text-esgari-700" />}
                </div>
                <p className="text-[11.5px] text-ink-muted leading-snug">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Origen → Destino (esencial) */}
      <div>
        <FieldLabel required hint="Origen → Destino · puede ser multi-origen">Ruta principal</FieldLabel>
        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
          <TextInput value={state.origin} onChange={v => set({ origin:v })} placeholder="CDMX · Centro" prefix={<Icon name="MapPin" size={14} />} />
          <Icon name="ChevronRight" size={16} className="text-ink-faint" />
          <TextInput value={state.dest} onChange={v => set({ dest:v })} placeholder="Bajío · Querétaro / SLP" prefix={<Icon name="Flag" size={14} />} />
        </div>
      </div>

      {/* Rutas adicionales (cuando una solicitud incluye varias rutas a cotizar) */}
      <div>
        {(state.rutasExtra || []).map((rt, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 items-center mb-2">
            <TextInput value={rt.origin} onChange={v => {
              const next = [...(state.rutasExtra || [])]; next[i] = { ...next[i], origin:v }; set({ rutasExtra: next });
            }} placeholder="Origen" prefix={<Icon name="MapPin" size={14} />} />
            <Icon name="ChevronRight" size={16} className="text-ink-faint" />
            <TextInput value={rt.dest} onChange={v => {
              const next = [...(state.rutasExtra || [])]; next[i] = { ...next[i], dest:v }; set({ rutasExtra: next });
            }} placeholder="Destino" prefix={<Icon name="Flag" size={14} />} />
            <button onClick={() => { const next = (state.rutasExtra || []).filter((_, j) => j !== i); set({ rutasExtra: next }); }}
              className="text-ink-faint hover:text-red-500 p-1.5"><Icon name="Trash2" size={14} /></button>
          </div>
        ))}
        <button onClick={() => set({ rutasExtra: [...(state.rutasExtra || []), { origin:'', dest:'' }] })}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-esgari-700 hover:text-esgari-900 transition-colors">
          <Icon name="Plus" size={14} /> Agregar otra ruta
        </button>
        {(state.rutasExtra || []).length > 0 && (
          <p className="text-[11px] text-ink-faint mt-1.5">Esta solicitud incluye {(state.rutasExtra || []).length + 1} rutas a cotizar.</p>
        )}
      </div>

      {/* Sugerencia inteligente: ¿esta ruta ya se cotizó antes? */}
      {(() => {
        if (!state.origin || !state.dest) return null;
        const norm = (s) => String(s || '').trim().toLowerCase();
        const matches = routes.filter(r => norm(r.origin) === norm(state.origin) && norm(r.dest) === norm(state.dest));
        if (matches.length === 0) return null;
        // Promedios y últimos valores del histórico de esta ruta.
        const avgCost = Math.round(matches.reduce((a, r) => a + (r.cost || 0), 0) / matches.length);
        const avgSell = Math.round(matches.reduce((a, r) => a + (r.sell || 0), 0) / matches.length);
        const last = matches[0];
        const mg = avgSell > 0 ? ((avgSell - avgCost) / avgSell * 100).toFixed(1) : '0';
        const fmt = (n) => '$' + (n || 0).toLocaleString('es-MX');
        return (
          <div className="rounded-lg border border-esgari-200 bg-esgari-50/60 p-3.5">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="History" size={15} className="text-esgari-700" />
              <p className="text-[12.5px] font-semibold text-esgari-900">Ya cotizaste esta ruta antes · {matches.length} {matches.length === 1 ? 'vez' : 'veces'}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-2.5">
              <div><p className="text-[10.5px] uppercase tracking-wider text-ink-faint">Costo promedio</p><p className="text-[14px] font-bold num text-ink">{fmt(avgCost)}</p></div>
              <div><p className="text-[10.5px] uppercase tracking-wider text-ink-faint">Venta promedio</p><p className="text-[14px] font-bold num text-ink">{fmt(avgSell)}</p></div>
              <div><p className="text-[10.5px] uppercase tracking-wider text-ink-faint">Margen</p><p className="text-[14px] font-bold num" style={{ color: parseFloat(mg)>=13?'#10B981':'#F59E0B' }}>{mg}%</p></div>
            </div>
            <p className="text-[11px] text-ink-muted mb-2.5">Última vez: {last.date} · {fmt(last.cost)} → {fmt(last.sell)} {last.provider && last.provider !== '—' ? `· ${last.provider}` : ''}</p>
            <button onClick={() => set({ cost: String(avgCost), target: String(avgSell), provider: state.provider || (last.provider !== '—' ? last.provider : '') })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-esgari-700 text-white text-[12px] font-medium hover:bg-esgari-800 transition-colors">
              <Icon name="Check" size={13} /> Usar estos precios
            </button>
          </div>
        );
      })()}

      {/* Tipo de unidad (esencial · selección rápida) */}
      <div>
        <FieldLabel required>Tipo de unidad</FieldLabel>
        <div className="grid grid-cols-4 gap-2">
          {UNIT_OPTIONS.map(u => {
            const active = state.unit === u.id;
            return (
              <button key={u.id} onClick={() => set({ unit:u.id })}
                className={`text-left p-2.5 rounded-lg border transition-all duration-150 ${
                  active ? 'border-esgari-700 bg-esgari-50' : 'border-line bg-white hover:border-gray-300'
                }`}>
                <p className={`text-[12px] font-semibold ${active ? 'text-esgari-700' : 'text-ink'}`}>{u.id}</p>
                <p className="text-[10px] text-ink-muted mt-0.5 leading-tight">{u.note}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Proveedor · Costo de compra · Target de venta · Dirigido a (cotización rápida) */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel hint="Quién nos vende el servicio de la unidad">Proveedor</FieldLabel>
          <TextInput value={state.provider} onChange={v => set({ provider:v })} placeholder="Transportes XYZ / propio" prefix={<Icon name="Truck" size={14} />} />
        </div>
        <div>
          <FieldLabel hint="Lo que nos cuesta el proveedor">Costo de compra</FieldLabel>
          <TextInput value={state.cost} onChange={v => set({ cost:v })} placeholder="10,000" prefix={<Icon name="DollarSign" size={14} />} suffix="MXN" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel hint="Precio objetivo de venta">Target de venta</FieldLabel>
          <TextInput value={state.target} onChange={v => set({ target:v })} placeholder="18,000" prefix={<Icon name="DollarSign" size={14} />} suffix="MXN" />
        </div>
        <div>
          <FieldLabel hint="Persona o área a quien va dirigida">Dirigido a</FieldLabel>
          <TextInput value={state.recipient} onChange={v => set({ recipient:v })} placeholder="Nombre · área · puesto" prefix={<Icon name="UserPlus" size={14} />} />
        </div>
      </div>

      {/* Margen estimado en vivo (si hay costo y venta) */}
      {state.cost && state.target && (() => {
        const c = parseFloat(String(state.cost).replace(/[,$]/g,'')); const v = parseFloat(String(state.target).replace(/[,$]/g,''));
        if (!c || !v || v <= 0) return null;
        const mg = ((v - c) / v * 100);
        const tone = mg >= 13 ? '#10B981' : mg >= 8 ? '#F59E0B' : '#EF4444';
        return (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-gray-50/60">
            <Icon name="Percent" size={14} style={{ color:tone }} />
            <span className="text-[12.5px] text-ink-muted">Margen estimado de esta ruta:</span>
            <span className="text-[13px] font-bold num" style={{ color:tone }}>{mg.toFixed(1)}%</span>
            <span className="text-[11.5px] text-ink-faint">· utilidad ${(v-c).toLocaleString('es-MX')}</span>
          </div>
        );
      })()}

      {/* ── Detalle opcional (solo en modo Completa) ── */}
      {mode === 'completo' && (
        <div className="space-y-5 pt-4 border-t border-dashed border-line">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-faint">Detalle adicional (opcional)</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Vertical</FieldLabel>
              <SelectInput value={state.vertical} onChange={v => set({ vertical:v })} options={VERTICAL_OPTIONS} />
            </div>
            <div>
              <FieldLabel>Volumen estimado</FieldLabel>
              <TextInput value={state.volume} onChange={v => set({ volume:v })} placeholder="120" suffix="viajes / mes" />
            </div>
          </div>
          <div>
            <FieldLabel>Ventana de operación</FieldLabel>
            <div className="grid grid-cols-4 gap-2">
              {WINDOW_OPTIONS.map(w => {
                const active = state.window === w.id;
                return (
                  <button key={w.id} onClick={() => set({ window:w.id })}
                    className={`text-left p-2.5 rounded-lg border transition-all duration-150 ${
                      active ? 'border-esgari-700 bg-esgari-50' : 'border-line bg-white hover:border-gray-300'
                    }`}>
                    <p className={`text-[12.5px] font-semibold ${active ? 'text-esgari-700' : 'text-ink'}`}>{w.label}</p>
                    <p className="text-[10.5px] text-ink-muted mt-0.5">{w.note}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div>
        <FieldLabel>Notas adicionales</FieldLabel>
        <textarea
          value={state.notes || ''}
          onChange={e => set({ notes:e.target.value })}
          rows={2}
          placeholder="Requisitos especiales, certificaciones, sensibilidad de carga, etc."
          className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink placeholder:text-ink-faint outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500 transition-all resize-none"
        />
      </div>
    </div>
  );
}

// ─── Step 3: Archivos ────────────────────────────────────────────────────────
function Step3Files({ state, set }) {
  const [dragging, setDragging] = React.useState(false);
  const files = state.files || [];

  const addRealFiles = (list) => {
    if (!list || !list.length) return;
    const added = list.map((f, i) => ({
      id: window.uid('f'),
      name: f.name,
      size: window.humanFileSize(f.size),
      type: window.fileTypeFromName(f.name),
      primary: files.length === 0 && i === 0,
      _blob: f,
    }));
    set({ files: [...files, ...added] });
  };

  const handleAdd = async () => {
    const list = await window.openFilePicker({ multiple:true, accept:'.pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp,.ppt,.pptx' });
    addRealFiles(list);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[16px] font-semibold text-ink">RFQ y anexos del cliente</h3>
        <p className="text-[12.5px] text-ink-muted mt-0.5">Sube los archivos originales · se conservarán como adjuntos del proyecto</p>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); addRealFiles(Array.from(e.dataTransfer?.files || [])); }}
        onClick={handleAdd}
        className={`relative cursor-pointer border-2 border-dashed rounded-xl p-10 text-center transition-all duration-150 ${
          dragging ? 'border-esgari-700 bg-esgari-50' : 'border-line bg-gray-50/60 hover:bg-gray-50 hover:border-gray-300'
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-line shadow-card">
            <Icon name="Paperclip" size={20} className="text-ink-muted" />
          </span>
          <p className="text-[14px] font-semibold text-ink">
            Arrastra archivos aquí, o <span className="text-esgari-700">selecciónalos</span>
          </p>
          <p className="text-[12px] text-ink-muted">PDF, XLSX, DOCX, PNG · hasta 25 MB por archivo</p>
        </div>
      </div>

      {files.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-faint num">{files.length} archivo{files.length>1?'s':''} agregado{files.length>1?'s':''}</p>
            <button onClick={() => set({ files:[] })} className="text-[11.5px] text-ink-muted hover:text-red-600 transition-colors">Quitar todos</button>
          </div>
          <ul className="space-y-2">
            {files.map((f, i) => {
              const ts = ({ PDF:{bg:'#FEE2E2',fg:'#B91C1C'}, XLSX:{bg:'#D1FAE5',fg:'#065F46'}, DOCX:{bg:'#DBEAFE',fg:'#1E40AF'}, IMG:{bg:'#F3E8FF',fg:'#6B21A8'} })[f.type] || {bg:'#E5E7EB',fg:'#374151'};
              return (
                <li key={f.id} className="flex items-center gap-3 p-3 bg-white border border-line rounded-lg">
                  <span className="w-9 h-10 rounded flex items-center justify-center text-[10px] font-bold mono shrink-0" style={{ background:ts.bg, color:ts.fg }}>{f.type}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[13px] font-medium text-ink truncate">{f.name}</p>
                      {f.primary && <StatusChip tone="info" dot={false}>RFQ principal</StatusChip>}
                    </div>
                    <p className="text-[11px] text-ink-muted num">{f.size} · cargado ahora</p>
                  </div>
                  <button onClick={() => set({ files: files.filter((_, j) => j !== i) })}
                    className="w-8 h-8 rounded-lg text-ink-muted hover:bg-red-50 hover:text-red-600 transition-colors inline-flex items-center justify-center">
                    <Icon name="X" size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Step 4: Asignación ──────────────────────────────────────────────────────
function Step4Assign({ state, set }) {
  const priorities = [
    { id:'alta',  label:'Alta',   note:'Cotización < 24 h',     tone:'crit' },
    { id:'media', label:'Media',  note:'Cotización ≤ 48 h',     tone:'warn' },
    { id:'baja',  label:'Baja',   note:'Cotización ≤ 5 días',   tone:'info' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[16px] font-semibold text-ink">Asignación y prioridad</h3>
        <p className="text-[12.5px] text-ink-muted mt-0.5">Define quién lleva la solicitud y cuándo entregamos</p>
      </div>

      <div>
        <FieldLabel hint="Por defecto: Luis Navarro">Project Manager responsable</FieldLabel>
        <div className="grid grid-cols-2 gap-2">
          {PM_OPTIONS.map(p => {
            const active = state.pm === p.who;
            return (
              <button key={p.who} onClick={() => set({ pm:p.who, pmName:p.name })}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all duration-150 ${
                  active ? 'border-esgari-700 bg-esgari-50 ring-2 ring-esgari-500/15' : 'border-line bg-white hover:bg-gray-50 hover:border-gray-300'
                }`}>
                <Avatar initials={p.who} size={36} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-ink truncate">{p.name}</p>
                  <p className="text-[11.5px] text-ink-muted truncate">{p.role} · {p.load}</p>
                </div>
                {active && <Icon name="CheckCircle" size={16} className="text-esgari-700" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Fecha objetivo de cotización</FieldLabel>
          <TextInput value={state.targetDate} onChange={v => set({ targetDate:v })} placeholder="22 May 2026" prefix={<Icon name="Calendar" size={14} />} />
        </div>
        <div>
          <FieldLabel>Probabilidad de cierre</FieldLabel>
          <SelectInput value={state.likelihood} onChange={v => set({ likelihood:v })} options={['Alta (>70%)','Media (40-70%)','Baja (<40%)']} />
        </div>
      </div>

      <div>
        <FieldLabel hint="Por defecto: Media">Prioridad</FieldLabel>
        <div className="grid grid-cols-3 gap-2">
          {priorities.map(p => {
            const active = state.priority === p.id;
            const tones = { crit:{ bg:'#FEE2E2', fg:'#991B1B' }, warn:{ bg:'#FEF3C7', fg:'#92400E' }, info:{ bg:'#DBEAFE', fg:'#1E40AF' } };
            const t = tones[p.tone];
            return (
              <button key={p.id} onClick={() => set({ priority:p.id })}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all duration-150 ${
                  active ? 'border-esgari-700 ring-2 ring-esgari-500/15 bg-white' : 'border-line bg-white hover:border-gray-300'
                }`}>
                <span className="inline-flex w-7 h-7 rounded-md items-center justify-center" style={{ background:t.bg, color:t.fg }}>
                  <Icon name="Flag" size={13} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-ink">{p.label}</p>
                  <p className="text-[11px] text-ink-muted">{p.note}</p>
                </div>
                {active && <Icon name="CheckCircle" size={15} className="text-esgari-700 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="border border-line rounded-xl bg-gray-50/60 p-4 mt-2">
        <p className="text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2.5">Resumen de la solicitud</p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[12.5px]">
          <div className="flex items-center justify-between"><span className="text-ink-muted">Cliente</span><span className="text-ink font-medium">{state.client || '—'}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Tipo</span>{state.type ? <TypeChip type={state.type} size="sm" /> : <span className="text-ink-faint">—</span>}</div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Vertical</span><span className="text-ink font-medium">{state.vertical || '—'}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Volumen</span><span className="text-ink font-medium num">{state.volume ? `${state.volume} viajes/mes` : '—'}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Ruta</span><span className="text-ink font-medium">{state.origin && state.dest ? `${state.origin} → ${state.dest}` : '—'}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Archivos</span><span className="text-ink font-medium num">{(state.files||[]).length}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">PM</span><span className="text-ink font-medium inline-flex items-center gap-1.5">{state.pm ? <><Avatar initials={state.pm} size={18} />{state.pmName}</> : '—'}</span></div>
          <div className="flex items-center justify-between"><span className="text-ink-muted">Prioridad</span><span className="text-ink font-medium capitalize">{state.priority || '—'}</span></div>
        </div>
      </div>
    </div>
  );
}

// ─── Toast (creation confirmation) ───────────────────────────────────────────
function CreatedToast({ state, onClose }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] bg-white border border-line rounded-xl shadow-pop p-4 flex items-start gap-3 max-w-sm animate-[fadeIn_.2s_ease-out]">
      <span className="inline-flex w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 items-center justify-center shrink-0">
        <Icon name="CheckCircle" size={18} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-ink">Solicitud creada</p>
        <p className="text-[12px] text-ink-muted mt-0.5">{state.client} · {state.type} · asignada a {state.pmName}</p>
        <button className="mt-2 text-[12px] font-medium text-esgari-700 hover:underline">Ver en pipeline →</button>
      </div>
      <button onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-100 inline-flex items-center justify-center text-ink-muted">
        <Icon name="X" size={14} />
      </button>
    </div>
  );
}

// ─── Container ───────────────────────────────────────────────────────────────
function NewRequestModal({ open, onClose }) {
  const { state: appState, dispatch } = useApp();
  const [step, setStep] = React.useState(1);
  const [state, setState] = React.useState({});
  const set = (patch) => setState(s => ({ ...s, ...patch }));

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  // Reset on open
  React.useEffect(() => {
    if (open) { setStep(1); setState({}); }
  }, [open]);

  // Si el usuario cambia a modo rápido estando en pasos 3-4, regrésalo al 2.
  React.useEffect(() => {
    if ((state.mode || 'rapido') === 'rapido' && step > 2) setStep(2);
  }, [state.mode, step]);

  const isQuick = (state.mode || 'rapido') === 'rapido';
  const isLastStep = isQuick ? step === 2 : step === 4;

  const canNext = (() => {
    if (step === 1) return !!state.client;
    // Mínimo real para cotizar: tipo de proyecto + ruta (origen/destino) + tipo de unidad.
    if (step === 2) return !!(state.type && state.origin && state.dest && state.unit);
    if (step === 3) return true;  // archivos OPCIONALES (cotizaciones rápidas no traen documentos)
    if (step === 4) return true;  // asignación con valores por defecto (PM = LM, prioridad = media)
    return true;
  })();

  const handleSubmit = async () => {
    // If user filled "nuevo cliente" fields, persist them too.
    if (state.newClient && state.newClient.name && !appState.clients.some(c => c.short === state.newClient.name)) {
      dispatch({ type:'CLIENTS.ADD', c: {
        name: state.newClient.legal || state.newClient.name,
        short: state.newClient.name,
        vertical: state.newClient.vertical || state.vertical || 'Sin especificar',
        projects: 0, monthly: 0, nps: 8.0, margin: 0,
        exec: 'EC',
        lastContact: 'ahora',
      }});
    }
    const rfq = {
      id: window.uid('rfq'),
      client: state.client,
      vertical: state.vertical || 'Sin especificar',
      received: 'ahora',
      type: state.type,
      unit: state.unit || '—',
      provider: state.provider || '—',
      cost: state.cost ? `$${state.cost} MXN` : '—',
      target: state.target ? `$${state.target} MXN` : '—',
      recipient: state.recipient || '—',
      volume: state.volume ? `${state.volume} viajes/mes` : '—',
      geo: `${state.origin} → ${state.dest}`,
      rutas: [
        { origin: state.origin, dest: state.dest },
        ...((state.rutasExtra || []).filter(r => r.origin || r.dest)),
      ],
      file: (state.files && state.files[0] && state.files[0].name) || '—',
      priority: state.priority || 'media',
      pm: state.pm || 'LM',
      targetDate: state.targetDate || '—',
      mode: state.mode || 'rapido',
      notes: state.notes || '',
    };
    dispatch({ type:'RFQ.CREATE', payload: rfq });
    // Also place a card on the pipeline so the new request is visible everywhere.
    dispatch({ type:'PIPELINE.ADD_CARD', stage:'nueva', card: {
      id: window.uid('p'),
      name: `${state.client} ${state.vertical || ''}`.trim(),
      client: state.client,
      type: state.type,
      unit: state.unit || '—',
      value: state.volume ? `${state.volume} viajes/mes` : '—',
      days: 0,
      pm: state.pm || 'LM',
    }});
    // Si hay ruta + costo + venta, registra la ruta en el histórico automáticamente.
    const costNum = parseFloat(String(state.cost || '').replace(/[,$]/g,''));
    const sellNum = parseFloat(String(state.target || '').replace(/[,$]/g,''));
    if (state.origin && state.dest && (costNum || sellNum)) {
      dispatch({ type:'ROUTE.ADD', route: {
        id: window.uid('rt'),
        origin: state.origin, dest: state.dest,
        unit: state.unit || '—',
        cost: costNum || 0, sell: sellNum || 0,
        provider: state.provider || '—',
        client: state.client || '—',
        date: new Date().toLocaleDateString('es-MX', { day:'numeric', month:'short', year:'numeric' }),
        source: 'cotización',
      }});
    }
    onClose();
    window.showLoadingThenToast('Capturando solicitud...', `Nueva solicitud capturada para ${state.client}`);
  };

  return (
    <>
      {open && (
      <div className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-ink/40 backdrop-blur-sm animate-[fadeIn_.15s_ease-out]"
           onClick={onClose}>
        <div onClick={e => e.stopPropagation()}
             className="bg-white rounded-2xl shadow-pop w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-line">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-line flex items-start justify-between gap-4">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider font-bold text-esgari-700">Nueva solicitud</p>
              <h2 className="text-[20px] font-semibold tracking-tight text-ink mt-0.5">Capturar RFQ del cliente</h2>
              <p className="text-[12.5px] text-ink-muted mt-1">Captura rápida: cliente, ruta y unidad bastan. El resto es opcional.</p>
            </div>
            <IconBtn title="Cerrar" onClick={onClose}><Icon name="X" size={16} /></IconBtn>
          </div>

          {/* Stepper */}
          <div className="px-8 py-5 border-b border-line bg-gray-50/40">
            <Stepper current={step} total={isQuick ? 2 : 4} steps={isQuick ? NR_STEPS.slice(0, 2) : NR_STEPS} />
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 scrollbar-thin">
            {step === 1 && <Step1Client state={state} set={set} />}
            {step === 2 && <Step2Specs state={state} set={set} routes={appState.routes || []} />}
            {step === 3 && <Step3Files state={state} set={set} />}
            {step === 4 && <Step4Assign state={state} set={set} />}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-line bg-white flex items-center justify-between gap-3">
            <div className="text-[12px] text-ink-muted">
              <span className="num font-medium text-ink">Paso {step}</span> de {isQuick ? 2 : 4}
              {isQuick
                ? <> · <span className="text-esgari-700 font-medium">⚡ Cotización rápida</span></>
                : <> · <span className="text-ink-faint">los campos con <span className="text-red-500">*</span> son obligatorios</span></>}
            </div>
            <div className="flex items-center gap-2">
              <Btn variant="ghost" size="md" onClick={onClose}>Cancelar</Btn>
              {step > 1 && <Btn variant="outline" size="md" icon="ChevronLeft" onClick={() => setStep(step - 1)}>Atrás</Btn>}
              {/* Modo rápido: termina en el paso 2. Modo completo: 4 pasos. */}
              {!isLastStep && <Btn variant="primary" size="md" onClick={() => canNext && setStep(step + 1)} className={canNext ? '' : 'opacity-50 pointer-events-none'}>Siguiente →</Btn>}
              {isLastStep && <Btn variant="primary" size="md" icon="Check" onClick={() => canNext && handleSubmit()} className={canNext ? '' : 'opacity-50 pointer-events-none'}>{isQuick ? 'Crear solicitud rápida' : 'Crear solicitud'}</Btn>}
            </div>
          </div>
        </div>
      </div>
      )}
    </>
  );
}

window.NewRequestModal = NewRequestModal;
