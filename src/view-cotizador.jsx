// ─────────────────────────────────────────────────────────────────────────────
// Vista "Cotizador SPOT" — Motor de pricing ESGARI validado (v6.2, Fórmula B).
//
// Fórmula maestra ESGARI:
//   PRECIO_VENTA = (COSTO_TOTAL / (1 − UAI − OH − GA)) × (1 + GF)
//
// Lógica replicada exactamente del spot_engine.py validado (25/25 tests).
// ─────────────────────────────────────────────────────────────────────────────

// Grupos operativos reales (plantillas de costo por tipo de unidad).
const COTIZADOR_GRUPOS = [
  { id:'tracto_sencillo', nombre:'Tractocamión sencillo', tipo_unidad:'Tracto Sencillo', tipo_equipo:'portacontenedor', rendimiento_kml:2.5, bono_operador_km:5.35, carga_social_pct:0.335476, carga_fiscal_pct:0.075, factor_riesgo_km:1.5, km_arrendadora_km:1.25, gps_mes:0, gps_caja_mes:0, total_vehiculo_mes:82636.01, total_operador_mes:24388.42 },
  { id:'tracto_full', nombre:'Tractocamión full', tipo_unidad:'Tracto Full', tipo_equipo:'portacontenedor', rendimiento_kml:2.0, bono_operador_km:5.1, carga_social_pct:0.31, carga_fiscal_pct:0.075, factor_riesgo_km:1.5, km_arrendadora_km:1.25, gps_mes:0, gps_caja_mes:0, total_vehiculo_mes:136143.65, total_operador_mes:24388.42 },
  { id:'rabon_torton', nombre:'Rabón / Tortón', tipo_unidad:'Rabón/Tortón', tipo_equipo:'caja seca', rendimiento_kml:3.5, bono_operador_km:2.5, carga_social_pct:0.31, carga_fiscal_pct:0.075, factor_riesgo_km:1.2, km_arrendadora_km:1.0, gps_mes:515.46, gps_caja_mes:0, total_vehiculo_mes:45000, total_operador_mes:20000 },
  { id:'cinco_ton', nombre:'5 Toneladas', tipo_unidad:'5 TON', tipo_equipo:'caja seca', rendimiento_kml:5.0, bono_operador_km:2.0, carga_social_pct:0.31, carga_fiscal_pct:0.075, factor_riesgo_km:1.0, km_arrendadora_km:0.8, gps_mes:515.46, gps_caja_mes:0, total_vehiculo_mes:32000, total_operador_mes:18000 },
  { id:'tres_ton', nombre:'3.5 Toneladas', tipo_unidad:'3.5 TON', tipo_equipo:'caja seca', rendimiento_kml:6.5, bono_operador_km:1.8, carga_social_pct:0.31, carga_fiscal_pct:0.075, factor_riesgo_km:0.9, km_arrendadora_km:0.7, gps_mes:515.46, gps_caja_mes:0, total_vehiculo_mes:26000, total_operador_mes:16500 },
  { id:'una_ton', nombre:'1 Tonelada', tipo_unidad:'1 TON', tipo_equipo:'caja seca', rendimiento_kml:8.0, bono_operador_km:1.5, carga_social_pct:0.31, carga_fiscal_pct:0.075, factor_riesgo_km:0.8, km_arrendadora_km:0.6, gps_mes:515.46, gps_caja_mes:0, total_vehiculo_mes:21700, total_operador_mes:15062.06 },
];

// Parámetros globales validados.
const COTIZADOR_PARAMS = {
  uai: 0.15, oh: 0.11511182, ga: 0.05,
  plazo_dias: 30, tasa_anual_gf: 0.1488,
  precio_diesel: 23.50, semanas_mes: 4.34,
  casetas_con_iva: true, iva_pct: 0.16,
};

function cotNum(v, d = 0) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (v == null) return d;
  let s = String(v).trim().replace(/\s/g, '').replace(/\$/g, '');
  if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, '');
  else s = s.replace(/,/g, '.');
  const n = parseFloat(s.replace(/[^0-9.+-]/g, ''));
  return Number.isFinite(n) ? n : d;
}

function cotInt(v, d = 0) {
  const n = Math.trunc(cotNum(v, d));
  return Number.isFinite(n) ? n : d;
}

function roundToHalf(n) {
  return Math.round((Number.isFinite(n) ? n : 0) * 2) / 2;
}

