// Global app store: a single React context that holds mutable state
// derived from MOCK seeds. Exposes useApp() hook and named action helpers.
// Persisted to localStorage so changes survive a reload.

const PIPELINE_BY_STAGE_INIT = () => {
  const out = {};
  for (const col of window.MOCK.PIPELINE) {
    out[col.id] = { name: col.name, cards: col.cards.map(c => ({ ...c })) };
  }
  return out;
};

const RFQ_BY_TAB_INIT = () => {
  const todas = window.MOCK.RFQS.map(r => ({ ...r }));
  const et = (r) => r._etapa || (
    (r.estado || '').toLowerCase().includes('pend') ? 'pendientes' :
    (r.estado || '').toLowerCase().includes('proceso') ? 'proceso' :
    (r.estado || '').toLowerCase().includes('enviad') ? 'enviadas' : 'proceso'
  );
  return {
    pendientes: todas.filter(r => et(r) === 'pendientes'),
    proceso:    todas.filter(r => et(r) === 'proceso'),
    enviadas:   todas.filter(r => et(r) === 'enviadas'),
    ganadas:    window.MOCK.RFQ_WON.map(r => ({ ...r })),
    perdidas:   window.MOCK.RFQ_LOST.map(r => ({ ...r })),
    descartadas:window.MOCK.RFQ_DISCARDED.map(r => ({ ...r })),
  };
};

// ─── Seed data for per-project sub-entities ──────────────────────────────────
// Detail tabs (docs/incidents/quotes/team) now live in the store, keyed by
// project id. The Pepsi Cancún project (p501) is fully seeded.

const SEED_DOCS_P501 = [
  { id:'d_p501_1', name:'Contrato_Pepsi_CUN_2026.pdf',       type:'PDF',  cat:'Contrato',  size:'1.2 MB', author:'EC', date:'24 Feb 2026' },
  { id:'d_p501_2', name:'Anexo_Tecnico_v3.pdf',              type:'PDF',  cat:'Contrato',  size:'820 KB', author:'EC', date:'23 Feb 2026' },
  { id:'d_p501_3', name:'Cotización_v3_aprobada.xlsx',       type:'XLSX', cat:'Comercial', size:'420 KB', author:'EC', date:'19 Feb 2026' },
  { id:'d_p501_4', name:'Cotización_v2.1_negociación.xlsx',  type:'XLSX', cat:'Comercial', size:'418 KB', author:'LM', date:'21 Feb 2026' },
  { id:'d_p501_5', name:'RFQ_Pepsi_CUN_2026.pdf',            type:'PDF',  cat:'RFQ',       size:'1.4 MB', author:'EC', date:'15 Feb 2026' },
  { id:'d_p501_6', name:'Acta_kickoff_01Mar.docx',           type:'DOCX', cat:'Minutas',   size:'240 KB', author:'LM', date:'01 Mar 2026' },
  { id:'d_p501_7', name:'Minuta_revision_quincenal_Abr.docx',type:'DOCX', cat:'Minutas',   size:'192 KB', author:'LM', date:'15 Abr 2026' },
  { id:'d_p501_8', name:'KPIs_Marzo_2026.pdf',               type:'PDF',  cat:'KPIs',      size:'780 KB', author:'OL', date:'02 Abr 2026' },
  { id:'d_p501_9', name:'KPIs_Abril_2026.pdf',               type:'PDF',  cat:'KPIs',      size:'806 KB', author:'OL', date:'02 May 2026' },
  { id:'d_p501_10',name:'Reporte_Incidencias_Q1.xlsx',       type:'XLSX', cat:'Operación', size:'310 KB', author:'EM', date:'05 Abr 2026' },
  { id:'d_p501_11',name:'Layout_Rutas_QR.png',               type:'IMG',  cat:'Operación', size:'2.1 MB', author:'EM', date:'28 Feb 2026' },
  { id:'d_p501_12',name:'Certif_CTPAT_2026.pdf',             type:'PDF',  cat:'Compliance',size:'412 KB', author:'OL', date:'10 Ene 2026' },
];

const SEED_INC_P501 = [
  { id:'INC-0142', date:'17 May · 09:42', sev:'crit', title:'Bloqueo carretero CUN-MID',         route:'Cancún → Mérida',    unit:'T-03', sla:14,  status:'Abierta',    pm:'EM' },
  { id:'INC-0141', date:'14 May · 14:22', sev:'warn', title:'Falla sistema de enfriamiento T-04', route:'Cancún → Chetumal', unit:'T-04', sla:62,  status:'En proceso', pm:'OL' },
  { id:'INC-0140', date:'11 May · 08:05', sev:'warn', title:'Retraso en carga andén planta',      route:'Origen Cancún',     unit:'T-08', sla:88,  status:'En proceso', pm:'EM' },
  { id:'INC-0138', date:'07 May · 19:18', sev:'crit', title:'Operador con licencia vencida',       route:'Mérida → Cancún',   unit:'T-11', sla:0,   status:'Cerrada',    pm:'LM' },
  { id:'INC-0135', date:'03 May · 11:30', sev:'info', title:'Documentación faltante a embarque',   route:'Cancún → Tulum',    unit:'T-06', sla:0,   status:'Cerrada',    pm:'EC' },
  { id:'INC-0131', date:'28 Abr · 06:22', sev:'warn', title:'Sobrepeso detectado en báscula',      route:'Cancún → Mérida',   unit:'T-09', sla:0,   status:'Cerrada',    pm:'EM' },
  { id:'INC-0128', date:'24 Abr · 22:15', sev:'crit', title:'Accidente menor — sin lesionados',    route:'Mérida → Campeche', unit:'T-02', sla:0,   status:'Cerrada',    pm:'LM' },
];

const SEED_QUOTES_P501 = [
  { id:'q1', v:'v1.0', date:'16 Feb 2026', author:'EC', amount:'$1.08M', margin:'12.4%', status:'Rechazada por cliente', tone:'crit', note:'Tarifa fuera de rango' },
  { id:'q2', v:'v2.0', date:'19 Feb 2026', author:'EC', amount:'$1.15M', margin:'13.6%', status:'Enviada',               tone:'info', note:'Ajuste de costo por km' },
  { id:'q3', v:'v2.1', date:'21 Feb 2026', author:'LM', amount:'$1.18M', margin:'14.2%', status:'Negociación',           tone:'warn', note:'Cliente solicita 3% adicional' },
  { id:'q4', v:'v3.0', date:'23 Feb 2026', author:'EC', amount:'$1.20M', margin:'15.0%', status:'Aprobada — vigente',    tone:'good', note:'Firma en pleno' },
];

