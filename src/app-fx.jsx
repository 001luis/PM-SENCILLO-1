// Global FX layer: toasts, modal/confirm, loading helper.
// Exposes window.showToast, window.confirmAction, window.openModal, window.closeModal,
// window.showLoadingThenToast, window.showDropdown.
// Mount <Fx /> once near the App root.

function ToastIcon({ type }) {
  const map = {
    success: { name:'CheckCircle', color:'#10B981' },
    info:    { name:'Activity',    color:'#3B82F6' },
    warning: { name:'AlertTriangle',color:'#F59E0B' },
    error:   { name:'AlertCircle', color:'#EF4444' },
  };
  const m = map[type] || map.info;
  return <Icon name={m.name} size={16} style={{ color:m.color }} />;
}

function ToastViewport({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map(t => {
        const bg = { success:'#ECFDF5', info:'#EFF6FF', warning:'#FFFBEB', error:'#FEF2F2' }[t.type] || '#FFFFFF';
        const fg = { success:'#065F46', info:'#1E40AF', warning:'#92400E', error:'#991B1B' }[t.type] || '#111827';
        const bd = { success:'#A7F3D0', info:'#BFDBFE', warning:'#FDE68A', error:'#FECACA' }[t.type] || '#E5E7EB';
        return (
          <div key={t.id} className="bg-white border rounded-xl shadow-pop p-3 flex items-start gap-2.5 pointer-events-auto animate-[fadeIn_.18s_ease-out]"
               style={{ borderColor:bd, background:bg }}>
            <span className="mt-0.5"><ToastIcon type={t.type} /></span>
            <p className="flex-1 text-[12.5px] font-medium leading-snug" style={{ color:fg }}>{t.msg}</p>
            <button onClick={() => onDismiss(t.id)} className="opacity-50 hover:opacity-100 transition-opacity">
              <Icon name="X" size={13} style={{ color:fg }} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function ModalRoot({ modal, onClose }) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const wide = modal.size === 'lg';
  return (
    <div className="fixed inset-0 z-[180] flex items-center justify-center p-6 bg-ink/40 backdrop-blur-sm animate-[fadeIn_.15s_ease-out]" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className={`bg-white rounded-2xl shadow-pop ${wide?'w-full max-w-3xl':'w-full max-w-md'} max-h-[92vh] flex flex-col overflow-hidden border border-line`}>
        <div className="px-5 pt-4 pb-3 border-b border-line flex items-start justify-between gap-3">
          <div className="min-w-0">
            {modal.eyebrow && <p className="text-[10.5px] uppercase tracking-wider font-bold text-esgari-700">{modal.eyebrow}</p>}
            <h2 className="text-[16px] font-semibold tracking-tight text-ink mt-0.5">{modal.title}</h2>
            {modal.subtitle && <p className="text-[12px] text-ink-muted mt-0.5">{modal.subtitle}</p>}
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-md text-ink-muted hover:bg-gray-100 hover:text-ink inline-flex items-center justify-center transition-colors">
            <Icon name="X" size={14} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
          {typeof modal.body === 'function' ? modal.body({ close: onClose }) : modal.body}
        </div>
        {modal.footer !== false && (
          <div className="px-5 py-3 border-t border-line bg-white flex items-center justify-end gap-2">
            <Btn variant="ghost" size="md" onClick={onClose}>{modal.cancelLabel || 'Cancelar'}</Btn>
            {modal.onConfirm && (
              <Btn variant={modal.danger ? 'primary' : 'primary'}
                size="md"
                onClick={() => { const r = modal.onConfirm({ close: onClose }); if (r !== false) onClose(); }}
                className={modal.danger ? '!bg-red-600 hover:!bg-red-700' : ''}>
                {modal.confirmLabel || 'Confirmar'}
              </Btn>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Dropdown (anchored popover, used for header menus) ──────────────────────
function HeaderDropdown({ anchor, body, onClose, width = 320 }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [onClose]);
  const rect = anchor?.getBoundingClientRect();
  if (!rect) return null;
  const right = window.innerWidth - rect.right;
  return (
    <div ref={ref}
      className="fixed z-[150] bg-white border border-line rounded-xl shadow-pop overflow-hidden animate-[fadeIn_.12s_ease-out]"
      style={{ top: rect.bottom + 8, right: right, width }}>
      {typeof body === 'function' ? body({ close: onClose }) : body}
    </div>
  );
}

function Fx() {
  const [toasts, setToasts] = React.useState([]);
  const [modal, setModal] = React.useState(null);
  const [dropdown, setDropdown] = React.useState(null);

  React.useEffect(() => {
    let nextId = 1;
    window.showToast = (msg, type = 'info') => {
      const id = nextId++;
      setToasts(prev => [...prev, { id, msg, type }]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
    };
    window.openModal = (m) => setModal(m);
    window.closeModal = () => setModal(null);
    window.confirmAction = ({ title, message, confirmLabel = 'Confirmar', danger = false, onConfirm }) => {
      setModal({
        title, danger, confirmLabel,
        body: <p className="text-[13px] text-ink-muted leading-relaxed">{message}</p>,
        onConfirm: () => { onConfirm && onConfirm(); }
      });
    };
    window.showLoadingThenToast = async (loadingMsg, successMsg) => {
      window.showToast(loadingMsg, 'info');
      await new Promise(r => setTimeout(r, 600));
      window.showToast(successMsg, 'success');
    };
    window.showDropdown = (anchor, body, width) => setDropdown({ anchor, body, width });
    window.closeDropdown = () => setDropdown(null);
  }, []);

  return (
    <>
      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
      {modal && <ModalRoot modal={modal} onClose={() => setModal(null)} />}
      {dropdown && <HeaderDropdown {...dropdown} onClose={() => setDropdown(null)} />}
    </>
  );
}

window.Fx = Fx;
window.HeaderDropdown = HeaderDropdown;