// Motor de cálculo SPOT — réplica exacta de spot_engine.py
function calcularSpotJS(inp, grupo, params) {
  const uai = inp.uai != null ? inp.uai : params.uai;
  const plazo = inp.plazo != null ? inp.plazo : params.plazo_dias;
  const gf = Math.round(plazo * params.tasa_anual_gf / 360 * 100000) / 100000;
  const oh = params.oh, ga = params.ga;
  const denominador = Math.max(1 - uai - oh - ga, 0.01);

  const km_total = inp.redondo ? inp.km_ida * 2 : inp.km_ida;
  const precio_diesel = inp.diesel != null ? inp.diesel
    : (grupo.precio_diesel_override != null ? grupo.precio_diesel_override : params.precio_diesel);
  const viajes_mes = inp.viajes_semana * params.semanas_mes;
  const casetas_total = inp.redondo
    ? (inp.casetas_regreso > 0 ? inp.casetas_ida + inp.casetas_regreso : inp.casetas_ida * 2)
    : inp.casetas_ida;

  const factor_cs = 1.0 + (grupo.carga_fiscal_pct || 0) + (grupo.carga_social_pct || 0);

  // Variables por viaje
  const diesel_viaje = km_total * precio_diesel / Math.max(grupo.rendimiento_kml, 0.01);
  const casetas_factor = params.casetas_con_iva ? (1 + params.iva_pct) : 1.0;
  const casetas_viaje = casetas_total / casetas_factor;
  const bono_viaje = km_total * grupo.bono_operador_km * factor_cs;
  const factor_riesgo_viaje = km_total * grupo.factor_riesgo_km;
  const km_arrendadora_viaje = km_total * grupo.km_arrendadora_km;
  const pension_viaje = (inp.n_pensiones || 0) * (inp.costo_pension || 0);
  const otros_viaje = inp.otros || 0;

  // El cotizador base conserva riesgo y km arrendadora como datos del grupo,
  // pero no los integra al costo operativo por viaje.
  const total_variables = diesel_viaje + casetas_viaje + bono_viaje + pension_viaje + otros_viaje;

  // Fijos prorrateados
  let gps_mes = grupo.gps_mes || 0;
  if (grupo.tipo_equipo && !['N/A','',null].includes(grupo.tipo_equipo)) gps_mes += (grupo.gps_caja_mes || 0);
  const fijos_vehiculo = grupo.total_vehiculo_mes;
  const fijos_operador = grupo.total_operador_mes * (inp.n_operadores || 1);
  const fijos_mensuales = fijos_vehiculo + fijos_operador + gps_mes;
  const fijo_viaje = viajes_mes > 0 ? fijos_mensuales / viajes_mes : 0;

  let costo_total = total_variables + fijo_viaje;
  if (inp.compra_override != null && inp.compra_override > 0) costo_total = inp.compra_override;

  // Fórmula B: VENTA = (COMPRA / (1-UAI-OH-GA)) × (1+GF)
  const precio_sin_gf = costo_total / denominador;
  const precio_venta = precio_sin_gf * (1 + gf);

  const margen_bruto_pct = precio_venta ? (1 - costo_total / precio_venta) * 100 : 0;
  const markup_pct = costo_total ? (precio_venta / costo_total - 1) * 100 : 0;
  const ingreso_mensual = precio_venta * viajes_mes * Math.max(inp.num_unidades || 1, 1);

  return {
    km_total, viajes_mes, precio_diesel, casetas_total,
    diesel_viaje, casetas_viaje, bono_viaje, factor_riesgo_viaje, km_arrendadora_viaje, pension_viaje, otros_viaje,
    total_variables, fijos_vehiculo, fijos_operador, gps_mes, fijos_mensuales, fijo_viaje,
    costo_total, denominador, uai, oh, ga, gf, precio_venta,
    uai_importe: precio_venta * uai, oh_importe: precio_venta * oh, ga_importe: precio_venta * ga, gf_importe: precio_venta * gf,
    margen_bruto_pct, markup_pct, ingreso_mensual,
  };
}

// Campos definidos FUERA del componente para que React no los recree en cada
// tecla (eso causaba que el input perdiera el foco al escribir).
function CotNumField({ label, value, set, suffix, hint }) {
  return (
    <div>
      <p className="text-[12px] font-medium text-ink-muted mb-1.5">{label}</p>
      <div className="relative">
        <input value={value} onChange={e => set(e.target.value)} inputMode="decimal"
          className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] num outline-none focus:ring-2 focus:ring-esgari-500/15" />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-faint">{suffix}</span>}
      </div>
      {hint && <p className="text-[10.5px] text-ink-faint mt-1">{hint}</p>}
    </div>
  );
}

function CotSmallField({ label, value, set, suffix }) {
  return (
    <div>
      <p className="text-[11.5px] font-medium text-ink-muted mb-1">{label}</p>
      <div className="relative">
        <input value={value} onChange={e => set(e.target.value)} inputMode="decimal"
          className="w-full bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12.5px] num outline-none focus:ring-2 focus:ring-esgari-500/15" />
        {suffix && <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-ink-faint">{suffix}</span>}
      </div>
    </div>
  );
}

function CotCostTable({ title, items, setItems, total }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">{title}</p>
        <span className="text-[11px] num font-semibold text-ink">${Math.round(total).toLocaleString('es-MX')}/mes</span>
      </div>
      <div className="space-y-1.5">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <input value={it.concepto} onChange={e => { const c=[...items]; c[i]={...c[i],concepto:e.target.value}; setItems(c); }} placeholder="Concepto"
              className="flex-1 bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            <input value={it.monto} onChange={e => { const c=[...items]; c[i]={...c[i],monto:e.target.value}; setItems(c); }} placeholder="0" inputMode="decimal"
              className="w-28 bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12px] num text-right outline-none focus:ring-2 focus:ring-esgari-500/15" />
            <button onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-ink-faint hover:text-red-500 shrink-0"><Icon name="Trash2" size={13} /></button>
          </div>
        ))}
        <button onClick={() => setItems([...items, { concepto:'', monto:'' }])} className="text-[11.5px] font-medium text-esgari-700 hover:underline flex items-center gap-1">
          <Icon name="Plus" size={12} /> Agregar concepto
        </button>
      </div>
    </div>
  );
}