// ─── Change-control log (per project) ────────────────────────────────────────
// Tracks every cambio solicitado sobre una cotización: % venta, forma de venta,
// gastos administrativos, tarifas, etc. Cada cambio se enlaza a las versiones
// "from / to" del historial de Cotización y deja huella del solicitante,
// motivo, impacto $ y estado de aprobación.
const SEED_CHANGELOG_P501 = [
  { id:'ch_p501_1', iso:'2026-02-17', date:'17 Feb 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v1.0', toVersion:'v2.0',
    category:'Tarifa', field:'Tarifa por km',
    before:'$28.20', after:'$29.40', delta:'+4.3%', impact:'+$70K / mes', impactValue:70,
    requestedBy:'Cliente', requester:'Gabriela Soto',
    reason:'Cliente solicita escalonar tarifa por incremento de combustible (+12% Q1)',
    status:'Aplicado', approver:'LM', tone:'good' },
  { id:'ch_p501_2', iso:'2026-02-21', date:'21 Feb 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v2.0', toVersion:'v2.1',
    category:'% Venta', field:'Margen comercial',
    before:'13.6%', after:'14.2%', delta:'+0.6 pp', impact:'+$30K / mes', impactValue:30,
    requestedBy:'Interno - Comercial', requester:'EC',
    reason:'Subir margen 0.6 pp para cubrir penalización OTIF estimada',
    status:'Aplicado', approver:'LM', tone:'good' },
  { id:'ch_p501_3', iso:'2026-02-22', date:'22 Feb 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v2.1', toVersion:'v3.0',
    category:'Gastos admin', field:'Overhead administrativo',
    before:'8.0%', after:'6.5%', delta:'−1.5 pp', impact:'−$18K / mes', impactValue:-18,
    requestedBy:'Interno - Finanzas', requester:'OL',
    reason:'Ajuste de gastos administrativos por nueva asignación de PM compartido',
    status:'Aplicado', approver:'RA', tone:'good' },
  { id:'ch_p501_4', iso:'2026-02-22', date:'22 Feb 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v2.1', toVersion:'v3.0',
    category:'Forma de venta', field:'Modalidad comercial',
    before:'Tarifa fija mensual', after:'Fija + variable por km excedente', delta:'Mixto', impact:'Cobertura riesgo volumen', impactValue:0,
    requestedBy:'Cliente', requester:'Mario Hinojosa',
    reason:'Cliente pide componente variable para picos estacionales (semana santa, decembrina)',
    status:'Aplicado', approver:'LM', tone:'good' },
  { id:'ch_p501_5', iso:'2026-05-08', date:'08 May 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v3.0', toVersion:null,
    category:'Volumen', field:'Volumen estimado / mes',
    before:'320 viajes', after:'380 viajes', delta:'+18.8%', impact:'+$220K / mes', impactValue:220,
    requestedBy:'Cliente', requester:'Gabriela Soto',
    reason:'Ampliación de cobertura a Tulum y Playa del Carmen los fines de semana',
    status:'En negociación', approver:'—', tone:'warn' },
  { id:'ch_p501_6', iso:'2026-05-12', date:'12 May 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v3.0', toVersion:null,
    category:'Penalizaciones', field:'Penalización OTIF',
    before:'2% por punto < 95%', after:'3% por punto < 95%', delta:'+1 pp', impact:'Riesgo −$45K / mes', impactValue:-45,
    requestedBy:'Cliente', requester:'Gabriela Soto',
    reason:'Cliente endurece SLA tras 2 meses con OTIF 92%',
    status:'Pendiente', approver:'—', tone:'info' },
  { id:'ch_p501_7', iso:'2026-05-15', date:'15 May 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v3.0', toVersion:null,
    category:'Combustible', field:'Indexación combustible',
    before:'Sin indexación', after:'Cláusula gatillo +5% diésel', delta:'Nueva cláusula', impact:'Protección margen', impactValue:0,
    requestedBy:'Interno - Finanzas', requester:'OL',
    reason:'Mitigar volatilidad de diésel ante nueva ronda de incrementos PEMEX',
    status:'En negociación', approver:'—', tone:'warn' },
  { id:'ch_p501_8', iso:'2026-05-17', date:'17 May 2026', projectId:'p501', projectName:'Pepsi Cancún Q2', client:'Pepsi',
    fromVersion:'v3.0', toVersion:null,
    category:'% Venta', field:'Margen comercial',
    before:'15.0%', after:'13.5%', delta:'−1.5 pp', impact:'−$75K / mes', impactValue:-75,
    requestedBy:'Cliente', requester:'Gabriela Soto',
    reason:'Cliente exige bajar tarifa para compensar nuevas penalizaciones',
    status:'Rechazado', approver:'LM', tone:'crit' },
];

const SEED_CHANGELOG_P503 = [
  { id:'ch_p503_1', iso:'2026-01-12', date:'12 Ene 2026', projectId:'p503', projectName:'WM Santa Bárbara', client:'Walmart',
    fromVersion:'v1.2', toVersion:'v2.0',
    category:'% Venta', field:'Margen comercial',
    before:'12.8%', after:'14.2%', delta:'+1.4 pp', impact:'+$92K / mes', impactValue:92,
    requestedBy:'Interno - Comercial', requester:'EC',
    reason:'Renegociación tras adjudicación competida — recuperar margen objetivo',
    status:'Aplicado', approver:'AM', tone:'good' },
  { id:'ch_p503_2', iso:'2026-04-22', date:'22 Abr 2026', projectId:'p503', projectName:'WM Santa Bárbara', client:'Walmart',
    fromVersion:'v2.0', toVersion:null,
    category:'Vigencia', field:'Plazo del contrato',
    before:'12 meses', after:'24 meses', delta:'+12 meses', impact:'Lock-in $33.6M', impactValue:0,
    requestedBy:'Interno - Comercial', requester:'EC',
    reason:'Extender contrato a 24 meses para asegurar facturación',
    status:'En negociación', approver:'—', tone:'warn' },
];

const SEED_CHANGELOG_P506 = [
  { id:'ch_p506_1', iso:'2026-02-10', date:'10 Feb 2026', projectId:'p506', projectName:'Heineken Norte', client:'Heineken',
    fromVersion:'v1.0', toVersion:'v1.1',
    category:'Forma de venta', field:'Modalidad comercial',
    before:'Por viaje (spot)', after:'Dedicado con mínimo garantizado', delta:'Cambio modelo', impact:'+$140K / mes', impactValue:140,
    requestedBy:'Cliente', requester:'Heineken — Logística',
    reason:'Cliente migra a dedicado por crecimiento de volumen 35%',
    status:'Aplicado', approver:'LM', tone:'good' },
  { id:'ch_p506_2', iso:'2026-05-10', date:'10 May 2026', projectId:'p506', projectName:'Heineken Norte', client:'Heineken',
    fromVersion:'v1.1', toVersion:null,
    category:'Gastos admin', field:'Overhead administrativo',
    before:'7.5%', after:'9.0%', delta:'+1.5 pp', impact:'−$28K / mes', impactValue:-28,
    requestedBy:'Interno - Finanzas', requester:'OL',
    reason:'Asignar coordinador dedicado de cuenta + control de cobranza',
    status:'Pendiente', approver:'—', tone:'info' },
];

const SEED_CHANGELOG_P701 = [
  { id:'ch_p701_1', iso:'2026-01-08', date:'08 Ene 2026', projectId:'p701', projectName:'Bimbo Centro', client:'Bimbo',
    fromVersion:'v2.0', toVersion:'v2.1',
    category:'Tarifa', field:'Tarifa por viaje',
    before:'$4,200', after:'$4,500', delta:'+7.1%', impact:'+$66K / mes', impactValue:66,
    requestedBy:'Interno - Comercial', requester:'EC',
    reason:'Actualización tarifaria anual + 5 nuevas rutas',
    status:'Aplicado', approver:'LM', tone:'good' },
  { id:'ch_p701_2', iso:'2026-05-05', date:'05 May 2026', projectId:'p701', projectName:'Bimbo Centro', client:'Bimbo',
    fromVersion:'v2.1', toVersion:null,
    category:'Volumen', field:'Unidades asignadas',
    before:'8 unidades', after:'10 unidades', delta:'+25%', impact:'+$310K / mes', impactValue:310,
    requestedBy:'Cliente', requester:'Bimbo — Distribución',
    reason:'Apertura de CEDIS Pachuca — sumar 2 unidades T3-S2',
    status:'En negociación', approver:'—', tone:'warn' },
];

const SEED_CHANGELOG_P702 = [
  { id:'ch_p702_1', iso:'2026-04-18', date:'18 Abr 2026', projectId:'p702', projectName:'FEMSA Monterrey', client:'FEMSA',
    fromVersion:'v1.0', toVersion:'v1.1',
    category:'% Venta', field:'Margen comercial',
    before:'12.0%', after:'13.7%', delta:'+1.7 pp', impact:'+$48K / mes', impactValue:48,
    requestedBy:'Interno - Comercial', requester:'EC',
    reason:'Cierre con mejora de margen tras justificar costo operativo',
    status:'Aplicado', approver:'AM', tone:'good' },
];

const SEED_CHANGELOG_P704 = [
  { id:'ch_p704_1', iso:'2026-05-02', date:'02 May 2026', projectId:'p704', projectName:'Coppel Bajío', client:'Coppel',
    fromVersion:'v3.0', toVersion:null,
    category:'Penalizaciones', field:'Penalización fill-rate',
    before:'Sin penalización', after:'1.5% por punto < 97%', delta:'Nueva cláusula', impact:'Riesgo −$24K / mes', impactValue:-24,
    requestedBy:'Cliente', requester:'Coppel — Operaciones',
    reason:'Cliente alinea SLA al estándar de su red',
    status:'Rechazado', approver:'LM', tone:'crit' },
  { id:'ch_p704_2', iso:'2026-05-14', date:'14 May 2026', projectId:'p704', projectName:'Coppel Bajío', client:'Coppel',
    fromVersion:'v3.0', toVersion:null,
    category:'Otros', field:'Inclusión de seguro ampliado',
    before:'Cobertura estándar', after:'Cobertura $30M por unidad', delta:'+$10M cobertura', impact:'+$12K / mes', impactValue:12,
    requestedBy:'Cliente', requester:'Coppel — Riesgos',
    reason:'Cliente solicita aumentar suma asegurada por valor de mercancía',
    status:'En negociación', approver:'—', tone:'warn' },
];

