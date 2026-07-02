// ─────────────────────────────────────────────────────────────────────────────
// Vista "Histórico de Rutas" — memoria de pricing de ESGARI.
// Guarda cada ruta cotizada (costo de compra vs venta) para consultar cuando
// una ruta vuelve a caer. Se llena solo al cotizar + botón manual.
// ─────────────────────────────────────────────────────────────────────────────
function ViewRoutes() {
  const { state, dispatch } = useApp();
  const routes = state.routes || [];
  const [q, setQ] = React.useState('');

  const fmt = (n) => '$' + (n || 0).toLocaleString('es-MX');
  const margin = (r) => r.sell > 0 ? ((r.sell - r.cost) / r.sell * 100) : 0;
  const marginTone = (m) => m >= 13 ? 'good' : m >= 8 ? 'warn' : 'crit';

  // Filtro de búsqueda por origen/destino/proveedor/cliente.
  const ql = q.trim().toLowerCase();
  const filtered = ql
    ? routes.filter(r => `${r.origin} ${r.dest} ${r.provider} ${r.client} ${r.unit}`.toLowerCase().includes(ql))
    : routes;

  // Agrupar por ruta (origen→destino) para ver el histórico de cada una.
  const groups = {};
  filtered.forEach(r => {
    const key = `${r.origin} → ${r.dest}`;
    (groups[key] = groups[key] || []).push(r);
  });
  const groupKeys = Object.keys(groups).sort();

  // KPIs del histórico.
  const totalRutas = routes.length;
  const rutasUnicas = new Set(routes.map(r => `${r.origin}→${r.dest}`)).size;
  const margenProm = routes.length
    ? (routes.reduce((a, r) => a + margin(r), 0) / routes.length).toFixed(1)
    : '0';

  const handleAdd = (rutaEdit) => window.openModal({
    eyebrow:'Histórico de rutas',
    title: rutaEdit ? `Editar ruta ${rutaEdit.origin} → ${rutaEdit.dest}` : 'Agregar ruta manualmente',
    body: () => {
      const e0 = rutaEdit || {};
      const [o, setO] = React.useState(e0.origin || ''); const [d, setD] = React.useState(e0.dest || '');
      const [unit, setUnit] = React.useState(e0.unit || 'Tracto full');
      const [cost, setCost] = React.useState(e0.cost != null ? String(e0.cost) : ''); const [sell, setSell] = React.useState(e0.sell != null ? String(e0.sell) : '');
      const [prov, setProv] = React.useState(e0.provider || ''); const [cli, setCli] = React.useState(e0.client || '');
      React.useEffect(() => { window.__newRoute = () => ({
        origin:o, dest:d, unit, provider:prov, client:cli,
        cost: parseFloat(String(cost).replace(/[,$]/g,'')) || 0,
        sell: parseFloat(String(sell).replace(/[,$]/g,'')) || 0,
      }); });
      const inp = (label, v, set, ph) => (
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">{label}</p>
          <input value={v} onChange={e => set(e.target.value)} placeholder={ph}
            className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
        </div>
      );
      const c = parseFloat(String(cost).replace(/[,$]/g,'')); const s = parseFloat(String(sell).replace(/[,$]/g,''));
      const mg = (c && s && s > 0) ? ((s - c) / s * 100) : null;
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {inp('Origen', o, setO, 'Manzanillo')}
            {inp('Destino', d, setD, 'San Luis Potosí')}
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo de unidad</p>
            <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              {['Tracto full','Tracto sencillo','Rabón','Torton','3.5 ton','Refrigerado','Plataforma','Otro'].map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {inp('Costo de compra (MXN)', cost, setCost, '10000')}
            {inp('Venta (MXN)', sell, setSell, '18000')}
          </div>
          {mg != null && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-line">
              <Icon name="Percent" size={13} className="text-ink-muted" />
              <span className="text-[12px] text-ink-muted">Margen:</span>
              <span className="text-[13px] font-bold num" style={{ color: mg>=13?'#10B981':mg>=8?'#F59E0B':'#EF4444' }}>{mg.toFixed(1)}%</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {inp('Proveedor', prov, setProv, 'Fletes del Pacífico')}
            {inp('Cliente (opcional)', cli, setCli, 'Importadora ABC')}
          </div>
        </div>
      );
    },
    confirmLabel: rutaEdit ? 'Guardar cambios' : 'Guardar ruta',
    onConfirm: () => {
      const r = window.__newRoute && window.__newRoute();
      if (!r || !r.origin || !r.dest) { window.showToast('Indica al menos origen y destino', 'warning'); return; }
      if (rutaEdit) {
        dispatch({ type:'ROUTE.UPDATE', id: rutaEdit.id, patch: r });
        window.showToast('Ruta actualizada', 'success');
      } else {
        dispatch({ type:'ROUTE.ADD', route: { ...r, id: window.uid('rt'), date: new Date().toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'}), source:'manual' } });
        window.showToast(`Ruta ${r.origin} → ${r.dest} guardada`, 'success');
      }
    },
  });

  const handleRemove = (r) => window.confirmAction({
    title:'Eliminar ruta', message:`Se eliminará el registro de ${r.origin} → ${r.dest}.`,
    confirmLabel:'Eliminar', danger:true,
    onConfirm: () => { dispatch({ type:'ROUTE.REMOVE', id:r.id }); window.showToast('Ruta eliminada', 'info'); },
  });

  const handleExport = () => window.downloadCSV('historico_rutas.csv',
    routes.map(r => ({ origen:r.origin, destino:r.dest, unidad:r.unit, costo:r.cost, venta:r.sell, margen:margin(r).toFixed(1)+'%', proveedor:r.provider, cliente:r.client, fecha:r.date })),
    ['origen','destino','unidad','costo','venta','margen','proveedor','cliente','fecha']);

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Histórico de rutas</h1>
          <p className="text-[13px] text-ink-muted mt-1">Memoria de pricing · qué costó y en cuánto se vendió cada ruta</p>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Exportar</Btn>
          {window.__canEdit() && <Btn variant="primary" size="md" icon="Plus" onClick={() => handleAdd()}>Agregar ruta</Btn>}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4"><p className="text-[12px] text-ink-muted">Rutas registradas</p><p className="text-[26px] font-bold text-ink num mt-1 leading-none">{totalRutas}</p></Card>
        <Card className="p-4"><p className="text-[12px] text-ink-muted">Rutas únicas</p><p className="text-[26px] font-bold text-ink num mt-1 leading-none">{rutasUnicas}</p></Card>
        <Card className="p-4"><p className="text-[12px] text-ink-muted">Margen promedio</p><p className="text-[26px] font-bold num mt-1 leading-none" style={{ color: parseFloat(margenProm)>=13?'#10B981':'#F59E0B' }}>{margenProm}%</p></Card>
      </div>

      {/* Búsqueda */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={16} /></span>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar ruta, proveedor o cliente — ej. Manzanillo"
          className="w-full bg-white border border-line rounded-lg pl-10 pr-3 py-2.5 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
      </div>

      {/* Estado vacío */}
      {routes.length === 0 && (
        <Card className="p-10 text-center">
          <span className="inline-flex w-12 h-12 rounded-full items-center justify-center bg-gray-100 text-ink-faint mb-3"><Icon name="MapPin" size={24} /></span>
          <h3 className="text-[15px] font-semibold text-ink">Aún no hay rutas registradas</h3>
          <p className="text-[13px] text-ink-muted mt-1">Se guardarán solas cuando cotices con costo y venta, o agrégalas con el botón "Agregar ruta".</p>
        </Card>
      )}

      {/* Grupos de rutas */}
      {groupKeys.map(key => {
        const list = groups[key].slice().sort((a,b) => 0); // mantener orden de inserción
        const avgM = list.reduce((a,r) => a + margin(r), 0) / list.length;
        return (
          <Card key={key}>
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-line">
              <span className="inline-flex w-8 h-8 rounded-lg items-center justify-center bg-esgari-50 text-esgari-700 shrink-0"><Icon name="MapPin" size={15} /></span>
              <div className="flex-1 min-w-0">
                <h3 className="text-[14px] font-semibold text-ink">{key}</h3>
                <p className="text-[11.5px] text-ink-muted">{list.length} {list.length === 1 ? 'registro' : 'registros'} · margen prom. {avgM.toFixed(1)}%</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-ink-faint border-b border-line">
                    <th className="text-left font-semibold px-5 py-2.5">Fecha</th>
                    <th className="text-left font-semibold px-3 py-2.5">Unidad</th>
                    <th className="text-right font-semibold px-3 py-2.5">Costo</th>
                    <th className="text-right font-semibold px-3 py-2.5">Venta</th>
                    <th className="text-right font-semibold px-3 py-2.5">Margen</th>
                    <th className="text-left font-semibold px-3 py-2.5">Proveedor</th>
                    <th className="px-3 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(r => {
                    const m = margin(r);
                    return (
                      <tr key={r.id} className="border-b border-line/60 hover:bg-gray-50/60 group">
                        <td className="px-5 py-2.5 text-ink-muted whitespace-nowrap">{r.date}</td>
                        <td className="px-3 py-2.5 text-ink-muted">{r.unit}</td>
                        <td className="px-3 py-2.5 text-right num text-ink">{fmt(r.cost)}</td>
                        <td className="px-3 py-2.5 text-right num font-medium text-ink">{fmt(r.sell)}</td>
                        <td className="px-3 py-2.5 text-right"><StatusChip tone={marginTone(m)}>{m.toFixed(1)}%</StatusChip></td>
                        <td className="px-3 py-2.5 text-ink-muted truncate max-w-[140px]">{r.provider}</td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {window.__canEdit() && <>
                          <button onClick={() => handleAdd(r)} title="Editar ruta" className="text-ink-faint hover:text-esgari-700 transition-colors mr-2 inline-flex items-center"><Icon name="Pencil" size={14} /></button>
                          <button onClick={() => handleRemove(r)} title="Eliminar ruta" className="text-ink-faint hover:text-red-500 transition-colors inline-flex items-center"><Icon name="Trash2" size={14} /></button>
                          </>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        );
      })}

      {routes.length > 0 && groupKeys.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-[13px] text-ink-muted">Sin resultados para "{q}". Prueba otro término.</p>
        </Card>
      )}
    </div>
  );
}

window.ViewRoutes = ViewRoutes;