function ViewCotizador() {
  const { state, dispatch } = useApp();
  // Los grupos vienen del estado (editables y persistentes). Solo activos para cotizar.
  const todosGrupos = state.grupos || [];
  const grupos = todosGrupos
    .filter(g => g.activo !== false)
    .slice()
    .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es-MX', { sensitivity:'base' }));
  const params = COTIZADOR_PARAMS;

  // Estado del formulario
  const [grupoId, setGrupoId] = React.useState('');
  const [cliente, setCliente] = React.useState('');
  const [origen, setOrigen] = React.useState('');
  const [destino, setDestino] = React.useState('');
  const [kmIda, setKmIda] = React.useState('');
  const [redondo, setRedondo] = React.useState(false);
  const [viajesSem, setViajesSem] = React.useState('9.0');
  const [viajesTocada, setViajesTocada] = React.useState(false);
  const [viajesBaseRuta, setViajesBaseRuta] = React.useState(null);
  const [nOperadores, setNOperadores] = React.useState('1');
  const [numUnidades, setNumUnidades] = React.useState('1');
  const [casetasIda, setCasetasIda] = React.useState('5664');
  const [casetasReg, setCasetasReg] = React.useState('');
  const [nPensiones, setNPensiones] = React.useState('0');
  const [costoPension, setCostoPension] = React.useState('300');
  const [hrsCarga, setHrsCarga] = React.useState('6');
  const [hrsDescarga, setHrsDescarga] = React.useState('6');
  const [pensionTocada, setPensionTocada] = React.useState(false);
  const [proyectoSite, setProyectoSite] = React.useState('chalco');
  const [otrosItems, setOtrosItems] = React.useState([{ concepto:'', monto:'' }]);
  const [uaiPct, setUaiPct] = React.useState('15');
  const [plazoDias, setPlazoDias] = React.useState(String(params.plazo_dias));
  const [diesel, setDiesel] = React.useState(String(params.precio_diesel));
  const [showDesglose, setShowDesglose] = React.useState(false);
  const [calculado, setCalculado] = React.useState(false);

  // Grupo seleccionado, con totales de costo derivados de su desglose.
  const grupoRaw = grupos.find(g => g.id === grupoId) || null;
  const grupo = grupoRaw ? {
    ...grupoRaw,
    total_vehiculo_mes: (grupoRaw.costos_vehiculo || []).reduce((a, i) => a + (i.monto || 0), 0),
    total_operador_mes: (grupoRaw.costos_operador || []).reduce((a, i) => a + (i.monto || 0), 0),
  } : null;

  // Cálculo en vivo
  // Pensiones sugeridas: réplica de la sección "ANÁLISIS DE VIAJES" del Excel.
  // horas_totales = horas_viaje (ida+regreso si redondo) + carga + descarga; días = horas/jornada(14h).
  const velocidadGob = grupoRaw && grupoRaw.velocidad_gobernada_kmh ? grupoRaw.velocidad_gobernada_kmh : 60;
  const kmTotalCalc = redondo ? cotNum(kmIda) * 2 : cotNum(kmIda);
  const nOpNum = Math.max(cotInt(nOperadores, 1), 1);
  const pensionesSugeridas = (() => {
    if (nOpNum > 1) return 0;
    if (kmTotalCalc < 240) return 0;
    const horasViaje = kmTotalCalc / Math.max(velocidadGob, 1);
    const horasTotales = horasViaje + cotNum(hrsCarga) + cotNum(hrsDescarga);
    const diasViaje = horasTotales / 14; // jornada estándar 14h
    return Math.max(0, Math.ceil(diasViaje));
  })();
  // El campo de pensiones arranca con el valor sugerido y se mantiene sincronizado
  // hasta que el usuario lo edita manualmente (entonces respeta su valor).
  React.useEffect(() => {
    if (!pensionTocada) setNPensiones(String(pensionesSugeridas));
  }, [pensionesSugeridas, pensionTocada]);
  const nPensionesEfectivo = cotNum(nPensiones);

  // Viajes/semana sugeridos según operadores. Calibrado con la ruta validada:
  //   1 operador  ≈ 56 h útiles/semana
  //   cada operador extra suma ~78 h al cubrir las noches
  //   vueltas = horas útiles ÷ duración de la vuelta
  // Esto reproduce 2.5 vueltas (1 op) y 6.0 vueltas (2 op) en Guadalajara–Manzanillo.
  const horasPorVuelta = kmTotalCalc / Math.max(velocidadGob, 1) + cotNum(hrsCarga) + cotNum(hrsDescarga);
  const viajesSugeridos = (() => {
    if (horasPorVuelta <= 0) return cotNum(viajesSem);
    const horasUtilesRutaLarga = 56 + (nOpNum - 1) * 78;
    if (viajesBaseRuta && viajesBaseRuta > 0) return roundToHalf(viajesBaseRuta * horasUtilesRutaLarga / 56);
    if (kmTotalCalc <= 180) return 9;
    const horasUtiles = kmTotalCalc <= 500
      ? (nOpNum === 1 ? 78 : 144 + (nOpNum - 2) * 78)
      : horasUtilesRutaLarga;
    return roundToHalf(horasUtiles / horasPorVuelta);
  })();
  // El campo de viajes sigue al sugerido hasta que el usuario lo edita.
  React.useEffect(() => {
    if (!viajesTocada) setViajesSem(Number.isInteger(viajesSugeridos) ? viajesSugeridos.toFixed(1) : String(viajesSugeridos));
  }, [viajesSugeridos, viajesTocada]);

  // GA diferenciado por proyecto/site (réplica del selector del original).
  const SITES = {
    general: { label: 'General ESGARI', ga: COTIZADOR_PARAMS.ga },
    manzanillo: { label: 'Manzanillo', ga: 0.081 },
    chalco:  { label: 'Walmart Chalco', ga: 0.09 },
  };
  const gaSite = (SITES[proyectoSite] || SITES.general).ga;
  // Parámetros efectivos con el GA del site seleccionado.
  const paramsEfectivos = { ...params, ga: gaSite };
  const otrosLimpios = otrosItems
    .map(i => ({ concepto: String(i.concepto || '').trim(), monto: cotNum(i.monto) }))
    .filter(i => i.concepto || i.monto > 0);
  const totalOtrosGastos = otrosLimpios.reduce((a, i) => a + i.monto, 0);

  const inp = {
    km_ida: cotNum(kmIda),
    redondo,
    viajes_semana: cotNum(viajesSem),
    n_operadores: nOpNum,
    num_unidades: Math.max(cotInt(numUnidades, 1), 1),
    casetas_ida: cotNum(casetasIda),
    casetas_regreso: cotNum(casetasReg),
    n_pensiones: nPensionesEfectivo,
    costo_pension: cotNum(costoPension),
    otros: totalOtrosGastos,
    uai: cotNum(uaiPct) / 100,
    plazo: cotInt(plazoDias, params.plazo_dias),
    diesel: cotNum(diesel, params.precio_diesel),
  };
  const r = grupo ? calcularSpotJS(inp, grupo, paramsEfectivos) : null;

  const fmt = (n) => '$' + Math.round(n || 0).toLocaleString('es-MX');
  const fmt2 = (n) => '$' + (n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const modalidadLabel = redondo ? 'Round trip' : 'One way Unidad Propia';
  const variableKmViaje = r ? r.diesel_viaje + r.bono_viaje : 0;
  const extrasViaje = r ? r.casetas_viaje + r.pension_viaje + r.otros_viaje : 0;
  const margenBaseGrupo = grupo ? (grupo.margen_objetivo_pct || 0.03) : 0.03;
  const compraConMargen = r ? r.costo_total / Math.max(1 - margenBaseGrupo, 0.01) : 0;
  const pensionTotal = nPensionesEfectivo * cotNum(costoPension);
  const updateOtroItem = (idx, patch) => setOtrosItems(items => items.map((it, i) => i === idx ? { ...it, ...patch } : it));
  const removeOtroItem = (idx) => setOtrosItems(items => items.length === 1 ? [{ concepto:'', monto:'' }] : items.filter((_, i) => i !== idx));
  const handleCalcularTarifa = () => {
    if (!grupo) { window.showToast('Selecciona o activa un grupo operativo', 'warning'); return; }
    if (!origen.trim() || !destino.trim()) { window.showToast('Captura origen y destino antes de calcular', 'warning'); return; }
    setShowDesglose(false);
    setCalculado(true);
  };

  // Cargar ruta desde la matriz validada
  const matrizRutas = window.COTIZADOR_RUTAS || [];
  const handleLoadRuta = (ruta) => {
    setOrigen(ruta.origen); setDestino(ruta.destino);
    setKmIda(String(ruta.km_ida)); setViajesBaseRuta(cotNum(ruta.viajes_semana)); setViajesTocada(false); setViajesSem(String(ruta.viajes_semana));
    const esFull = grupo && grupo.tipo_unidad === 'Tracto Full';
    setCasetasIda(String(esFull ? ruta.casetas_full : ruta.casetas_sencillo));
    setCasetasReg('');
    window.showToast(`Ruta ${ruta.origen} → ${ruta.destino} cargada`, 'success');
  };

  const handleBuscarRuta = () => window.openModal({
    eyebrow:'Matriz de destinos · mayo 2026',
    title:'Cargar ruta validada',
    body: () => {
      const [q, setQ] = React.useState('');
      const ql = q.trim().toLowerCase();
      const filtered = ql ? matrizRutas.filter(r => `${r.origen} ${r.destino}`.toLowerCase().includes(ql)) : matrizRutas;
      return (
        <div className="space-y-3">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar destino — ej. Monterrey, Guadalajara..."
            className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          <div className="max-h-80 overflow-y-auto space-y-1.5">
            {filtered.slice(0, 40).map((ruta, i) => (
              <button key={i} onClick={() => { handleLoadRuta(ruta); window.closeModal && window.closeModal(); }}
                className="w-full text-left px-3 py-2 rounded-lg border border-line hover:border-esgari-300 hover:bg-esgari-50/50 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink">{ruta.origen} → {ruta.destino}</span>
                  <span className="text-[11px] text-ink-muted num shrink-0">{ruta.km_ida} km</span>
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-[11px] text-ink-muted">
                  <span>Sencillo: venta {fmt(ruta.venta_sencillo)}</span>
                  <span>·</span>
                  <span>Full: venta {fmt(ruta.venta_full)}</span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <p className="text-[12.5px] text-ink-muted text-center py-6">Sin resultados</p>}
          </div>
        </div>
      );
    },
    hideFooter: true,
  });

  const handleGuardarRuta = () => {
    if (!r) return;
    if (!origen || !destino) { window.showToast('Captura origen y destino primero', 'warning'); return; }
    dispatch({ type:'ROUTE.ADD', route: {
      id: window.uid('rt'), origin: origen, dest: destino, unit: grupo.tipo_unidad,
      cost: Math.round(r.costo_total), sell: Math.round(r.precio_venta),
      provider: 'Cálculo cotizador', client: cliente || '—',
      date: new Date().toLocaleDateString('es-MX', { day:'numeric', month:'short', year:'numeric' }), source:'cotizador',
    }});
    window.showToast(`Ruta ${origen} → ${destino} guardada en histórico`, 'success');
  };

  const handleCrearSolicitud = () => {
    if (!r) return;
    dispatch({ type:'RFQ.CREATE', payload: {
      id: window.uid('rfq'), client: cliente || 'Cliente sin nombre', vertical: 'Sin especificar', received:'ahora',
      type:'SPOT', unit: grupo.tipo_unidad, provider:'—',
      cost: fmt(r.costo_total), target: fmt(r.precio_venta), recipient:'—',
      volume: `${inp.viajes_semana} viajes/sem`, geo: `${origen} → ${destino}`,
      file:'—', priority:'media', pm:'LM', mode:'rapido', notes:`Cotización SPOT · margen ${r.margen_bruto_pct.toFixed(1)}%`,
    }});
    window.showToast('Cotización enviada a Solicitudes RFQ', 'success');
  };

  // ── Gestión de grupos operativos (CRUD) ───────────────────────────────
  const handleGestionarGrupos = () => window.openModal({
    eyebrow:'Base de datos de costos',
    title:'Grupos operativos',
    size:'lg',
    body: () => {
      const { state, dispatch } = useApp();
      const lista = state.grupos || [];
      const [q, setQ] = React.useState('');
      const [showInactivos, setShowInactivos] = React.useState(true);
      const ql = q.trim().toLowerCase();
      const filtered = lista.filter(g => {
        if (!showInactivos && g.activo === false) return false;
        return !ql || `${g.nombre} ${g.tipo_unidad} ${g.tipo_ruta}`.toLowerCase().includes(ql);
      });
      const totalCosto = (g) => (g.costos_vehiculo||[]).reduce((a,i)=>a+(i.monto||0),0) + (g.costos_operador||[]).reduce((a,i)=>a+(i.monto||0),0) + (g.gps_mes||0);
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[180px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="Search" size={14} /></span>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar grupo..."
                className="w-full bg-white border border-line rounded-lg pl-9 pr-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <label className="flex items-center gap-1.5 text-[12px] text-ink-muted cursor-pointer">
              <input type="checkbox" checked={showInactivos} onChange={e => setShowInactivos(e.target.checked)} /> Ver inactivos
            </label>
            <Btn variant="primary" size="sm" icon="Plus" onClick={() => { window.closeModal && window.closeModal(); setTimeout(() => abrirFormGrupo(null), 60); }}>Nuevo grupo</Btn>
          </div>
          <div className="max-h-96 overflow-y-auto space-y-2">
            {filtered.map(g => (
              <div key={g.id} className={`rounded-lg border p-3 ${g.activo === false ? 'border-line bg-gray-50/60 opacity-70' : 'border-line bg-white'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[13px] font-semibold text-ink">{g.nombre}</p>
                      {g.activo === false && <StatusChip tone="muted" dot={false}>Inactivo</StatusChip>}
                    </div>
                    <p className="text-[11px] text-ink-muted mt-0.5">{g.tipo_unidad} · {g.tipo_equipo} · {g.tipo_ruta} · {g.rendimiento_kml} km/L</p>
                    <p className="text-[11px] text-ink-faint mt-0.5 num">Costo fijo mensual: ${Math.round(totalCosto(g)).toLocaleString('es-MX')}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <IconBtn title={g.activo === false ? 'Activar' : 'Desactivar'} onClick={() => dispatch({ type:'GRUPO.TOGGLE', id:g.id })}>
                      <Icon name={g.activo === false ? 'Eye' : 'X'} size={14} className="text-ink-muted" />
                    </IconBtn>
                    <IconBtn title="Editar" onClick={() => { window.closeModal && window.closeModal(); setTimeout(() => abrirFormGrupo(g), 60); }}>
                      <Icon name="Pencil" size={13} className="text-ink-muted" />
                    </IconBtn>
                    <IconBtn title="Eliminar" onClick={() => window.confirmAction({
                      title:'Eliminar grupo', message:`Se eliminará "${g.nombre}". Las cotizaciones futuras ya no podrán usarlo.`,
                      confirmLabel:'Eliminar', danger:true,
                      onConfirm: () => { dispatch({ type:'GRUPO.REMOVE', id:g.id }); window.showToast('Grupo eliminado', 'info'); },
                    })}>
                      <Icon name="Trash2" size={13} className="text-ink-muted" />
                    </IconBtn>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <p className="text-[12.5px] text-ink-muted text-center py-6">Sin grupos. Crea uno nuevo.</p>}
          </div>
        </div>
      );
    },
    hideFooter: true,
  });

  // Formulario de alta/edición de grupo (con desglose de costos).
  const abrirFormGrupo = (grupoExistente) => window.openModal({
    eyebrow: grupoExistente ? 'Editar grupo' : 'Nuevo grupo',
    title: grupoExistente ? grupoExistente.nombre : 'Crear grupo operativo',
    size:'lg',
    body: () => {
      const g = grupoExistente || {};
      const [nombre, setNombre] = React.useState(g.nombre || '');
      const [tipoUnidad, setTipoUnidad] = React.useState(g.tipo_unidad || 'Tracto Sencillo');
      const [tipoEquipo, setTipoEquipo] = React.useState(g.tipo_equipo || 'Caja seca');
      const [tipoRuta, setTipoRuta] = React.useState(g.tipo_ruta || 'Foranea');
      const [rendimiento, setRendimiento] = React.useState(String(g.rendimiento_kml ?? 2.5));
      const [bonoKm, setBonoKm] = React.useState(String(g.bono_operador_km ?? 3.08));
      const [cargaSocial, setCargaSocial] = React.useState(String((g.carga_social_pct ?? 0.31) * 100));
      const [cargaFiscal, setCargaFiscal] = React.useState(String((g.carga_fiscal_pct ?? 0.075) * 100));
      const [factorRiesgo, setFactorRiesgo] = React.useState(String(g.factor_riesgo_km ?? 1.5));
      const [kmArr, setKmArr] = React.useState(String(g.km_arrendadora_km ?? 1.25));
      const [gpsMes, setGpsMes] = React.useState(String(g.gps_mes ?? 0));
      const [velocidad, setVelocidad] = React.useState(String(g.velocidad_gobernada_kmh ?? 60));
      const [margenObj, setMargenObj] = React.useState(String((g.margen_objetivo_pct ?? 0.03) * 100));
      const [dieselGrupo, setDieselGrupo] = React.useState(g.precio_diesel_override != null ? String(g.precio_diesel_override) : '');
      const [costosVeh, setCostosVeh] = React.useState(g.costos_vehiculo ? JSON.parse(JSON.stringify(g.costos_vehiculo)) : []);
      const [costosOp, setCostosOp] = React.useState(g.costos_operador ? JSON.parse(JSON.stringify(g.costos_operador)) : []);

      const totalVeh = costosVeh.reduce((a, i) => a + cotNum(i.monto), 0);
      const totalOp = costosOp.reduce((a, i) => a + cotNum(i.monto), 0);

      React.useEffect(() => { window.__grupoForm = () => ({
        id: g.id || window.uid('grp'),
        nombre: nombre || `${tipoUnidad} ${tipoEquipo}`,
        tipo_unidad: tipoUnidad, tipo_equipo: tipoEquipo, tipo_ruta: tipoRuta,
        activo: g.activo !== false,
        rendimiento_kml: cotNum(rendimiento),
        bono_operador_km: cotNum(bonoKm),
        carga_social_pct: cotNum(cargaSocial) / 100,
        carga_fiscal_pct: cotNum(cargaFiscal) / 100,
        factor_riesgo_km: cotNum(factorRiesgo),
        km_arrendadora_km: cotNum(kmArr),
        gps_mes: cotNum(gpsMes),
        gps_caja_mes: g.gps_caja_mes || 0,
        velocidad_gobernada_kmh: cotNum(velocidad, 60),
        margen_objetivo_pct: cotNum(margenObj) / 100,
        precio_diesel_override: dieselGrupo.trim() === '' ? null : cotNum(dieselGrupo, null),
        costos_vehiculo: costosVeh.filter(i => i.concepto || i.monto).map(i => ({ concepto: i.concepto || '', monto: cotNum(i.monto) })),
        costos_operador: costosOp.filter(i => i.concepto || i.monto).map(i => ({ concepto: i.concepto || '', monto: cotNum(i.monto) })),
      }); });


      return (
        <div className="space-y-4">
          {/* Identidad */}
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre del grupo</p>
            <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej. Tractocamión sencillo foráneo"
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint mb-1">Tipo de unidad</p>
              <select value={tipoUnidad} onChange={e => setTipoUnidad(e.target.value)} className="w-full bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none">
                {['Tracto Sencillo','Tracto Full','Rabón/Tortón','5 TON','3.5 TON','1 TON'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint mb-1">Equipo</p>
              <input value={tipoEquipo} onChange={e => setTipoEquipo(e.target.value)} className="w-full bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
            </div>
            <div>
              <p className="text-[10.5px] uppercase tracking-wider font-medium text-ink-faint mb-1">Ruta</p>
              <select value={tipoRuta} onChange={e => setTipoRuta(e.target.value)} className="w-full bg-white border border-line rounded-lg px-2.5 py-1.5 text-[12.5px] outline-none">
                {['Foranea','Regional','Local'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>

          {/* Variables operativas */}
          <div className="pt-3 border-t border-dashed border-line">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted mb-2">Variables operativas</p>
            <div className="grid grid-cols-3 gap-3">
              <CotSmallField label="Rendimiento" value={rendimiento} set={setRendimiento} suffix="km/L" />
              <CotSmallField label="Bono operador" value={bonoKm} set={setBonoKm} suffix="$/km" />
              <CotSmallField label="GPS" value={gpsMes} set={setGpsMes} suffix="$/mes" />
              <CotSmallField label="Carga social" value={cargaSocial} set={setCargaSocial} suffix="%" />
              <CotSmallField label="Carga fiscal" value={cargaFiscal} set={setCargaFiscal} suffix="%" />
              <CotSmallField label="Factor riesgo" value={factorRiesgo} set={setFactorRiesgo} suffix="$/km" />
              <CotSmallField label="Km arrendadora" value={kmArr} set={setKmArr} suffix="$/km" />
              <CotSmallField label="Velocidad gob." value={velocidad} set={setVelocidad} suffix="km/h" />
              <CotSmallField label="Margen objetivo" value={margenObj} set={setMargenObj} suffix="%" />
              <CotSmallField label="Diésel del grupo" value={dieselGrupo} set={setDieselGrupo} suffix="$/L" />
            </div>
            <p className="text-[10.5px] text-ink-faint mt-1.5">Diésel del grupo: opcional. Si lo dejas vacío, usa el precio global (${COTIZADOR_PARAMS.precio_diesel}/L).</p>
          </div>

          {/* Costos fijos */}
          <div className="pt-3 border-t border-dashed border-line grid grid-cols-1 gap-4">
            <CotCostTable title="Costos fijos del vehículo" items={costosVeh} setItems={setCostosVeh} total={totalVeh} />
            <CotCostTable title="Costos fijos del operador" items={costosOp} setItems={setCostosOp} total={totalOp} />
          </div>
        </div>
      );
    },
    confirmLabel: grupoExistente ? 'Guardar cambios' : 'Crear grupo',
    onConfirm: () => {
      const data = window.__grupoForm && window.__grupoForm();
      if (!data) return;
      if (grupoExistente) {
        dispatch({ type:'GRUPO.UPDATE', id: grupoExistente.id, patch: data });
        window.showToast('Grupo actualizado', 'success');
      } else {
        dispatch({ type:'GRUPO.ADD', grupo: data });
        window.showToast(`Grupo "${data.nombre}" creado`, 'success');
      }
    },
  });

  const marginTone = r ? (r.margen_bruto_pct >= 13 ? '#10B981' : r.margen_bruto_pct >= 8 ? '#F59E0B' : '#EF4444') : '#94A3B8';

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-ink">🚛 Cotizador de Unidades Propias</h1>
            <p className="text-[13px] text-ink-muted mt-1">Cotizador Operativo</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Btn variant="outline" size="md" icon="Settings" onClick={handleGestionarGrupos}>Gestión de Grupos</Btn>
          <Btn variant="outline" size="md" icon="FolderOpen" onClick={handleBuscarRuta}>Catálogo de Tarifas</Btn>
        </div>
      </div>

      <Card className="p-5">
        <h2 className="text-[17px] font-semibold text-ink mb-4">1. Parámetros Operativos</h2>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <p className="text-[12px] font-medium text-ink-muted mb-1.5">Selecciona el Grupo Operativo</p>
            <select value={grupoId} onChange={e => { const wasEmpty = !grupoId; setGrupoId(e.target.value); if (wasEmpty && e.target.value) setRedondo(true); setViajesTocada(false); setCalculado(false); }}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
              <option value="">Choose an option</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre || `${g.tipo_unidad} | ${g.tipo_equipo} | ${g.tipo_ruta}`}</option>)}
            </select>
          </div>
          <div>
            <p className="text-[12px] font-medium text-ink-muted mb-1.5">Modalidad</p>
            <select value={modalidadLabel} onChange={e => { setViajesBaseRuta(null); setRedondo(e.target.value === 'Round trip'); setCalculado(false); }}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
              <option>Round trip</option>
              <option>One way Unidad Propia</option>
            </select>
          </div>
          <CotNumField label="Nº Operadores" value={nOperadores} set={v => { setViajesTocada(false); setNOperadores(v); setCalculado(false); }} />
        </div>

        <div className="mt-5">
          <p className="text-[12px] font-semibold text-ink-muted mb-3 flex items-center gap-2"><Icon name="MapPin" size={14} /> Origen y Destino (Google Maps)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <p className="text-[12px] font-medium text-ink-muted mb-1.5">🔍 Buscar Origen (Escribe y presiona Enter)</p>
              <input value={origen} onChange={e => { setOrigen(e.target.value); setCalculado(false); }} placeholder="Ej. Manzanillo, Colima"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
              <p className="text-[10.5px] text-ink-faint mt-1">Selecciona el Origen exacto</p>
              <p className="text-[10.5px] text-ink-faint">Escribe al menos 3 letras y presiona Enter...</p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-ink-muted mb-1.5">🔍 Buscar Destino (Escribe y presiona Enter)</p>
              <input value={destino} onChange={e => { setDestino(e.target.value); setCalculado(false); }} placeholder="Ej. Guadalajara, Jalisco"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
              <p className="text-[10.5px] text-ink-faint mt-1">Selecciona el Destino exacto</p>
              <p className="text-[10.5px] text-ink-faint">Escribe al menos 3 letras y presiona Enter...</p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[12px] font-semibold text-ink-muted mb-3 flex items-center gap-2">⏱️ Variables del Viaje</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <CotNumField label="Distancia Ida (km)" value={kmIda} set={v => { setViajesBaseRuta(null); setKmIda(v); setCalculado(false); }} />
            <CotNumField label="Hrs Carga" value={hrsCarga} set={v => { setHrsCarga(v); setCalculado(false); }} />
            <CotNumField label="Hrs Descarga" value={hrsDescarga} set={v => { setHrsDescarga(v); setCalculado(false); }} />
            <div>
              <p className="text-[12px] font-medium text-ink-muted mb-1.5">Viajes / Semana</p>
              <input value={viajesSem} onChange={e => { setViajesTocada(true); setViajesSem(e.target.value); setCalculado(false); }} inputMode="decimal"
                className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] num outline-none focus:ring-2 focus:ring-esgari-500/15" />
              <p className="text-[10.5px] text-ink-faint mt-1">{grupo ? `sugerido: ${viajesSugeridos}` : 'Faltan datos...'}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-[17px] font-semibold text-ink mb-4">2. Costos Variables por Viaje</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <CotNumField label="Casetas Ida ($) [Se considerará el doble]" value={casetasIda} set={v => { setCasetasIda(v); setCalculado(false); }} />
          <div>
            <p className="text-[12px] font-medium text-ink-muted mb-1.5">Pensiones Sugeridas</p>
            <input value={nPensiones} onChange={e => { setPensionTocada(true); setNPensiones(e.target.value); setCalculado(false); }} inputMode="decimal"
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] num outline-none focus:ring-2 focus:ring-esgari-500/15" />
            <p className="text-[10.5px] text-ink-faint mt-1">cálculo base: {pensionesSugeridas}</p>
          </div>
          <CotNumField label="Costo pensión ($)" value={costoPension} set={v => { setCostoPension(v); setCalculado(false); }} />
          <div>
            <p className="text-[12px] font-medium text-ink-muted mb-1.5">Pensión Total ($)</p>
            <div className="w-full bg-gray-50 border border-line rounded-lg px-3 py-2 text-[13px] num font-semibold text-ink">{fmt2(pensionTotal)}</div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[12px] font-semibold text-ink-muted">Otros Gastos Adicionales (Dinámico)</p>
            <button onClick={() => setOtrosItems(items => [...items, { concepto:'', monto:'' }])}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-esgari-700 hover:underline">
              <Icon name="Plus" size={13} /> Agregar gasto
            </button>
          </div>
          <div className="space-y-2">
            {otrosItems.map((it, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_140px_32px] gap-2">
                <input value={it.concepto} onChange={e => { updateOtroItem(idx, { concepto:e.target.value }); setCalculado(false); }} placeholder="Concepto"
                  className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
                <input value={it.monto} onChange={e => { updateOtroItem(idx, { monto:e.target.value }); setCalculado(false); }} placeholder="0.00" inputMode="decimal"
                  className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] num text-right outline-none focus:ring-2 focus:ring-esgari-500/15" />
                <button onClick={() => { removeOtroItem(idx); setCalculado(false); }}
                  className="inline-flex items-center justify-center rounded-lg border border-line text-ink-faint hover:text-red-500 hover:border-red-200">
                  <Icon name="Trash2" size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-[17px] font-semibold text-ink mb-4">3. Parámetros de Venta (Pricing Base)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <p className="text-[12px] font-medium text-ink-muted mb-1.5">Proyecto (Site)</p>
            <select value={proyectoSite} onChange={e => { setProyectoSite(e.target.value); setCalculado(false); }}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15">
              {Object.keys(SITES).map(k => <option key={k} value={k}>{SITES[k].label} (Gasto Admin: {(SITES[k].ga*100).toFixed(1)}%)</option>)}
            </select>
          </div>
          <CotNumField label="UAI (%)" value={uaiPct} set={v => { setUaiPct(v); setCalculado(false); }} />
          <CotNumField label="Plazo (Días)" value={plazoDias} set={v => { setPlazoDias(v); setCalculado(false); }} />
        </div>
      </Card>

      <button onClick={handleCalcularTarifa}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-esgari-700 hover:bg-esgari-800 text-white px-4 py-3 text-[14px] font-semibold shadow-sm transition-colors">
        🧮 Calcular Tarifa
      </button>

      {!grupos.length && (
        <Card className="p-6 text-center">
          <p className="text-[14px] font-semibold text-ink">No hay Grupos Operativos activos</p>
          <Btn variant="primary" size="sm" icon="Settings" onClick={handleGestionarGrupos} className="mt-3">Gestión de Grupos</Btn>
        </Card>
      )}

      {calculado && r && (
        <Card className="p-6">
          <div className="text-center border-b border-line pb-5">
            <h2 className="text-[18px] font-semibold text-ink">Tarifa Sugerida de Venta: <span className="text-esgari-700 num">{fmt2(r.precio_venta)} MXN</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Costo de Compra Esgari Holding:</p>
                <p className="text-[22px] font-bold num text-ink mt-1">{fmt2(r.costo_total)} MXN</p>
              </div>
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Costo de Compra (Con Margen del 3%):</p>
                <p className="text-[22px] font-bold num text-ink mt-1">{fmt2(compraConMargen)} MXN</p>
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 px-3 py-2 text-[12px] text-blue-800">
              Nota de cálculo: La Tarifa de Venta se calculó sobre el Costo de Compra aplicando UAI, Overhead, Gasto Admin. y Financiero.
            </div>
          </div>

          <div className="py-4 border-b border-line">
            <p className="text-[13px] text-ink">Ruta: <span className="font-medium">{origen || '—'}</span> → <span className="font-medium">{destino || '—'}</span></p>
            <p className="text-[12px] text-ink-muted mt-1">
              Modalidad: {modalidadLabel} (Tarifa normal x1 aplicada a Portacontenedor) | Operadores: {nOpNum} | Viajes sem: {cotNum(viajesSem).toFixed(1)} | Viajes mes: {r.viajes_mes.toFixed(2)}
            </p>
          </div>

          <div className="py-5 border-b border-line">
            <h3 className="text-[16px] font-semibold text-ink mb-3">Resumen de Rentabilidad (Pricing Base)</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-lg border border-line p-3">
                <p className="text-[11px] uppercase tracking-wider text-ink-faint">Markup Real</p>
                <p className="text-[20px] font-bold num mt-1" style={{ color:marginTone }}>{r.markup_pct.toFixed(2)} %</p>
              </div>
              <div className="rounded-lg border border-line p-3">
                <p className="text-[11px] uppercase tracking-wider text-ink-faint">Margen Operativo</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{r.margen_bruto_pct.toFixed(2)} %</p>
              </div>
              <div className="rounded-lg border border-line p-3">
                <p className="text-[11px] uppercase tracking-wider text-ink-faint">Gasto Fin. Aplicado</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{(r.gf*100).toFixed(2)} %</p>
              </div>
              <div className="rounded-lg border border-line p-3">
                <p className="text-[11px] uppercase tracking-wider text-ink-faint">UAI</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{fmt2(r.uai_importe)}</p>
                <p className="text-[11px] text-ink-faint">{(r.uai*100).toFixed(2)} %</p>
              </div>
            </div>
          </div>

          <div className="py-5">
            <h3 className="text-[16px] font-semibold text-ink mb-3">Gran Total de Costos Operativos</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Fijos Mensuales</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{fmt2(r.fijos_mensuales)}</p>
              </div>
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Fijo (Prorrateo Viaje)</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{fmt2(r.fijo_viaje)}</p>
              </div>
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Variables (Km)</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{fmt2(variableKmViaje)}</p>
                <p className="text-[11px] text-ink-faint">{r.km_total.toLocaleString('es-MX')} km</p>
              </div>
              <div className="rounded-lg bg-gray-50 border border-line p-3">
                <p className="text-[12px] text-ink-muted">Extras (Casetas x2, etc)</p>
                <p className="text-[20px] font-bold num text-ink mt-1">{fmt2(extrasViaje)}</p>
              </div>
            </div>

            <button onClick={() => setShowDesglose(!showDesglose)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-esgari-700 hover:bg-esgari-50">
              <Icon name="BarChart3" size={15} /> {showDesglose ? 'Ocultar' : 'Ver'} Desglose Detallado por Viaje
            </button>

            {showDesglose && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-[12.5px]">
                {[
                  ['Diésel', r.diesel_viaje],
                  ['Bono operador', r.bono_viaje],
                  ['Casetas (sin IVA)', r.casetas_viaje],
                  ['Pensiones', r.pension_viaje],
                  ['Otros gastos', r.otros_viaje],
                  ['Fijos prorrateados', r.fijo_viaje],
                ].map(([k, v], i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-line px-3 py-2">
                    <span className="text-ink-muted">{k}</span>
                    <span className="num font-semibold text-ink">{fmt2(v)}</span>
                  </div>
                ))}
                <div className="md:col-span-2 flex items-center justify-between rounded-lg bg-esgari-50 border border-esgari-100 px-3 py-2 font-semibold">
                  <span className="text-ink">Costo total</span>
                  <span className="num text-esgari-700">{fmt2(r.costo_total)}</span>
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 flex-wrap">
              <Btn variant="primary" size="md" icon="Plus" onClick={handleCrearSolicitud}>Crear solicitud RFQ</Btn>
              <Btn variant="outline" size="md" icon="MapPin" onClick={handleGuardarRuta}>Guardar ruta en histórico</Btn>
              <Btn variant="outline" size="md" icon="Download" onClick={() => window.showToast('Tarifa lista para exportar', 'success')}>Exportar tarifa</Btn>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

window.ViewCotizador = ViewCotizador;
window.calcularSpotJS = calcularSpotJS;