const SEED_TEAM_P501 = [
  { id:'tm1', who:'LM', name:'Luis Navarro',     role:'Project Manager',     group:'ESGARI',     internal:true,  resp:['Coordinación general','Punto de contacto cliente'] },
  { id:'tm2', who:'EM', name:'Edna Mata',        role:'Coordinadora Ops',     group:'Operaciones',internal:true,  resp:['Rolado de operadores','Atención de incidencias'] },
  { id:'tm3', who:'JR', name:'Jorge Ríos',       role:'Supervisor de flota',  group:'Operaciones',internal:true,  resp:['Mantenimiento de 12 unidades'] },
  { id:'tm4', who:'OL', name:'Octavio Lugo',     role:'Analista Finanzas',    group:'Finanzas',   internal:true,  resp:['Conciliación quincenal','Cobranza'] },
  { id:'tm5', who:'EC', name:'Erika Castro',     role:'Ejecutiva Comercial',  group:'Comercial',  internal:true,  resp:['Renovación de contrato','Negociación tarifas'] },
  { id:'tm6', who:'GS', name:'Gabriela Soto',    role:'Gerente de logística', group:'Cliente',    internal:false, resp:['Aprobación de viajes','Validación de KPIs'] },
  { id:'tm7', who:'MH', name:'Mario Hinojosa',   role:'Coord. embarques',     group:'Cliente',    internal:false, resp:['Liberación de andén','Contacto operativo diario'] },
];

// Rules — richer schema for the Config "Reglas" tab.
const FULL_RULES = [
  { id:'r1', name:'Caída de margen',       cond:'SI margen real < margen cotizado − 2 pp ENTONCES alerta crítica al PM',         sev:'crit', channels:['App','Email'],            who:['LM'],            on:true },
  { id:'r2', name:'OTIF bajo umbral',       cond:'SI OTIF < 90% por 2 días consecutivos ENTONCES alerta de advertencia',           sev:'warn', channels:['App','Email'],            who:['LM','EM'],       on:true },
  { id:'r3', name:'Incidencia crítica',     cond:'SI incidencia crítica sin atender > 4 h ENTONCES escalar a Director Ops',         sev:'crit', channels:['App','Email','WhatsApp'], who:['LM','EM','RA'],  on:true },
  { id:'r4', name:'Cobranza vencida',       cond:'SI cobranza > 50 días ENTONCES alerta crítica a Finanzas',                       sev:'warn', channels:['App','Email'],            who:['OL'],            on:true },
  { id:'r5', name:'Desviación COSS',        cond:'SI COSS supera presupuesto +5% ENTONCES alerta de advertencia',                  sev:'warn', channels:['App','Email'],            who:['OL','LM'],       on:true },
  { id:'r6', name:'Cotización sin respuesta',cond:'SI cotización sin respuesta > 5 días ENTONCES recordatorio al Comercial',        sev:'info', channels:['App'],                    who:['OS','AM'],       on:true },
  { id:'r7', name:'Renovación próxima',     cond:'SI renovación en < 30 días sin propuesta ENTONCES aviso a Comercial',            sev:'info', channels:['App','Email'],            who:['OS','LM'],       on:true },
  { id:'r8', name:'NPS por debajo de umbral',cond:'SI NPS trimestral < 7.5 ENTONCES alerta a Dirección',                            sev:'warn', channels:['App','Email'],            who:['RA','AM'],       on:true },
];

const INTEGRATIONS_SEED = [
  { id:'int_otm',  name:'OTM',                desc:'Oracle Transportation Management — sistema operativo de transporte', short:'OTM',  bg:'#FEE2E2', fg:'#B91C1C', on:true,  sync:'hace 5 min',  meta:'Conectado · sincronización automática' },
  { id:'int_ec',   name:'ESGARI Connect',     desc:'Chatbot conversacional para operadores y cliente',                    short:'EC',   bg:'#DBEAFE', fg:'#1E40AF', on:true,  sync:'hace 2 min',  meta:'247 conversaciones / mes' },
  { id:'int_cot',  name:'Cotizador v3',       desc:'Motor de pricing logístico interno',                                   short:'CO',   bg:'#E0E7FF', fg:'#3730A3', on:true,  sync:'hace 1 h',    meta:'Versión 3.4.2 · 12 cotizaciones hoy' },
  { id:'int_n8n',  name:'n8n',                desc:'Orquestador de workflows entre sistemas',                              short:'n8',   bg:'#FCE7F3', fg:'#9D174D', on:true,  sync:'activo',      meta:'14 workflows ejecutándose' },
  { id:'int_wa',   name:'WhatsApp Business',  desc:'Canal de alertas críticas y notificaciones a operadores',              short:'WA',   bg:'#DCFCE7', fg:'#166534', on:true,  sync:'hace 1 min',  meta:'247 mensajes último mes' },
  { id:'int_gm',   name:'Gmail',              desc:'Distribución automática de reportes ejecutivos',                       short:'GM',   bg:'#FEF3C7', fg:'#92400E', on:true,  sync:'hace 4 min',  meta:'38 reportes último mes' },
  { id:'int_gd',   name:'Google Drive',       desc:'Repositorio de RFQs, cotizaciones y documentos contractuales',         short:'GD',   bg:'#F3E8FF', fg:'#6B21A8', on:true,  sync:'hace 30 s',   meta:'1.2 GB usado de 50 GB' },
  { id:'int_pg',   name:'PostgreSQL',         desc:'Base de datos principal de la plataforma',                              short:'PG',   bg:'#DBEAFE', fg:'#0C4A6E', on:true,  sync:'tiempo real', meta:'99.9% uptime · v15.4' },
];

// Roles & permissions
const ROLES_SEED = [
  { id:'rol_dir', name:'Director',    perms:[true,true,true,true,true,true,true,true] },
  { id:'rol_pm',  name:'PM',          perms:[true,true,true,false,true,false,true,false] },
  { id:'rol_lo',  name:'Líder Ops',   perms:[true,true,true,false,false,false,true,false] },
  { id:'rol_fin', name:'Finanzas',    perms:[true,false,true,false,true,false,true,false] },
  { id:'rol_com', name:'Comercial',   perms:[true,true,true,false,false,false,true,false] },
  { id:'rol_ops', name:'Operaciones', perms:[true,false,false,false,false,false,false,false] },
];

const HISTORY_SEED = [
  { id:'h1', name:'Ejecutivo semanal · 12 may',       tpl:'Ejecutivo semanal',     gen:'12 may · 8:02 AM',  by:'Sistema', period:'05 may–11 may', size:'2.4 MB' },
  { id:'h2', name:'Rentabilidad abril',                tpl:'Rentabilidad',          gen:'01 may · 9:14 AM',  by:'OL',      period:'Abril 2026',     size:'1.8 MB' },
  { id:'h3', name:'Pipeline 09 may',                   tpl:'Pipeline',              gen:'09 may · 5:00 PM',  by:'Sistema', period:'Semana 19',      size:'960 KB' },
  { id:'h4', name:'Incidencias Pepsi · semana 18',     tpl:'Incidencias y SLA',     gen:'05 may · 4:38 PM',  by:'EM',      period:'27 abr–03 may',  size:'1.2 MB' },
  { id:'h5', name:'Ejecutivo semanal · 05 may',       tpl:'Ejecutivo semanal',     gen:'05 may · 8:01 AM',  by:'Sistema', period:'28 abr–04 may',  size:'2.3 MB' },
];

