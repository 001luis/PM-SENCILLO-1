// Shared UI primitives for PM·ESGARI

// PM avatar colors (small fixed palette of initials)
const PM_COLOR = {
  LM: ['#DBE5F4','#0B3D91'],
  EC: ['#FCE7F3','#9D174D'],
  OL: ['#FEF3C7','#92400E'],
  EM: ['#D1FAE5','#065F46'],
};
function pmColor(init) { return PM_COLOR[init] || ['#E5E7EB','#374151']; }

function Avatar({ initials = 'LM', size = 24, ring = false }) {
  const [bg, fg] = pmColor(initials);
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-semibold"
      style={{
        width: size, height: size, background: bg, color: fg, fontSize: Math.max(10, size * 0.42),
        boxShadow: ring ? '0 0 0 2px #fff' : 'none'
      }}
    >{initials}</span>
  );
}

function ClientAvatar({ name, size = 36 }) {
  const initials = name.split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
  const [bg, fg] = MOCK.clientChip(name);
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-semibold"
      style={{ width:size, height:size, background:bg, color:fg, fontSize: Math.max(11, size*0.36) }}
    >{initials}</span>
  );
}

function TypeChip({ type, size='md' }) {
  const s = MOCK.TYPE_STYLES[type] || { bg:'#E5E7EB', fg:'#374151' };
  const cls = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5';
  return (
    <span className={`inline-flex items-center rounded-full font-semibold tracking-wide ${cls}`}
          style={{ background:s.bg, color:s.fg, letterSpacing:'0.04em' }}>{type}</span>
  );
}

function StatusChip({ children, tone='info', dot=true }) {
  const tones = {
    info:  { bg:'#EFF6FF', fg:'#1E40AF', dot:'#3B82F6' },
    good:  { bg:'#ECFDF5', fg:'#065F46', dot:'#10B981' },
    warn:  { bg:'#FFFBEB', fg:'#92400E', dot:'#F59E0B' },
    crit:  { bg:'#FEF2F2', fg:'#991B1B', dot:'#EF4444' },
    muted: { bg:'#F3F4F6', fg:'#374151', dot:'#9CA3AF' },
  };
  const t = tones[tone] || tones.info;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
          style={{ background:t.bg, color:t.fg }}>
      {dot && <span className="w-1.5 h-1.5 rounded-full" style={{ background:t.dot }} />}
      {children}
    </span>
  );
}

function IconBtn({ children, onClick, title }) {
  return (
    <button onClick={onClick} title={title}
      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-muted hover:bg-gray-100 hover:text-ink transition-colors duration-150">
      {children}
    </button>
  );
}

function Btn({ children, variant='ghost', size='md', onClick, icon, className='' }) {
  const base = 'inline-flex items-center gap-1.5 font-medium transition-colors duration-150 rounded-lg whitespace-nowrap';
  const sizes = {
    sm: 'text-[12px] px-2.5 py-1.5',
    md: 'text-[13px] px-3 py-2',
    lg: 'text-sm px-4 py-2.5',
  };
  const variants = {
    primary: 'bg-esgari-700 text-white hover:bg-esgari-800 shadow-sm',
    ghost:   'text-ink-muted hover:text-ink hover:bg-gray-100',
    outline: 'border border-line bg-white text-ink hover:bg-gray-50',
    soft:    'bg-esgari-50 text-esgari-700 hover:bg-esgari-100',
    dangerO: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
  };
  return (
    <button onClick={onClick} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}

function Card({ children, className='', as:Tag='div' }) {
  return <Tag className={`bg-white rounded-xl border border-line shadow-card ${className}`}>{children}</Tag>;
}

function CardHeader({ title, subtitle, action, className='' }) {
  return (
    <div className={`flex items-start justify-between px-5 pt-4 pb-3 ${className}`}>
      <div>
        <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-[12px] text-ink-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, deltaLabel, tone = 'good', icon, sub }) {
  const tones = {
    good: 'text-emerald-600',
    crit: 'text-red-600',
    warn: 'text-amber-600',
    info: 'text-blue-600',
    muted:'text-ink-muted',
  };
  const arrow = tone === 'crit' ? 'ArrowUp' : tone === 'good' ? 'ArrowUp' : 'ArrowUp';
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-[12px] font-medium text-ink-muted uppercase tracking-wider">{label}</p>
        {icon && <span className="text-ink-faint"><Icon name={icon} size={16} /></span>}
      </div>
      <div className="mt-3 flex items-baseline gap-2 num">
        <span className="text-[28px] font-bold text-ink leading-none tracking-tight">{value}</span>
      </div>
      {deltaLabel && (
        <div className={`mt-3 inline-flex items-center gap-1 text-[12px] font-medium ${tones[tone]}`}>
          <Icon name={tone==='crit' ? 'ArrowUp' : tone==='good' ? 'ArrowUp' : 'ArrowUp'} size={12} />
          <span>{deltaLabel}</span>
          {sub && <span className="text-ink-muted font-normal ml-1">{sub}</span>}
        </div>
      )}
    </Card>
  );
}

function ProgressRow({ label, count, total, color }) {
  const pct = Math.round((count / total) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-ink">{label}</span>
        <span className="num font-semibold text-ink">{count}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function Tabs({ items, active, onChange }) {
  return (
    <div className="flex items-center gap-1 border-b border-line">
      {items.map(it => {
        const isActive = active === it.id;
        return (
          <button key={it.id} onClick={() => onChange(it.id)}
            className={`relative px-3 py-2.5 text-[13px] font-medium transition-colors duration-150 ${isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'}`}>
            {it.label}
            {typeof it.badge !== 'undefined' && (
              <span className={`ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] text-[10px] font-semibold rounded-full px-1 ${isActive ? 'bg-esgari-700 text-white' : 'bg-gray-100 text-ink-muted'}`}>{it.badge}</span>
            )}
            {isActive && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-esgari-700 rounded-full" />}
          </button>
        );
      })}
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors duration-150 ${
        active
          ? 'bg-esgari-700 border-esgari-700 text-white'
          : 'bg-white border-line text-ink-muted hover:text-ink hover:border-gray-300'
      }`}>
      {children}
    </button>
  );
}

Object.assign(window, { Avatar, ClientAvatar, TypeChip, StatusChip, IconBtn, Btn, Card, CardHeader, StatCard, ProgressRow, Tabs, FilterChip, pmColor });
