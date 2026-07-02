// View 2 — Pipeline kanban (with HTML5 drag & drop)
function formatMxn(n) {
  if (n >= 1_000_000) return `$${(n/1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n/1_000)}K`;
  return `$${n}`;
}

function stageTotalCards(cards) {
  return cards.reduce((acc, c) => {
    const m = (c.value || '').match(/\$([\d.]+)([MK])/);
    if (!m) return acc;
    const n = parseFloat(m[1]) * (m[2] === 'M' ? 1_000_000 : 1_000);
    return acc + n;
  }, 0);
}

function PipelineCard({ card, onOpen, onDelete, onDragStart, onDragEnd, dragging }) {
  return (
    <div
      draggable
      onDragStart={(e) => { onDragStart(card.id); e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain', card.id); }}
      onDragEnd={onDragEnd}
      onClick={() => onOpen && onOpen(card.projectId || card.id)}
      className={`group w-full text-left bg-white border rounded-lg p-3 shadow-card hover:shadow-pop hover:border-gray-300 transition-all duration-150 cursor-grab active:cursor-grabbing ${dragging ? 'opacity-40 border-esgari-500' : 'border-line'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-semibold text-ink leading-snug">{card.name || card.title}</p>
        <div className="flex items-center gap-1 shrink-0">
          {card.risk && <span className="text-red-500" title="En riesgo"><Icon name="AlertTriangle" size={14} /></span>}
          <button onClick={(e) => { e.stopPropagation(); onDelete && onDelete(card); }}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-ink-faint hover:text-red-500" title="Eliminar del pipeline">
            <Icon name="Trash2" size={13} />
          </button>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <TypeChip type={card.type} size="sm" />
        <span className="text-[11px] text-ink-muted truncate">{card.client}</span>
      </div>
      <div className="mt-3 num text-[12px] font-medium text-ink">{card.value}</div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
          <Icon name="Clock" size={11} />
          <span className="num">{card.days} d</span>
        </span>
        <Avatar initials={card.pm} size={20} />
      </div>
    </div>
  );
}

function PipelineColumn({ col, stageId, onOpen, onDeleteCard, onDragStart, onDragEnd, onDrop, isDragOver, setDragOver, draggingId, onAddCard }) {
  const total = stageTotalCards(col.cards);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(stageId); }}
      onDragLeave={() => setDragOver(null)}
      onDrop={(e) => { e.preventDefault(); onDrop(stageId); setDragOver(null); }}
      className={`flex flex-col rounded-xl w-[260px] shrink-0 max-h-full transition-colors ${isDragOver ? 'bg-esgari-50 ring-2 ring-esgari-500/30' : 'bg-gray-100/60'}`}
    >
      <div className="px-3 pt-3 pb-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{col.name}</h3>
          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-semibold rounded-full bg-white border border-line text-ink num">{col.cards.length}</span>
        </div>
        <p className="mt-1 num text-[12px] font-semibold text-ink">{formatMxn(total)} <span className="font-normal text-ink-faint">MXN</span></p>
      </div>
      <div className="px-2 pb-2 space-y-2 overflow-y-auto scrollbar-thin" style={{ maxHeight:'calc(100vh - 270px)' }}>
        {col.cards.map(c => (
          <PipelineCard key={c.id} card={c}
            onOpen={onOpen}
            onDelete={onDeleteCard}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            dragging={draggingId === c.id} />
        ))}
        <button onClick={() => onAddCard(stageId, col.name)} className="w-full py-2.5 rounded-lg border border-dashed border-line text-[12px] text-ink-faint hover:text-ink-muted hover:border-gray-300 hover:bg-white transition-colors">
          + Agregar tarjeta
        </button>
      </div>
    </div>
  );
}

function ViewPipeline({ onOpenProject }) {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = React.useState('Todos');
  const [draggingId, setDraggingId] = React.useState(null);
  const [dragOver, setDragOver] = React.useState(null);
  const dragFromRef = React.useRef(null);
  const filters = ['Todos', 'Mis proyectos', 'DEDICADO', 'SPOT', 'En riesgo'];

  const stages = window.MOCK.PIPELINE.map(s => s.id); // stable order

  const filterCard = (c) => {
    if (filter === 'Todos') return true;
    if (filter === 'Mis proyectos') return c.pm === 'LM';
    if (filter === 'En riesgo') return !!c.risk;
    return c.type === filter;
  };

  const filteredCols = stages.map(id => ({
    id,
    ...state.pipeline[id],
    cards: state.pipeline[id].cards.filter(filterCard),
  }));

  const totalCards = filteredCols.reduce((a,c) => a + c.cards.length, 0);
  const totalValue = filteredCols.reduce((a,c) => a + stageTotalCards(c.cards), 0);

  const onDragStart = (cardId) => {
    setDraggingId(cardId);
    // find source stage
    for (const id of stages) {
      if (state.pipeline[id].cards.some(c => c.id === cardId)) {
        dragFromRef.current = id; break;
      }
    }
  };
  const onDragEnd = () => { setDraggingId(null); setDragOver(null); dragFromRef.current = null; };
  const onDrop = (toStage) => {
    const from = dragFromRef.current;
    if (!from || !draggingId || from === toStage) { onDragEnd(); return; }
    dispatch({ type:'PIPELINE.MOVE', cardId: draggingId, from, to: toStage });
    const stageName = state.pipeline[toStage].name;
    window.showToast(`Proyecto movido a ${stageName}`, 'success');
    onDragEnd();
  };

  const handleDeleteCard = (card) => window.confirmAction({
    title: 'Eliminar del pipeline',
    message: `Se quitará "${card.name || card.title}" del tablero. El proyecto en sí no se elimina; puedes volver a agregarlo.`,
    confirmLabel: 'Eliminar',
    danger: true,
    onConfirm: () => { dispatch({ type:'PIPELINE.REMOVE_CARD', cardId: card.id }); window.showToast('Tarjeta eliminada del pipeline', 'info'); },
  });

  const onAddCard = (stageId, stageName) => {
    let nextName = '';
    let nextClient = '';
    let nextType = 'DEDICADO';
    window.openModal({
      eyebrow:'Nuevo proyecto',
      title:`Crear tarjeta en "${stageName}"`,
      subtitle:'Captura rápida — podrás editar el detalle después',
      confirmLabel:'Crear tarjeta',
      body: () => {
        const [n, setN] = React.useState('');
        const [cl, setCl] = React.useState('');
        const [tp, setTp] = React.useState('DEDICADO');
        const [val, setVal] = React.useState('');
        React.useEffect(() => {
          window.__newCard = { get: () => ({ n, cl, tp, val }) };
        });
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre del proyecto</p>
              <input value={n} onChange={e=>setN(e.target.value)} placeholder="Ej. Walmart Bajío Q3" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Cliente</p>
              <input value={cl} onChange={e=>setCl(e.target.value)} placeholder="Ej. Walmart" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo</p>
                <select value={tp} onChange={e=>setTp(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                  <option>DEDICADO</option><option>SPOT</option>
                </select>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Valor mensual</p>
                <input value={val} onChange={e=>setVal(e.target.value)} placeholder="Ej. $1.5M MXN/mes" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
              </div>
            </div>
          </div>
        );
      },
      onConfirm: () => {
        const d = window.__newCard?.get() || {};
        if (!d.n || !d.cl) { window.showToast('Completa nombre y cliente', 'warning'); return false; }
        dispatch({ type:'PIPELINE.ADD_CARD', stage: stageId, card: {
          id: 'p' + Date.now(),
          name: d.n, client: d.cl, type: d.tp, value: d.val || '$1.0M MXN/mes',
          days: 0, pm: 'LM',
        } });
        window.showToast(`Tarjeta "${d.n}" creada en ${stageName}`, 'success');
      },
    });
  };

  return (
    <div className="space-y-5 flex flex-col h-full">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Pipeline de proyectos</h1>
          <p className="text-[13px] text-ink-muted mt-1 num">
            <span className="font-medium text-ink">{totalCards}</span> proyectos · <span className="font-medium text-ink">{formatMxn(totalValue)} MXN</span> potencial
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="md" icon="Filter" onClick={() => window.showToast('Filtros avanzados — próximamente', 'info')}>Más filtros</Btn>
          <Btn variant="outline" size="md" icon="Download" onClick={() => window.showLoadingThenToast('Exportando pipeline...', 'Pipeline exportado a Excel')}>Exportar</Btn>
          <Btn variant="primary" size="md" icon="Plus" onClick={() => onAddCard('nueva','Nueva solicitud')}>Nuevo proyecto</Btn>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {filters.map(f => (
          <FilterChip key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</FilterChip>
        ))}
        <div className="ml-auto text-[12px] text-ink-faint">Arrastra tarjetas entre columnas para cambiar de etapa</div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin -mx-1 px-1" style={{ minHeight: 0 }}>
        {filteredCols.map(col => (
          <PipelineColumn key={col.id} col={col} stageId={col.id}
            onOpen={onOpenProject}
            onDeleteCard={handleDeleteCard}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDrop={onDrop}
            isDragOver={dragOver === col.id && dragFromRef.current !== col.id}
            setDragOver={setDragOver}
            draggingId={draggingId}
            onAddCard={onAddCard} />
        ))}
      </div>
    </div>
  );
}

window.ViewPipeline = ViewPipeline;