function initialState() {
  return {
    projects:        [],
    pipeline:        { nuevo:{cards:[]}, cotizando:{cards:[]}, enviado:{cards:[]}, negociacion:{cards:[]}, ganado:{cards:[]} },
    rfqs:            RFQ_BY_TAB_INIT(),
    alerts:          [],
    resolvedAlertIds: [],
    dismissedNotifIds: [],
    hiddenClients:   [],
    alertsResolved:  0,
    projectEvents:   {},
    rules:           FULL_RULES.map(r => ({ ...r })),
    integrations:    INTEGRATIONS_SEED.map(i => ({ ...i })),
    kpiGoals:        {},
    kpiEnabled:      Object.fromEntries(window.MOCK.ALL_KPIS.map(k => [k.id, true])),
    kpis:            window.MOCK.ALL_KPIS.map(k => ({ ...k })),
    users:           window.MOCK.ALL_USERS.map(u => ({ ...u })),
    roles:           ROLES_SEED.map(r => ({ ...r, perms: r.perms.slice() })),
    scheduledReports:[
      { id:'s1', name:'Ejecutivo semanal',          tpl:'Reporte ejecutivo semanal', next:'Lunes 8:00 AM',     freq:'Semanal',      recipients:['RA','AM'],  on:true },
      { id:'s2', name:'Rentabilidad Q2',            tpl:'Rentabilidad por proyecto', next:'1 Jun 9:00 AM',     freq:'Mensual',      recipients:['OL','LM'],  on:true },
      { id:'s3', name:'Pipeline comercial viernes', tpl:'Pipeline comercial',        next:'Viernes 5:00 PM',   freq:'Semanal',      recipients:['OS','AM'],  on:true },
      { id:'s4', name:'Incidencias / SLA Pepsi',    tpl:'Incidencias y SLA',         next:'Pausado',           freq:'Semanal',      recipients:['EM','LM'],  on:false },
    ],
    reportHistory:   [],
    clients:         [],
    documents:       {},
    incidents:       {},
    quotes:          {},
    changeLog:       {},
    team:            {},
    catalogs:        {
      verticales: ['Retail / Mass Consumption','Bebidas','Industrial','Portuario','Alimentos','Farma','Automotriz','E-commerce'],
      tipos: ['DEDICADO','SPOT'],
      vendedores: ['Salvador Moreno','Jazmin','Victor','Enrique','Edgar Bustos','Oliver'],
      unidades: ['Tracto full','Tracto sencillo','Rabón','Tortón','5 Toneladas','1 Tonelada','Plataforma','Refrigerado'],
      rutas: [],
    },
    notifications: [],
    grupos: [
      {"id": "GRP-1", "nombre": "Tractocamion sencillo | portacontenedor | Foranea", "tipo_unidad": "Tracto Sencillo", "tipo_equipo": "Portacontenedor", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 2.5, "bono_operador_km": 5.35, "carga_social_pct": 0.335476, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 0.0, "gps_caja_mes": 0.0, "velocidad_gobernada_kmh": 60.0, "margen_objetivo_pct": 0.03, "precio_diesel_override": 23.5, "costos_vehiculo": [{"concepto": "Arrendamiento", "monto": 34870.05}, {"concepto": "Intereses", "monto": 14294.97}, {"concepto": "Instalacion GPS/Renta Unidad", "monto": 430.46}, {"concepto": "Mantenimiento Unidad", "monto": 15441.55}, {"concepto": "Seguro", "monto": 9542.28}, {"concepto": "Arrendamiento portacontenedor", "monto": 7626.24}, {"concepto": "Instalacion GPS/Portacontenedor", "monto": 430.46}], "costos_operador": [{"concepto": "Sueldo", "monto": 15000.0}, {"concepto": "Prestaciones", "monto": 7650.0}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}, {"concepto": "Seguro de vida", "monto": 324.42}, {"concepto": "Socioeconomico", "monto": 123.25}, {"concepto": "Uniforme", "monto": 260.0}, {"concepto": "Antidopping", "monto": 280.75}, {"concepto": "Workbeat", "monto": 150.0}]},
      {"id": "GRP-2", "nombre": "1 Tonelada | caja seca | Foranea", "tipo_unidad": "1 TON", "tipo_equipo": "Caja seca", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 8.0, "bono_operador_km": 1.5, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 416.63, "gps_caja_mes": 0.0, "costos_vehiculo": [{"concepto": "Arrendamiento", "monto": 16000.0}, {"concepto": "Seguro", "monto": 2500.0}, {"concepto": "Mantenimiento", "monto": 3200.0}], "costos_operador": [{"concepto": "Sueldo", "monto": 9577.52}, {"concepto": "Prestaciones", "monto": 4884.54}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}]},
      {"id": "GRP-3", "nombre": "Tractocamion full | portacontenedor | Foranea", "tipo_unidad": "Tracto Full", "tipo_equipo": "Portacontenedor", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 2.0, "bono_operador_km": 5.1, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 416.63, "gps_caja_mes": 476.5, "costos_vehiculo": [{"concepto": "Arrendamiento Unidad", "monto": 82069.67}, {"concepto": "Intereses Unidad", "monto": 21463.91}, {"concepto": "Seguro Unidad", "monto": 9542.28}, {"concepto": "Mantenimiento Unidad", "monto": 15441.55}, {"concepto": "Arrendamiento portacontenedor", "monto": 7626.24}], "costos_operador": [{"concepto": "Sueldo", "monto": 15000.0}, {"concepto": "Prestaciones", "monto": 7650.0}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}, {"concepto": "Seguro de vida", "monto": 324.42}, {"concepto": "Socioeconomico", "monto": 123.25}, {"concepto": "Uniforme", "monto": 260.0}, {"concepto": "Antidopping", "monto": 280.75}, {"concepto": "Workbeat", "monto": 150.0}]},
      {"id": "GRP-4", "nombre": "Tractocamion sencillo | caja seca | Foranea", "tipo_unidad": "Tracto Sencillo", "tipo_equipo": "Caja seca", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 2.5, "bono_operador_km": 3.0, "carga_social_pct": 0.40835, "carga_fiscal_pct": 0.0, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 0.0, "gps_caja_mes": 0.0, "costos_vehiculo": [{"concepto": "Arrendamiento Unidad", "monto": 34870.05}, {"concepto": "Intereses Unidad", "monto": 14294.97}, {"concepto": "Seguro Unidad", "monto": 9542.28}, {"concepto": "Mantenimiento Unidad", "monto": 15441.55}, {"concepto": "Renta Caja", "monto": 15000.0}, {"concepto": "Mantenimiento Caja", "monto": 0.01}, {"concepto": "Rotulacion Unidad", "monto": 204.16}, {"concepto": "Instalacion y renta GPS Caja", "monto": 476.5}, {"concepto": "GPS Unidad", "monto": 416.63}, {"concepto": "Rotulacion Caja", "monto": 331.94}, {"concepto": "Desrotulacion Unidad", "monto": 38.61}, {"concepto": "Desrotulacion Caja", "monto": 38.61}], "costos_operador": [{"concepto": "Sueldo", "monto": 15000.0}, {"concepto": "Prestaciones", "monto": 7650.0}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}, {"concepto": "Seguro de vida", "monto": 324.42}, {"concepto": "Socioeconomico", "monto": 123.25}, {"concepto": "Uniforme", "monto": 260.0}, {"concepto": "Antidopping", "monto": 280.75}, {"concepto": "Workbeat", "monto": 150.0}]},
      {"id": "GRP-5", "nombre": "Rabon | caja seca | Foranea", "tipo_unidad": "Rabón/Tortón", "tipo_equipo": "Caja seca", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 3.8, "bono_operador_km": 2.35, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 0.0, "gps_caja_mes": 0.0, "costos_vehiculo": [{"concepto": "Arrendamiento", "monto": 34925.22}, {"concepto": "Intereses", "monto": 8757.476559}, {"concepto": "Seguro", "monto": 9000.0}, {"concepto": "Mantenimiento", "monto": 9665.9}, {"concepto": "Instalacion y Renta GPS", "monto": 430.46}, {"concepto": "Rotulacion", "monto": 147.22}, {"concepto": "Desrotulacion", "monto": 38.61}], "costos_operador": [{"concepto": "Sueldo", "monto": 15000.0}, {"concepto": "Prestaciones", "monto": 7650.0}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}, {"concepto": "Seguro vida GMM", "monto": 324.42}, {"concepto": "Socioeconomico", "monto": 123.25}, {"concepto": "Uniforme", "monto": 260.0}, {"concepto": "Antidoping", "monto": 280.75}, {"concepto": "Workbeat", "monto": 150.0}]},
      {"id": "GRP-6", "nombre": "5 Toneladas | caja seca | Foranea", "tipo_unidad": "5 TON", "tipo_equipo": "Caja seca", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 5.0, "bono_operador_km": 2.0, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 416.63, "gps_caja_mes": 0.0, "costos_vehiculo": [{"concepto": "Arrendamiento", "monto": 26000.0}, {"concepto": "Seguro", "monto": 4500.0}, {"concepto": "Mantenimiento", "monto": 6500.0}], "costos_operador": [{"concepto": "Sueldo", "monto": 9577.52}, {"concepto": "Prestaciones", "monto": 4884.54}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}]},
      {"id": "GRP-8", "nombre": "Tractocamion full | caja seca | Foranea", "tipo_unidad": "Tracto Full", "tipo_equipo": "Caja seca", "tipo_ruta": "Foranea", "activo": true, "rendimiento_kml": 2.0, "bono_operador_km": 5.1, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 416.63, "gps_caja_mes": 476.5, "costos_vehiculo": [{"concepto": "Arrendamiento Unidad", "monto": 82069.67}, {"concepto": "Intereses Unidad", "monto": 21463.91}, {"concepto": "Seguro Unidad", "monto": 9542.28}, {"concepto": "Mantenimiento Unidad", "monto": 15441.55}, {"concepto": "Renta Caja", "monto": 30000.0}, {"concepto": "GPS Unidad", "monto": 416.63}, {"concepto": "GPS Caja", "monto": 476.5}], "costos_operador": [{"concepto": "Sueldo", "monto": 15000.0}, {"concepto": "Prestaciones", "monto": 7650.0}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}, {"concepto": "Seguro de vida", "monto": 324.42}, {"concepto": "Socioeconomico", "monto": 123.25}, {"concepto": "Uniforme", "monto": 260.0}, {"concepto": "Antidopping", "monto": 280.75}, {"concepto": "Workbeat", "monto": 150.0}]},
      {"id": "GRP-12", "nombre": "Rabon | caja seca | Regional", "tipo_unidad": "Rabón/Tortón", "tipo_equipo": "Caja seca", "tipo_ruta": "Regional", "activo": true, "rendimiento_kml": 3.8, "bono_operador_km": 2.35, "carga_social_pct": 0.31, "carga_fiscal_pct": 0.075, "factor_riesgo_km": 1.5, "km_arrendadora_km": 1.25, "gps_mes": 430.46, "gps_caja_mes": 0.0, "costos_vehiculo": [{"concepto": "Arrendamiento", "monto": 34925.22}, {"concepto": "Intereses", "monto": 8757.476559}, {"concepto": "Seguro", "monto": 9000.0}, {"concepto": "Mantenimiento", "monto": 9665.9}], "costos_operador": [{"concepto": "Sueldo", "monto": 9577.52}, {"concepto": "Prestaciones", "monto": 4884.54}, {"concepto": "Seguro RC", "monto": 250.0}, {"concepto": "Celular", "monto": 350.0}]},
    ],
    routes: [],
  };
}

// Estado VACÍO — para "empezar de cero" sin datos de ejemplo.
// Conserva la estructura pero todas las listas en blanco; mantiene reglas de
// alerta y catálogos de configuración (no son "datos", son ajustes).
function emptyState() {
  const base = initialState();
  return {
    ...base,
    projects: [],
    pipeline: Object.keys(base.pipeline).reduce((acc, k) => {
      acc[k] = { ...base.pipeline[k], cards: [] }; return acc;
    }, {}),
    rfqs: { pendientes:[], proceso:[], enviadas:[], ganadas:[], perdidas:[], descartadas:[] },
    clients: [],
    incidents: {}, quotes: {}, changeLog: {}, team: {}, documents: {}, projectEvents: {},
    alerts: [], notifications: [],
    resolvedAlertIds: [], dismissedNotifIds: [], hiddenClients: [],
    routes: [],
    grupos: base.grupos,
    alertsResolved: 0,
  };
}

function reducer(state, action) {
  const a = action;
  switch (a.type) {
    case 'STATE.RESET': return initialState();
    case 'RFQ.RELOAD_SEED':
      // Recarga las solicitudes del Excel y descarta las de ejemplo/prueba,
      // sin tocar rutas, cambios ni configuración.
      return { ...state, rfqs: RFQ_BY_TAB_INIT() };
    case 'STATE.EMPTY': return emptyState();
    case 'STATE.HYDRATE': return a.state;

    // ── Histórico de rutas ──────────────────────────────────────────────
    case 'ROUTE.ADD':
      return { ...state, routes: [a.route, ...(state.routes || [])] };
    case 'ROUTE.UPDATE':
      return { ...state, routes: (state.routes || []).map(r => r.id === a.id ? { ...r, ...a.patch } : r) };
    case 'ROUTE.REMOVE':
      return { ...state, routes: (state.routes || []).filter(r => r.id !== a.id) };

    // ── Grupos operativos (base de datos de costos del cotizador) ───────
    case 'GRUPO.ADD':
      return { ...state, grupos: [...(state.grupos || []), a.grupo] };
    case 'GRUPO.UPDATE':
      return { ...state, grupos: (state.grupos || []).map(g => g.id === a.id ? { ...g, ...a.patch } : g) };
    case 'GRUPO.REMOVE':
      return { ...state, grupos: (state.grupos || []).filter(g => g.id !== a.id) };
    case 'GRUPO.TOGGLE':
      return { ...state, grupos: (state.grupos || []).map(g => g.id === a.id ? { ...g, activo: !g.activo } : g) };

    // ── RFQ ─────────────────────────────────────────────────────────────
    case 'RFQ.CREATE':
      return { ...state, rfqs: { ...state.rfqs, pendientes:[a.payload, ...state.rfqs.pendientes] } };
    case 'RFQ.MOVE_TO_PROGRESS': {
      const r = state.rfqs.pendientes.find(x => x.id === a.id);
      if (!r) return state;
      return { ...state, rfqs: {
        ...state.rfqs,
        pendientes: state.rfqs.pendientes.filter(x => x.id !== a.id),
        proceso:    [r, ...state.rfqs.proceso],
      }};
    }
    case 'RFQ.MOVE_TO_SENT': {
      // En cotización → Propuesta enviada (esperando respuesta del cliente).
      const r = state.rfqs.proceso.find(x => x.id === a.id);
      if (!r) return state;
      const sent = { ...r, sentDate: a.payload && a.payload.sentDate || 'hoy',
                     sentValue: a.payload && a.payload.value || r.value };
      // Refleja el movimiento también en el pipeline (a la columna "enviada").
      const pipe = { ...state.pipeline };
      let moved = null;
      for (const k of Object.keys(pipe)) {
        const idx = pipe[k].cards.findIndex(c => c.projectId === r.id || c.id === 'pc_' + r.id);
        if (idx >= 0) { moved = pipe[k].cards[idx]; pipe[k] = { ...pipe[k], cards: pipe[k].cards.filter((_, i) => i !== idx) }; break; }
      }
      if (pipe.enviada) {
        const card = moved || { id:'pc_'+r.id, projectId:r.id, client:r.client, title:`${r.client} ${r.vertical||''}`.trim(), type:r.type, value:r.value, pm:r.pm||'LM', vertical:r.vertical||'—', risk:'medio' };
        pipe.enviada = { ...pipe.enviada, cards: [card, ...pipe.enviada.cards] };
      }
      return { ...state, pipeline: pipe, rfqs: {
        ...state.rfqs,
        proceso:  state.rfqs.proceso.filter(x => x.id !== a.id),
        enviadas: [sent, ...(state.rfqs.enviadas || [])],
      }};
    }
    case 'RFQ.UPDATE': {
      // Actualiza una solicitud en CUALQUIER etapa (un solo lugar de edición).
      const rfqs = {};
      Object.keys(state.rfqs).forEach(L => {
        rfqs[L] = (state.rfqs[L] || []).map(r => r.id === a.id ? { ...r, ...a.patch } : r);
      });
      return { ...state, rfqs };
    }
    case 'RFQ.DISCARD':
      return { ...state, rfqs: { ...state.rfqs, pendientes: state.rfqs.pendientes.filter(x => x.id !== a.id) } };
    case 'RFQ.DELETE': {
      // Elimina una solicitud de CUALQUIER etapa (para limpiar ejemplos).
      const id = a.id;
      const rfqs = {};
      Object.keys(state.rfqs).forEach(L => { rfqs[L] = (state.rfqs[L] || []).filter(x => x.id !== id); });
      // Si esa RFQ generó proyecto/tarjeta/cotización (mismo id), límpialos también.
      const pipeline = {};
      Object.keys(state.pipeline).forEach(k => {
        pipeline[k] = { ...state.pipeline[k], cards: (state.pipeline[k].cards || []).filter(c => c.projectId !== id && c.id !== 'pc_' + id) };
      });
      const quotes = { ...state.quotes }; delete quotes[id];
      return {
        ...state, rfqs, pipeline, quotes,
        projects: state.projects.filter(p => p.id !== id),
      };
    }
    case 'RFQ.MARK_WON': {
      // Find the RFQ in either pendientes, proceso or enviadas
      const p = a.payload || {};
      const lists = ['proceso', 'enviadas', 'pendientes'];
      const fromList = lists.find(L => (state.rfqs[L] || []).some(x => x.id === a.id)) || 'pendientes';
      const r = (state.rfqs[fromList] || []).find(x => x.id === a.id);
      if (!r) return state;

      const projName = p.project || `${r.client} ${r.vertical || ''}`.trim();
      const margin   = p.margin || r.margin || 13.5;
      // Valor mensual en M MXN: intenta parsear "$2.4M MXN/mes" o número.
      const parseM = (v) => {
        if (typeof v === 'number') return v;
        const m = String(v || '').match(/([\d.]+)\s*M/i);
        return m ? parseFloat(m[1]) : (parseFloat(v) || 1.0);
      };
      const monthly = p.monthlyM != null ? p.monthlyM : parseM(r.value);

      const won = {
        id: r.id, client: r.client,
        project: projName, type: r.type,
        value: p.value || r.value || '—',
        margin, daysToClose: p.daysToClose || 0,
        closed: p.closed || 'hoy',
        pm: r.pm || p.pm || 'LM',
        notes: p.notes || '',
        projectId: r.id, // enlaza la RFQ ganada con su proyecto
      };

      // 1) Crear proyecto activo real (mismo id que la RFQ) si no existe.
      const exists = state.projects.some(p => p.id === r.id);
      const newProject = exists ? null : {
        id: r.id, name: projName, client: r.client,
        type: r.type || 'DEDICADO', vertical: r.vertical || '—',
        start: 'hoy', monthly, otif: 96, margin, days: 0,
        pm: r.pm || 'LM', status: 'En arranque',
        route: r.geo || r.route || '', volume: r.volume || '',
        unit: r.unit || '—',
        fromRFQ: r.id,
      };

      // 2) Tarjeta de pipeline en "Aprobado" (proyecto ganado, por arrancar).
      const card = {
        id: 'pc_' + r.id, projectId: r.id, client: r.client,
        title: projName, type: r.type || 'DEDICADO',
        value: won.value, pm: won.pm, vertical: r.vertical || '—',
        risk: (margin < 11 ? 'alto' : margin < 13 ? 'medio' : 'bajo'),
      };
      const pipe = { ...state.pipeline };
      if (pipe.aprobado) {
        pipe.aprobado = { ...pipe.aprobado, cards: [card, ...pipe.aprobado.cards] };
      }

      // 3) Cotización semilla para que el detalle muestre info real.
      const seedQuote = {
        id: 'q_' + r.id, version: 'v1', date: 'hoy', status: 'Aprobada',
        venta: won.value, margin: `${margin}%`, author: won.pm,
        notes: 'Generada automáticamente al ganar la RFQ',
      };

      return {
        ...state,
        projects: newProject ? [newProject, ...state.projects] : state.projects,
        pipeline: pipe,
        quotes: { ...state.quotes, [r.id]: [seedQuote, ...(state.quotes[r.id] || [])] },
        rfqs: {
          ...state.rfqs,
          [fromList]: state.rfqs[fromList].filter(x => x.id !== a.id),
          ganadas: [won, ...state.rfqs.ganadas],
        },
      };
    }
    case 'RFQ.MARK_LOST': {
      const p = a.payload || {};
      const lists = ['proceso', 'enviadas', 'pendientes'];
      const fromList = lists.find(L => (state.rfqs[L] || []).some(x => x.id === a.id)) || 'pendientes';
      const r = (state.rfqs[fromList] || []).find(x => x.id === a.id);
      if (!r) return state;
      const lost = {
        id: r.id,
        client: r.client,
        project: p.project || `${r.client} ${r.vertical || ''}`.trim(),
        type: r.type,
        value: p.value || r.value || '—',
        reason: p.reason,
        detail: p.detail || '',
        winner: p.winner || 'Sin identificar',
        gap: p.gap || '',
        daysToClose: p.daysToClose || 0,
        closed: p.closed || 'hoy',
        pm: r.pm || p.pm || 'LM',
        lesson: p.lesson || '',
      };
      return { ...state, rfqs: {
        ...state.rfqs,
        [fromList]: state.rfqs[fromList].filter(x => x.id !== a.id),
        perdidas: [lost, ...state.rfqs.perdidas],
      }};
    }

    // ── Alerts ──────────────────────────────────────────────────────────
    case 'ALERT.RESOLVE':
      return {
        ...state,
        alerts: state.alerts.filter(x => x.id !== a.id),
        resolvedAlertIds: [...(state.resolvedAlertIds || []), a.id],
        alertsResolved: state.alertsResolved + 1,
      };
    case 'ALERT.POSTPONE':
      return { ...state, alerts: state.alerts.filter(x => x.id !== a.id) };

    // ── Pipeline ────────────────────────────────────────────────────────
    case 'PIPELINE.MOVE': {
      const { cardId, from, to } = a;
      if (from === to) return state;
      const src = state.pipeline[from];
      const card = src.cards.find(c => c.id === cardId);
      if (!card) return state;
      return { ...state, pipeline: {
        ...state.pipeline,
        [from]: { ...src, cards: src.cards.filter(c => c.id !== cardId) },
        [to]:   { ...state.pipeline[to], cards: [{...card, days:0}, ...state.pipeline[to].cards] },
      }};
    }
    case 'PIPELINE.ADD_CARD':
      return { ...state, pipeline: { ...state.pipeline,
        [a.stage]: { ...state.pipeline[a.stage], cards: [a.card, ...state.pipeline[a.stage].cards] } } };

    case 'PIPELINE.REMOVE_CARD': {
      const pipeline = {};
      Object.keys(state.pipeline).forEach(k => {
        pipeline[k] = { ...state.pipeline[k], cards: (state.pipeline[k].cards || []).filter(c => c.id !== a.cardId) };
      });
      return { ...state, pipeline };
    }

    // ── Bitácora ────────────────────────────────────────────────────────
    case 'PROJECT_EVENT.ADD': {
      const list = state.projectEvents[a.projectId] || [];
      return { ...state, projectEvents: { ...state.projectEvents, [a.projectId]: [a.event, ...list] } };
    }
    case 'PROJECT_EVENT.REMOVE': {
      const list = state.projectEvents[a.projectId] || [];
      return { ...state, projectEvents: { ...state.projectEvents, [a.projectId]: list.filter(e => e.id !== a.id) } };
    }

    // ── Rules ───────────────────────────────────────────────────────────
    case 'RULE.TOGGLE':
      return { ...state, rules: state.rules.map(r => r.id === a.id ? { ...r, on:!r.on } : r) };
    case 'RULE.ADD':
      return { ...state, rules: [a.rule, ...state.rules] };
    case 'RULE.UPDATE':
      return { ...state, rules: state.rules.map(r => r.id === a.id ? { ...r, ...a.patch } : r) };
    case 'RULE.REMOVE':
      return { ...state, rules: state.rules.filter(r => r.id !== a.id) };

    // ── Integrations ────────────────────────────────────────────────────
    case 'INT.TOGGLE':
      return { ...state, integrations: state.integrations.map(i => i.id === a.id ? { ...i, on:!i.on } : i) };
    case 'INT.ADD':
      return { ...state, integrations: [a.integration, ...state.integrations] };
    case 'INT.REMOVE':
      return { ...state, integrations: state.integrations.filter(i => i.id !== a.id) };
    case 'INT.UPDATE':
      return { ...state, integrations: state.integrations.map(i => i.id === a.id ? { ...i, ...a.patch } : i) };

    // ── KPIs ────────────────────────────────────────────────────────────
    case 'KPI.SET_GOAL':
      return { ...state, kpiGoals: { ...state.kpiGoals, [a.id]: a.value },
        kpis: state.kpis.map(k => k.id === a.id ? { ...k, goal: a.value } : k) };
    case 'KPI.TOGGLE':
      return { ...state, kpiEnabled: { ...state.kpiEnabled, [a.id]: !state.kpiEnabled[a.id] } };
    case 'KPI.ADD':
      return { ...state, kpis: [a.kpi, ...state.kpis],
        kpiEnabled: { ...state.kpiEnabled, [a.kpi.id]: true } };
    case 'KPI.REMOVE':
      return { ...state, kpis: state.kpis.filter(k => k.id !== a.id) };
    case 'KPI.UPDATE':
      return { ...state, kpis: state.kpis.map(k => k.id === a.id ? { ...k, ...a.patch } : k) };

    // ── Users ───────────────────────────────────────────────────────────
    case 'USERS.ADD':    return { ...state, users: [a.user, ...state.users] };
    case 'USERS.REMOVE': return { ...state, users: state.users.filter(u => u.email !== a.email) };
    case 'USERS.UPDATE': return { ...state, users: state.users.map(u => u.email === a.email ? { ...u, ...a.patch } : u) };

    // ── Roles ───────────────────────────────────────────────────────────
    case 'ROLE.ADD':           return { ...state, roles: [a.role, ...state.roles] };
    case 'ROLE.REMOVE':         return { ...state, roles: state.roles.filter(r => r.id !== a.id) };
    case 'ROLE.TOGGLE_PERM': {
      return { ...state, roles: state.roles.map(r => {
        if (r.id !== a.id) return r;
        const perms = r.perms.slice(); perms[a.idx] = !perms[a.idx];
        return { ...r, perms };
      }) };
    }

    // ── Scheduled reports ───────────────────────────────────────────────
    case 'SCHED.ADD':    return { ...state, scheduledReports: [a.s, ...state.scheduledReports] };
    case 'SCHED.REMOVE': return { ...state, scheduledReports: state.scheduledReports.filter(s => s.id !== a.id) };
    case 'SCHED.TOGGLE': return { ...state, scheduledReports: state.scheduledReports.map(s => s.id===a.id ? {...s, on:!s.on} : s) };
    case 'SCHED.UPDATE': return { ...state, scheduledReports: state.scheduledReports.map(s => s.id===a.id ? {...s, ...a.patch} : s) };

    // ── Report history ──────────────────────────────────────────────────
    case 'HIST.ADD':     return { ...state, reportHistory: [a.h, ...state.reportHistory] };

    // ── Clients ─────────────────────────────────────────────────────────
    case 'CLIENTS.ADD':    return { ...state, clients: [a.c, ...state.clients] };
    case 'CLIENTS.UPDATE': return { ...state, clients: state.clients.map(c => c.short === a.short ? { ...c, ...a.patch } : c) };
    case 'CLIENTS.REMOVE': return {
      ...state,
      clients: state.clients.filter(c => c.short !== a.short && c.name !== a.short),
      hiddenClients: [...(state.hiddenClients || []), a.short],
    };

    // ── Projects ────────────────────────────────────────────────────────
    case 'PROJECTS.ADD':    return { ...state, projects: [a.p, ...state.projects] };
    case 'PROJECTS.UPDATE': return { ...state, projects: state.projects.map(p => p.id === a.id ? { ...p, ...a.patch } : p) };
    case 'PROJECTS.REMOVE': {
      const id = a.id;
      const drop = (obj) => {
        if (!obj || !(id in obj)) return obj;
        const next = { ...obj };
        delete next[id];
        return next;
      };
      return {
        ...state,
        projects:      state.projects.filter(p => p.id !== id),
        // Cascada: elimina todo lo asociado al proyecto para no dejar huérfanos
        // que se mezclen con otros proyectos/incidencias.
        incidents:     drop(state.incidents),
        quotes:        drop(state.quotes),
        changeLog:     drop(state.changeLog),
        team:          drop(state.team),
        documents:     drop(state.documents),
        projectEvents: drop(state.projectEvents),
      };
    }

    // ── Per-project documents ───────────────────────────────────────────
    case 'DOCS.ADD': {
      const list = state.documents[a.projectId] || [];
      return { ...state, documents: { ...state.documents, [a.projectId]: [a.doc, ...list] } };
    }
    case 'DOCS.REMOVE': {
      const list = state.documents[a.projectId] || [];
      return { ...state, documents: { ...state.documents, [a.projectId]: list.filter(d => d.id !== a.id) } };
    }

    // ── Per-project incidents ───────────────────────────────────────────
    case 'INC.ADD': {
      const list = state.incidents[a.projectId] || [];
      return { ...state, incidents: { ...state.incidents, [a.projectId]: [a.inc, ...list] } };
    }
    case 'INC.UPDATE': {
      const list = state.incidents[a.projectId] || [];
      return { ...state, incidents: { ...state.incidents, [a.projectId]: list.map(i => i.id === a.id ? { ...i, ...a.patch } : i) } };
    }
    case 'INC.REMOVE': {
      const list = state.incidents[a.projectId] || [];
      return { ...state, incidents: { ...state.incidents, [a.projectId]: list.filter(i => i.id !== a.id) } };
    }

    // ── Per-project quote versions ──────────────────────────────────────
    case 'QUOTE.ADD': {
      const list = state.quotes[a.projectId] || [];
      return { ...state, quotes: { ...state.quotes, [a.projectId]: [...list, a.quote] } };
    }
    case 'QUOTE.REMOVE': {
      const list = state.quotes[a.projectId] || [];
      return { ...state, quotes: { ...state.quotes, [a.projectId]: list.filter(q => q.id !== a.id) } };
    }

    // ── Per-project change-control log ──────────────────────────────────
    case 'CHANGELOG.ADD': {
      const map = state.changeLog || {};
      const list = map[a.projectId] || [];
      return { ...state, changeLog: { ...map, [a.projectId]: [a.change, ...list] } };
    }
    case 'CHANGELOG.UPDATE': {
      const map = state.changeLog || {};
      const list = map[a.projectId] || [];
      return { ...state, changeLog: { ...map, [a.projectId]: list.map(c => c.id === a.id ? { ...c, ...a.patch } : c) } };
    }
    case 'CHANGELOG.REMOVE': {
      const map = state.changeLog || {};
      const list = map[a.projectId] || [];
      return { ...state, changeLog: { ...map, [a.projectId]: list.filter(c => c.id !== a.id) } };
    }

    // ── Per-project team ────────────────────────────────────────────────
    case 'TEAM.ADD': {
      const list = state.team[a.projectId] || [];
      return { ...state, team: { ...state.team, [a.projectId]: [...list, a.member] } };
    }
    case 'TEAM.UPDATE': {
      const list = state.team[a.projectId] || [];
      return { ...state, team: { ...state.team, [a.projectId]: list.map(m => m.id === a.id ? { ...m, ...a.patch } : m) } };
    }
    case 'TEAM.REMOVE': {
      const list = state.team[a.projectId] || [];
      return { ...state, team: { ...state.team, [a.projectId]: list.filter(m => m.id !== a.id) } };
    }

    // ── Catalogs ────────────────────────────────────────────────────────
    case 'CATALOG.ADD':
      return { ...state, catalogs: { ...state.catalogs, [a.key]: [a.value, ...(state.catalogs[a.key] || [])] } };
    case 'CATALOG.REMOVE':
      return { ...state, catalogs: { ...state.catalogs, [a.key]: state.catalogs[a.key].filter(v => v !== a.value) } };
    case 'CATALOG.UPDATE':
      return { ...state, catalogs: { ...state.catalogs, [a.key]: state.catalogs[a.key].map(v => v === a.old ? a.value : v) } };

    // ── Notifications ───────────────────────────────────────────────────
    case 'NOTIF.READ':  return { ...state, dismissedNotifIds: [...(state.dismissedNotifIds||[]), a.id], notifications: state.notifications.filter(n => n.id !== a.id) };
    case 'NOTIF.CLEAR': {
      // Marca como descartadas todas las notificaciones derivadas actuales + limpia manuales.
      const current = window.selectNotifications ? window.selectNotifications(state).map(n => n.id) : [];
      return { ...state, dismissedNotifIds: [...(state.dismissedNotifIds||[]), ...current], notifications: [] };
    }
    case 'NOTIF.ADD':   return { ...state, notifications: [a.n, ...state.notifications] };

    default: return state;
  }
}

// ─── Persistence ─────────────────────────────────────────────────────────────
const STORAGE_KEY = 'pm-esgari:v5';

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    // __v 2 = versión limpia v1 (solo solicitudes del Excel, sin ejemplos).
    // Un estado guardado con __v < 2 trae datos de ejemplo viejos: lo descartamos
    // para que arranque limpio con los datos del Excel.
    if (data && data.__v === 4 && data.state) return data.state;
    return null;
  } catch (e) {
    console.warn('No se pudo cargar el estado guardado', e);
    return null;
  }
}

// Rellena campos que no existían en versiones anteriores del estado guardado.
// Sin esto, un estado viejo (sin "grupos" o "routes") rompería vistas nuevas.
function mergeWithDefaults(saved) {
  if (!saved) return saved;
  const base = initialState();
  const merged = { ...base, ...saved };
  // Config que debe existir siempre; si el guardado no la trae, usa la de fábrica.
  if (!Array.isArray(saved.grupos) || saved.grupos.length === 0) merged.grupos = base.grupos;
  if (!Array.isArray(saved.routes)) merged.routes = base.routes;
  if (!Array.isArray(saved.resolvedAlertIds)) merged.resolvedAlertIds = [];
  if (!Array.isArray(saved.dismissedNotifIds)) merged.dismissedNotifIds = [];
  if (!Array.isArray(saved.hiddenClients)) merged.hiddenClients = [];
  return merged;
}

function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ __v:4, state }));
  } catch (e) { /* quota or disabled — ignore */ }
}

const AppCtx = React.createContext(null);

function AppProvider({ children }) {
  const [state, dispatch] = React.useReducer(reducer, undefined, () => {
    const saved = loadPersisted();
    return saved ? mergeWithDefaults(saved) : initialState();
  });

  // Guards so the remote-hydrate does not immediately bounce back as a save,
  // and so the very first local state is not pushed before we read the cloud.
  const skipNextSave = React.useRef(false);
  const cloudReady   = React.useRef(false);

  // ── 1) Al montar: si hay nube configurada, baja el estado compartido ───────
  // La nube es la "fuente de verdad" del equipo; localStorage es solo caché.
  React.useEffect(() => {
    const cloud = window.PMCloud;
    if (cloud && cloud.isConfigured()) {
      cloud.loadRemote().then((res) => {
        if (res && res.state) {
          skipNextSave.current = true;          // no re-subir lo que acabamos de bajar
          dispatch({ type:'STATE.HYDRATE', state: mergeWithDefaults(res.state) });
        } else if (res) {
          // Nube alcanzable pero vacía → subimos el estado actual como base.
          cloud.saveRemote(state);
        }
        cloudReady.current = true;
      });
    } else {
      cloudReady.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 2) En cada cambio: guarda local al instante + empuja a la nube (debounce)
  React.useEffect(() => {
    // localStorage siempre (caché instantánea / offline)
    const tLocal = setTimeout(() => persist(state), 80);

    let tCloud = null;
    const cloud = window.PMCloud;
    if (cloud && cloud.isConfigured() && cloudReady.current) {
      if (skipNextSave.current) {
        skipNextSave.current = false;           // este cambio vino de la nube
      } else {
        tCloud = setTimeout(() => cloud.saveRemote(state), 1200); // debounce de red
      }
    }
    return () => { clearTimeout(tLocal); if (tCloud) clearTimeout(tCloud); };
  }, [state]);

  const value = React.useMemo(() => ({ state, dispatch }), [state]);
  React.useEffect(() => { window.__app = value; }, [value]);

  // ── 3) Reset de fábrica (local + nube) ─────────────────────────────────────
  React.useEffect(() => {
    window.resetAllData = () => {
      if (!confirm('Esto restaurará los datos de EJEMPLO (proyectos y cotizaciones de muestra). ¿Continuar?')) return;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      const fresh = initialState();
      dispatch({ type:'STATE.RESET' });
      const cloud = window.PMCloud;
      if (cloud && cloud.isConfigured()) cloud.saveRemote(fresh);
      window.showToast && window.showToast('Datos de ejemplo restaurados', 'info');
    };

    // Vaciar TODO para empezar de cero (sin datos de ejemplo).
    window.emptyAllData = () => {
      if (!confirm('Esto VACIARÁ todos los datos (proyectos, cotizaciones, clientes, incidencias). La plataforma quedará en blanco para que cargues solo tu información. Esta acción no se puede deshacer. ¿Continuar?')) return;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      const blank = emptyState();
      dispatch({ type:'STATE.EMPTY' });
      const cloud = window.PMCloud;
      if (cloud && cloud.isConfigured()) cloud.saveRemote(blank);
      window.showToast && window.showToast('Plataforma vaciada — lista para tus datos', 'success');
    };

    // Refrescar manualmente desde la nube (lo usa el botón "Sincronizar").
    window.pullFromCloud = () => {
      const cloud = window.PMCloud;
      if (!cloud || !cloud.isConfigured()) return;
      cloud.loadRemote().then((res) => {
        if (res && res.state) {
          skipNextSave.current = true;
          dispatch({ type:'STATE.HYDRATE', state: mergeWithDefaults(res.state) });
          window.showToast && window.showToast('Datos actualizados desde la nube', 'info');
        }
      });
    };
  }, []);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

function useApp() {
  const ctx = React.useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

window.AppProvider = AppProvider;
window.useApp = useApp;
window.initialState = initialState;
window.mergeWithDefaults = mergeWithDefaults;

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORES COMPARTIDOS — única fuente de verdad para datos derivados.
// Cualquier vista que necesite "clientes" o "alertas" usa estos, para que TODA
// la plataforma muestre exactamente lo mismo (evita incoherencias).
// ─────────────────────────────────────────────────────────────────────────────

// Clientes derivados de proyectos + RFQ (cada empresa que cotizas aparece sola).
window.selectClients = function (state) {
  const byName = {};
  (state.clients || []).forEach(c => { byName[c.short || c.name] = { ...c }; });
  const parseM = (v) => {
    if (typeof v === 'number') return v;
    const m = String(v || '').match(/([\d.]+)\s*M/i); return m ? parseFloat(m[1]) : 0;
  };
  const touch = (name, vertical) => {
    if (!name) return null;
    if (!byName[name]) byName[name] = { name, short:name, vertical:vertical||'—', projects:0, monthly:0, nps:0, margin:0, exec:'LM', lastContact:'reciente', derived:true };
    return byName[name];
  };
  (state.projects || []).forEach(p => {
    const c = touch(p.client, p.vertical); if (!c) return;
    c.projects = (c.projects || 0) + 1;
    c.monthly = (c.monthly || 0) + parseM(p.monthly || p.value);
    if (p.margin != null) c.margin = p.margin;
  });
  const R = state.rfqs || {};
  ['pendientes','proceso','enviadas','ganadas','perdidas'].forEach(L => {
    (R[L] || []).forEach(r => touch(r.client, r.vertical));
  });
  const hidden = state.hiddenClients || [];
  return Object.values(byName).filter(c => !hidden.includes(c.short) && !hidden.includes(c.name));
};

// Alertas calculadas en vivo desde reglas activas + proyectos/RFQ reales.
window.selectAlerts = function (state) {
  const out = [];
  const ruleOn = (id) => { const r = (state.rules || []).find(x => x.id === id); return r ? r.on : true; };
  const projects = state.projects || [];
  if (ruleOn('r1')) projects.filter(p => p.margin != null && p.margin < 13).forEach(p => {
    out.push({ id:`auto_margin_${p.id}`, auto:true, sev: p.margin < 11 ? 'crit' : 'warn',
      title:`Margen ${p.margin}% por debajo de meta (13%)`, project:p.name, client:p.client, time:'en vivo', projectId:p.id });
  });
  if (ruleOn('r2')) projects.filter(p => p.otif != null && p.otif < 90).forEach(p => {
    out.push({ id:`auto_otif_${p.id}`, auto:true, sev: p.otif < 85 ? 'crit' : 'warn',
      title:`OTIF ${p.otif}% por debajo de meta (90%)`, project:p.name, client:p.client, time:'en vivo', projectId:p.id });
  });
  if (ruleOn('r5')) (state.rfqs && state.rfqs.enviadas || []).forEach(r => {
    out.push({ id:`auto_sent_${r.id}`, auto:true, sev:'info',
      title:`Propuesta enviada a ${r.client} esperando respuesta`, project:`${r.client} ${r.vertical||''}`.trim(), client:r.client, time:r.sentDate||'reciente' });
  });
  const resolved = state.resolvedAlertIds || [];
  const manual = (state.alerts || []).filter(a => !a.auto);
  return [...out, ...manual].filter(a => !resolved.includes(a.id));
};

// Notificaciones (campana) derivadas de las alertas reales, menos las descartadas.
// Así la campana, el badge del menú y la vista de Alertas siempre coinciden.
window.selectNotifications = function (state) {
  const dismissed = state.dismissedNotifIds || [];
  const fromAlerts = (window.selectAlerts(state) || []).map(a => ({
    id: 'notif_' + a.id, sev: a.sev, text: a.title, time: a.time || 'reciente',
    link: { view: 'alertas' },
  }));
  const manual = state.notifications || [];
  return [...manual, ...fromAlerts].filter(n => !dismissed.includes(n.id));
};
