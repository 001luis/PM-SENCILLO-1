// Shared mock data for PM·ESGARI

const CLIENT_COLORS = {
  Pepsi:      ['#FEE2E2','#991B1B'],
  Walmart:    ['#DBEAFE','#1E40AF'],
  Chedraui:   ['#FEF3C7','#92400E'],
  Jabil:      ['#E0E7FF','#3730A3'],
  PMI:        ['#D1FAE5','#065F46'],
  Bimbo:      ['#FFE4E6','#9F1239'],
  FEMSA:      ['#FCE7F3','#9D174D'],
  Heineken:   ['#DCFCE7','#166534'],
  Liverpool:  ['#F3E8FF','#6B21A8'],
  Coppel:     ['#FFEDD5','#9A3412'],
  Soriana:    ['#FEE2E2','#7F1D1D'],
  Costco:     ['#DBEAFE','#1E3A8A'],
  'La Comer': ['#E0F2FE','#075985'],
};

function clientChip(name) {
  return CLIENT_COLORS[name] || ['#E5E7EB','#374151'];
}

const TYPE_STYLES = {
  DEDICADO:   { bg:'#DBEAFE', fg:'#1E40AF' },
  SPOT:       { bg:'#D1FAE5', fg:'#065F46' },
};

// Pipeline columns and cards
const PIPELINE = [
  {
    id:'nueva', name:'Nueva solicitud',
    cards: [
      { id:'p101', name:'Bimbo Centro Renovación', client:'Bimbo', type:'DEDICADO', value:'$2.4M MXN/mes', days:2, pm:'LM' },
      { id:'p102', name:'FEMSA Monterrey-Saltillo', client:'FEMSA', type:'SPOT', value:'$680K MXN/mes', days:1, pm:'EC' },
      { id:'p103', name:'Costco Pacífico', client:'Costco', type:'DEDICADO', value:'$1.6M MXN/mes', days:3, pm:'OL' },
    ],
  },
  {
    id:'cotizacion', name:'En cotización',
    cards: [
      { id:'p201', name:'Liverpool Toluca-Sureste', client:'Liverpool', type:'DEDICADO', value:'$1.9M MXN/mes', days:6, pm:'LM', risk:true },
      { id:'p202', name:'Heineken Multi-origen', client:'Heineken', type:'DEDICADO', value:'$3.2M MXN/mes', days:4, pm:'EC' },
      { id:'p203', name:'Soriana Norte', client:'Soriana', type:'SPOT', value:'$540K MXN/mes', days:2, pm:'OL' },
      { id:'p204', name:'La Comer Bajío', client:'La Comer', type:'DEDICADO', value:'$1.1M MXN/mes', days:5, pm:'LM' },
    ],
  },
  {
    id:'enviada', name:'Propuesta enviada',
    cards: [
      { id:'p301', name:'Coppel Occidente', client:'Coppel', type:'DEDICADO', value:'$2.1M MXN/mes', days:8, pm:'LM' },
      { id:'p302', name:'Walmart Querétaro', client:'Walmart', type:'DEDICADO', value:'$2.8M MXN/mes', days:12, pm:'EC', risk:true },
      { id:'p303', name:'Chedraui Sureste', client:'Chedraui', type:'SPOT', value:'$420K MXN/mes', days:5, pm:'OL' },
    ],
  },
  {
    id:'aprobado', name:'Aprobado',
    cards: [
      { id:'p401', name:'Bimbo Norte Expansión', client:'Bimbo', type:'DEDICADO', value:'$1.7M MXN/mes', days:3, pm:'LM' },
      { id:'p402', name:'PMI Lázaro Cárdenas', client:'PMI', type:'SPOT', value:'$890K MXN/mes', days:1, pm:'EC' },
    ],
  },
  {
    id:'ejecucion', name:'En ejecución',
    cards: [
      { id:'p501', name:'Pepsi Cancún Q2', client:'Pepsi', type:'DEDICADO', value:'$1.2M MXN/mes', days:45, pm:'LM', risk:true },
      { id:'p502', name:'Manzanillo Importación Mayo', client:'PMI', type:'SPOT', value:'$760K MXN/mes', days:18, pm:'LM', risk:true },
      { id:'p503', name:'WM Santa Bárbara', client:'Walmart', type:'DEDICADO', value:'$2.6M MXN/mes', days:92, pm:'EC', risk:true },
      { id:'p504', name:'Chedraui Bajío 2026', client:'Chedraui', type:'DEDICADO', value:'$1.4M MXN/mes', days:120, pm:'OL', risk:true },
      { id:'p505', name:'Jabil Guadalajara', client:'Jabil', type:'DEDICADO', value:'$980K MXN/mes', days:64, pm:'LM', risk:true },
      { id:'p506', name:'Heineken Norte', client:'Heineken', type:'DEDICADO', value:'$2.0M MXN/mes', days:31, pm:'EC' },
      { id:'p507', name:'FEMSA Occidente', client:'FEMSA', type:'DEDICADO', value:'$1.5M MXN/mes', days:54, pm:'OL' },
    ],
  },
  {
    id:'cierre', name:'Cierre',
    cards: [
      { id:'p601', name:'Liverpool CDMX 2025', client:'Liverpool', type:'DEDICADO', value:'$1.3M MXN/mes', days:8, pm:'LM' },
      { id:'p602', name:'Coppel Sureste Q4', client:'Coppel', type:'SPOT', value:'$510K MXN/mes', days:4, pm:'EC' },
    ],
  },
];

// Stage totals helper
function stageTotal(stage) {
  // crude parse of "$X.XM MXN/mes"
  return stage.cards.reduce((acc, c) => {
    const m = c.value.match(/\$([\d.]+)([MK])/);
    if (!m) return acc;
    const n = parseFloat(m[1]) * (m[2] === 'M' ? 1_000_000 : 1_000);
    return acc + n;
  }, 0);
}

// Margen real vs cotizado
const MARGIN_SERIES = [
  { month:'Nov', real:13.2, cot:14.1 },
  { month:'Dic', real:13.9, cot:14.0 },
  { month:'Ene', real:14.4, cot:14.6 },
  { month:'Feb', real:13.6, cot:14.8 },
  { month:'Mar', real:15.1, cot:15.0 },
  { month:'Abr', real:14.8, cot:15.4 },
];

const ATTENTION_PROJECTS = [
  { id:'p501', name:'Pepsi Cancún',         client:'Pepsi',    type:'DEDICADO',  kpi:'Margen',      delta:'-3.2 pp',     pm:'LM', sev:'crit' },
  { id:'p502', name:'Manzanillo Importación',client:'PMI',      type:'SPOT',      kpi:'OTIF',        delta:'87%',         pm:'LM', sev:'crit' },
  { id:'p503', name:'WM Santa Bárbara',     client:'Walmart',  type:'DEDICADO',  kpi:'COSS',        delta:'+6.8%',       pm:'EC', sev:'warn' },
  { id:'p505', name:'Jabil Guadalajara',    client:'Jabil',    type:'DEDICADO', kpi:'Cobranza',    delta:'52 días',     pm:'LM', sev:'crit' },
  { id:'p504', name:'Chedraui Bajío',       client:'Chedraui', type:'DEDICADO',  kpi:'Incidencias', delta:'4.1 /mil km', pm:'OL', sev:'warn' },
];

const ACTIVITY = [
  { who:'LM', name:'Luis',    text:"movió ", strong:"Pepsi Cancún", suffix:" a Ejecución", time:'hace 1 h' },
  { who:'EM', name:'Edna',    text:"registró incidencia en ", strong:"Manzanillo Importación", suffix:"", time:'hace 3 h' },
  { who:'OL', name:'Octavio', text:"actualizó cobranza de ", strong:"Jabil Guadalajara", suffix:"", time:'hace 5 h' },
  { who:'LM', name:'Luis',    text:"cerró cotización de ", strong:"Liverpool Toluca", suffix:" en $1.9M MXN", time:'ayer' },
  { who:'EC', name:'Erika',   text:"aprobó propuesta de ", strong:"Bimbo Norte", suffix:"", time:'ayer' },
];

const MILESTONES = [
  { date:'18 May', label:'Arranque Bimbo Norte',      tag:'Kick-off',  type:'start' },
  { date:'22 May', label:'Vence cotización Heineken', tag:'Cotización', type:'cot' },
  { date:'27 May', label:'Junta revisión Pepsi Q2',   tag:'Revisión',  type:'rev' },
  { date:'02 Jun', label:'Fin contrato WM Santa Bárbara', tag:'Cierre', type:'end' },
];

const PIPELINE_STAGES_SUMMARY = [
  { name:'Nuevas solicitudes', count:5,  color:'#9CA3AF' },
  { name:'En cotización',      count:7,  color:'#3B82F6' },
  { name:'Propuesta enviada',  count:4,  color:'#6366F1' },
  { name:'Aprobado',           count:3,  color:'#8B5CF6' },
  { name:'En ejecución',       count:18, color:'#0B3D91' },
  { name:'En cierre',          count:2,  color:'#10B981' },
];

const RFQS = [
  {"id": "jun01", "client": "Dylo Expos aereo", "vertical": "Solicitud de Tarifas", "received": "01 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "01 jun 2026", "notes": "sin avance por parte cliente", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun02", "client": "Requisdicion KTX", "vertical": "Solicitud de Tarifas", "received": "03 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "03 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun03", "client": "Colgate Ceva", "vertical": "Solicitud de Tarifas", "received": "04 jun 2026", "type": "SPOT", "vendedor": "Enrique", "estado": "Enviado", "seguimiento": true, "limite": "04 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun04", "client": "Tarifario QRO-SILAO", "vertical": "Solicitud de Tarifas", "received": "04 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "04 jun 2026", "notes": "se ha compartido a algunos clientes, sin avance", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun05", "client": "Flex rutas Tlaxcala", "vertical": "Solicitud de Tarifas", "received": "05 jun 2026", "type": "SPOT", "vendedor": "Enrique", "estado": "Enviado", "seguimiento": true, "limite": "05 jun 2026", "notes": "sin respuesta de comercial", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun06", "client": "Tarifas Mundial", "vertical": "Solicitud de Tarifas", "received": "05 jun 2026", "type": "SPOT", "vendedor": "Salvador Moreno", "estado": "Enviado", "seguimiento": true, "limite": "05 jun 2026", "notes": "Aplicadas y aceptadas", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun07", "client": "Geodis", "vertical": "Solicitud de Tarifas", "received": "08 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "Enviado", "seguimiento": true, "limite": "08 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun08", "client": "Hershey", "vertical": "Nueva propuesta con nuevas rutas", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Salvador Moreno", "estado": "Enviado", "seguimiento": true, "limite": "22 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun09", "client": "Sophia", "vertical": "Solicitud de mejora en tarifas de foraneos", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "Enviado", "seguimiento": true, "limite": "15 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun10", "client": "Proyecto Planas", "vertical": "Cotizar planas a diferentes rutas", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "11 jun 2026", "notes": "tarifas altas, doble del target de cliente en varias rutas", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun11", "client": "Licitacion Leoni", "vertical": "Se requiere cotizacion de dedicadas", "received": "10 jun 2026", "type": "DEDICADO", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "12 jun 2026", "notes": "Se requiere ajuste en marginales y se envia de nuevo con la propuesta", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun12", "client": "Didi", "vertical": "Transportacion de motocicletas", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "12 jun 2026", "notes": "Requiere ajuste al Target del cliente, tarifas mas altas. Se consguen en CDMX", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun13", "client": "MasterFan", "vertical": "Cotizacion lechera( No han entregado domicilios)", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "Enviado", "seguimiento": true, "limite": "11 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun14", "client": "Proyecto Nadro", "vertical": "Diferentes rutas y diferentes unidades", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "Enviado", "seguimiento": true, "limite": "17 jun 2026", "notes": "Tarifas aldoble del target, Enviado con ajuste", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun15", "client": "Nestle Aeropuerto", "vertical": "Solicitud de Tarifas", "received": "10 jun 2026", "type": "SPOT", "vendedor": "Enrique", "estado": "Enviado", "seguimiento": true, "limite": "10 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun16", "client": "EFFEM", "vertical": "Ajustar Tarifas a target de cliente", "received": "11 jun 2026", "type": "SPOT", "vendedor": "Salvador Moreno", "estado": "Enviado", "seguimiento": true, "limite": "20 jun 2026", "notes": "Se mando una nueva propuesta", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun17", "client": "Hyundai", "vertical": "Embarques Nacionales y Embarques Internacionales", "received": "12 jun 2026", "type": "SPOT", "vendedor": "Salvador Moreno", "estado": "Enviado", "seguimiento": true, "limite": "15 jun 2026", "notes": "En revision, Sin retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun18", "client": "Walmart Bajio", "vertical": "Proyecto nuevo", "received": "19 jun 2026", "type": "DEDICADO", "vendedor": "Edgar Bustos", "estado": "Enviado", "seguimiento": true, "limite": "23 jun 2026", "notes": "En espera de retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun19", "client": "Metal Frio, Celaya", "vertical": "Proyecto Nuevo", "received": "19 jun 2026", "type": "DEDICADO", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "26 jun 2026", "notes": "En espera de retroalimentacion", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun20", "client": "Tequila, Hillebrand", "vertical": "Arrastres nuevas tarifas", "received": "19 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "Enviado", "seguimiento": true, "limite": "24 jun 2026", "notes": "En espera de decidir si mandar nueva propuesta", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun21", "client": "PMI", "vertical": "Se repiete solicitud enviada en Mayo", "received": "19 jun 2026", "type": "SPOT", "vendedor": "Salvador Moreno", "estado": "Enviado", "seguimiento": true, "limite": "22 jun 2026", "notes": "Se envia la propuesta de nuevo", "value": "Por cotizar", "_etapa": "enviadas"},
  {"id": "jun22", "client": "Medical Care", "vertical": "Cotizaciones, Material Peligroso, Mexico, Nissan 3.5 Rabon", "received": "18 jun 2026", "type": "SPOT", "vendedor": "Oliver", "estado": "En proceso", "seguimiento": true, "limite": "Sin fecha", "notes": "", "value": "Por cotizar", "_etapa": "proceso"},
  {"id": "jun23", "client": "KAWAZAKI", "vertical": "Queretaro inicio, unidades con Rampa", "received": "30 jun 2026", "type": "SPOT", "vendedor": "Jazmin", "estado": "En proceso", "seguimiento": true, "limite": "Sin fecha", "notes": "", "value": "Por cotizar", "_etapa": "proceso"},
  {"id": "jun24", "client": "CARGOQUIN", "vertical": "Varias rutas", "received": "30 jun 2026", "type": "SPOT", "vendedor": "Victor", "estado": "Enviado", "seguimiento": true, "limite": "Sin fecha", "notes": "", "value": "Por cotizar", "_etapa": "enviadas"},
];

// Cotizaciones cerradas con éxito (mes en curso)
const RFQ_WON = [];

// Cotizaciones perdidas (con motivo y aprendizaje)
const RFQ_LOST = [];

// Cotizaciones descartadas (no se cotizaron por decisión interna)
const RFQ_DISCARDED = [];

// Motivos agregados de pérdida — orden = ranking (mayor → menor)
const LOSS_REASONS = [
  { id:'precio',   label:'Precio',            count:3, color:'#EF4444' },
  { id:'tiempo',   label:'Tiempo de respuesta', count:1, color:'#F59E0B' },
  { id:'capacidad',label:'Capacidad',          count:1, color:'#8B5CF6' },
  { id:'cobertura',label:'Cobertura geográfica',count:1, color:'#3B82F6' },
];

const ALERTS = [
  { sev:'crit', title:'Margen cayó 3 pp por debajo de cotización',          project:'Pepsi Cancún Q2',          client:'Pepsi',     time:'hace 2 h' },
  { sev:'crit', title:'Incidencia crítica sin atender > 4 h',               project:'Manzanillo Importación',   client:'PMI',       time:'hace 5 h' },
  { sev:'crit', title:'Cobranza supera 50 días',                            project:'Jabil Guadalajara',        client:'Jabil',     time:'hace 1 día' },
  { sev:'warn', title:'OTIF bajo 90% por 2 días seguidos',                  project:'WM Santa Bárbara',         client:'Walmart',   time:'hace 1 día' },
  { sev:'warn', title:'COSS supera presupuesto +6%',                        project:'Chedraui Bajío 2026',      client:'Chedraui',  time:'hace 2 días' },
  { sev:'warn', title:'Cotización pendiente de respuesta > 5 días',          project:'Liverpool Toluca',         client:'Liverpool', time:'hace 3 días' },
  { sev:'info', title:'Renovación en 30 días, sin propuesta vigente',       project:'Heineken Norte',           client:'Heineken',  time:'hace 4 días' },
  { sev:'info', title:'NPS último trimestre bajó a 7.2',                    project:'Bimbo Centro',             client:'Bimbo',     time:'hace 1 semana' },
];

const ALERT_RULES = [
  { id:'r1', text:'SI margen real < 13% ENTONCES alerta al PM (crítica si < 11%)',          on:true },
  { id:'r2', text:'SI OTIF < 90% ENTONCES alerta de advertencia (crítica si < 85%)',         on:true },
  { id:'r5', text:'SI hay propuesta enviada esperando respuesta ENTONCES recordatorio comercial', on:true },
];

// Detail of Pepsi Cancún Q2 (default project opened from cards)
const PROJECT_DETAIL = {
  id:'p501',
  name:'Pepsi Cancún Q2',
  client:'Pepsi',
  type:'DEDICADO',
  status:'En ejecución',
  risk:true,
  vertical:'Bebidas / Mass Consumption',
  start:'01 Mar 2026',
  monthly:'$1.2M MXN/mes',
  pm:'Luis Navarro',
  miniKPIs: [
    { label:'OTIF actual',          value:'92%',    delta:'-2.0 pp', tone:'warn' },
    { label:'Margen real vs cot.',   value:'-3.2 pp', delta:'crítico', tone:'crit' },
    { label:'Días en fase',          value:'45 d',   delta:'+12 d',  tone:'warn' },
    { label:'Próximo hito',          value:'3 d',    delta:'Junta revisión', tone:'info' },
  ],
  summary:'Operación dedicada de distribución de bebida embotellada Pepsi para la región sureste, con base en Cancún y radio de operación hacia Playa del Carmen, Tulum, Mérida y Chetumal. Contrato a 12 meses con renovación tácita anual, 12 unidades T3-S2 asignadas, ventana de servicio 24/7 con doble operador en rutas de más de 600 km.',
  contract: [
    { k:'Duración',          v:'12 meses (Mar 26 — Feb 27)' },
    { k:'Unidades asignadas', v:'12 × T3-S2' },
    { k:'Rutas principales', v:'Cancún ↔ Mérida · Cancún ↔ Tulum · Cancún ↔ Chetumal' },
    { k:'Modalidad de pago', v:'Quincenal, 30 días neto' },
  ],
  team: [
    { who:'LM', name:'Luis Navarro',     role:'Project Manager' },
    { who:'EM', name:'Edna Mata',        role:'Coordinadora Ops' },
    { who:'OL', name:'Octavio Lugo',     role:'Finanzas / Cobranza' },
    { who:'EC', name:'Erika Castro',     role:'Comercial responsable' },
  ],
  hitos: [
    { date:'24 Feb', label:'Firma de contrato', done:true },
    { date:'01 Mar', label:'Kick-off operativo', done:true },
    { date:'31 Mar', label:'Primer corte KPIs',  done:true },
    { date:'19 May', label:'Junta de revisión',  done:false, next:true },
    { date:'01 Dic', label:'Negociación renovación', done:false },
    { date:'28 Feb', label:'Cierre / renovación',     done:false },
  ],
};

window.MOCK = {
  CLIENT_COLORS, clientChip, TYPE_STYLES,
  PIPELINE, stageTotal,
  MARGIN_SERIES, ATTENTION_PROJECTS, ACTIVITY, MILESTONES, PIPELINE_STAGES_SUMMARY,
  RFQS, RFQ_WON, RFQ_LOST, RFQ_DISCARDED, LOSS_REASONS,
  ALERTS, ALERT_RULES, PROJECT_DETAIL,
};

// ─── Full project dataset (18 projects) ──────────────────────────────────────
window.MOCK.ALL_PROJECTS = [
  { id:'p501', name:'Pepsi Cancún Q2',         client:'Pepsi',     type:'DEDICADO',  vertical:'Bebidas',   start:'15 mar 2026', monthly:1.2,  otif:92, margin:11.6, days:63,  pm:'LM', status:'En ejecución' },
  { id:'p503', name:'WM Santa Bárbara',        client:'Walmart',   type:'DEDICADO',  vertical:'Retail',    start:'02 ene 2026', monthly:2.8,  otif:96, margin:14.2, days:135, pm:'LM', status:'En ejecución' },
  { id:'p502', name:'Manzanillo Importación',  client:'PMI',       type:'SPOT',      vertical:'Portuario', start:'01 may 2026', monthly:0.85, otif:87, margin:9.8,  days:16,  pm:'LM', status:'En ejecución' },
  { id:'p505', name:'Jabil Guadalajara',       client:'Jabil',     type:'DEDICADO', vertical:'Industrial',start:'10 feb 2026', monthly:1.5,  otif:94, margin:12.1, days:96,  pm:'LM', status:'En ejecución' },
  { id:'p504', name:'Chedraui Bajío',          client:'Chedraui',  type:'DEDICADO',  vertical:'Retail',    start:'20 nov 2025', monthly:3.1,  otif:91, margin:13.4, days:178, pm:'EC', status:'En ejecución' },
  { id:'p701', name:'Bimbo Centro',            client:'Bimbo',     type:'DEDICADO',  vertical:'Retail',    start:'05 ene 2026', monthly:2.2,  otif:97, margin:15.8, days:132, pm:'LM', status:'En ejecución' },
  { id:'p702', name:'FEMSA Monterrey',         client:'FEMSA',     type:'SPOT',      vertical:'Bebidas',   start:'12 abr 2026', monthly:0.92, otif:95, margin:13.7, days:35,  pm:'LM', status:'En ejecución' },
  { id:'p506', name:'Heineken Norte',          client:'Heineken',  type:'DEDICADO', vertical:'Bebidas',   start:'18 feb 2026', monthly:1.8,  otif:93, margin:11.9, days:88,  pm:'OL', status:'En ejecución' },
  { id:'p703', name:'Liverpool Toluca',        client:'Liverpool', type:'DEDICADO',  vertical:'Retail',    start:'01 mar 2026', monthly:1.6,  otif:94, margin:14.5, days:77,  pm:'LM', status:'En ejecución' },
  { id:'p704', name:'Coppel Bajío',            client:'Coppel',    type:'DEDICADO',  vertical:'Retail',    start:'10 dic 2025', monthly:1.9,  otif:96, margin:13.2, days:158, pm:'EC', status:'En ejecución' },
  { id:'p705', name:'Soriana Pacífico',        client:'Soriana',   type:'DEDICADO',  vertical:'Retail',    start:'22 ene 2026', monthly:2.4,  otif:95, margin:14.8, days:115, pm:'LM', status:'En ejecución' },
  { id:'p706', name:'Costco Guadalajara',      client:'Costco',    type:'DEDICADO',  vertical:'Retail',    start:'08 feb 2026', monthly:1.4,  otif:97, margin:15.1, days:98,  pm:'LM', status:'En arranque' },
  { id:'p707', name:'La Comer Sureste',        client:'La Comer',  type:'DEDICADO',  vertical:'Retail',    start:'15 abr 2026', monthly:1.1,  otif:90, margin:12.6, days:32,  pm:'LM', status:'En arranque' },
  { id:'p708', name:'Cemex Norte',             client:'Cemex',     type:'DEDICADO', vertical:'Industrial',start:'05 mar 2026', monthly:2.7,  otif:92, margin:13.8, days:73,  pm:'OL', status:'En ejecución' },
  { id:'p709', name:'Grupo Modelo CDMX',       client:'Modelo',    type:'DEDICADO',  vertical:'Bebidas',   start:'01 feb 2026', monthly:2.1,  otif:94, margin:14.3, days:105, pm:'LM', status:'En ejecución' },
  { id:'p710', name:'Nestlé Querétaro',        client:'Nestlé',    type:'DEDICADO',  vertical:'Alimentos', start:'18 ene 2026', monthly:1.7,  otif:95, margin:13.9, days:119, pm:'EC', status:'En ejecución' },
  { id:'p711', name:'PMI Veracruz',            client:'PMI',       type:'SPOT',      vertical:'Portuario', start:'28 mar 2026', monthly:0.78, otif:88, margin:10.5, days:50,  pm:'LM', status:'En ejecución' },
  { id:'p712', name:'Mabe Saltillo',           client:'Mabe',      type:'DEDICADO', vertical:'Industrial',start:'12 ene 2026', monthly:1.3,  otif:93, margin:13.1, days:125, pm:'OL', status:'En cierre' },
];

// ─── Clients index (14) ──────────────────────────────────────────────────────
window.MOCK.ALL_CLIENTS = [
  { name:'Walmart de México', short:'Walmart',   vertical:'Retail',     projects:1, monthly:2.8, nps:8.4, margin:14.2, exec:'OL', lastContact:'hace 2 días' },
  { name:'Grupo Bimbo',       short:'Bimbo',     vertical:'Retail',     projects:1, monthly:2.2, nps:8.7, margin:15.8, exec:'EC', lastContact:'hace 1 día' },
  { name:'Chedraui',          short:'Chedraui',  vertical:'Retail',     projects:1, monthly:3.1, nps:7.9, margin:13.4, exec:'EC', lastContact:'hace 4 días' },
  { name:'Cemex',             short:'Cemex',     vertical:'Industrial', projects:1, monthly:2.7, nps:8.2, margin:13.8, exec:'OL', lastContact:'hace 6 días' },
  { name:'Soriana',           short:'Soriana',   vertical:'Retail',     projects:1, monthly:2.4, nps:8.0, margin:14.8, exec:'EC', lastContact:'hace 3 días' },
  { name:'Coppel',            short:'Coppel',    vertical:'Retail',     projects:1, monthly:1.9, nps:7.6, margin:13.2, exec:'EC', lastContact:'hace 1 semana' },
  { name:'Grupo Modelo',      short:'Modelo',    vertical:'Bebidas',    projects:1, monthly:2.1, nps:8.5, margin:14.3, exec:'EC', lastContact:'hace 2 días' },
  { name:'Heineken México',   short:'Heineken',  vertical:'Bebidas',    projects:1, monthly:1.8, nps:7.8, margin:11.9, exec:'EC', lastContact:'hace 5 días' },
  { name:'Pepsi',             short:'Pepsi',     vertical:'Bebidas',    projects:1, monthly:1.2, nps:7.4, margin:11.6, exec:'EC', lastContact:'hace 1 día' },
  { name:'Nestlé',            short:'Nestlé',    vertical:'Alimentos',  projects:1, monthly:1.7, nps:8.3, margin:13.9, exec:'EC', lastContact:'hace 4 días' },
  { name:'Liverpool',         short:'Liverpool', vertical:'Retail',     projects:1, monthly:1.6, nps:8.0, margin:14.5, exec:'EC', lastContact:'hace 3 días' },
  { name:'Costco',            short:'Costco',    vertical:'Retail',     projects:1, monthly:1.4, nps:8.8, margin:15.1, exec:'OL', lastContact:'hace 2 días' },
  { name:'Jabil',             short:'Jabil',     vertical:'Industrial', projects:1, monthly:1.5, nps:8.1, margin:12.1, exec:'OL', lastContact:'hace 6 días' },
  { name:'PMI Manzanillo',    short:'PMI',       vertical:'Portuario',  projects:2, monthly:1.6, nps:7.2, margin:10.1, exec:'OL', lastContact:'hace 1 día' },
];

// ─── KPIs catalog ────────────────────────────────────────────────────────────
window.MOCK.ALL_KPIS = [
  { id:'otif',    name:'OTIF (On Time In Full)',           value:'94.3%', unit:'%',  goal:'≥ 95%',  goalDir:'min',  status:'BAJO META', delta:'+0.5 pp',  deltaSign:'up',   tone:'warn', icon:'CheckCircle',  series:[93.2,93.4,93.6,93.7,93.9,94.0,94.1,94.0,94.2,94.1,94.2,94.3,94.3,94.4,94.3,94.2,94.3,94.4,94.3,94.5,94.4,94.3,94.2,94.3,94.4,94.3,94.3,94.4,94.3,94.3] },
  { id:'margin',  name:'Margen real vs. cotizado',         value:'95.8%', unit:'%',  goal:'≥ 95%',  goalDir:'min',  status:'EN META',   delta:'+1.2 pp',  deltaSign:'up',   tone:'good', icon:'Percent',      series:[94.0,94.2,94.3,94.5,94.6,94.5,94.7,94.8,94.9,95.0,95.0,95.1,95.2,95.3,95.4,95.3,95.4,95.5,95.6,95.5,95.6,95.7,95.6,95.7,95.7,95.7,95.8,95.7,95.8,95.8] },
  { id:'coss',    name:'Costo por km real vs. presupuesto',value:'103.2%',unit:'%',  goal:'≤ 105%', goalDir:'max',  status:'EN META',   delta:'-0.8 pp',  deltaSign:'down', tone:'good', icon:'DollarSign',   series:[104.6,104.5,104.4,104.3,104.2,104.1,104.0,104.0,103.9,103.8,103.7,103.6,103.6,103.5,103.5,103.4,103.4,103.3,103.3,103.2,103.2,103.1,103.2,103.2,103.3,103.2,103.2,103.1,103.2,103.2] },
  { id:'sla',     name:'Cumplimiento SLA cliente',         value:'91.7%', unit:'%',  goal:'≥ 90%',  goalDir:'min',  status:'EN META',   delta:'0.0 pp',   deltaSign:'flat', tone:'good', icon:'Flag',         series:[91.5,91.6,91.7,91.7,91.6,91.7,91.7,91.8,91.7,91.6,91.7,91.7,91.8,91.7,91.7,91.6,91.7,91.7,91.8,91.7,91.7,91.7,91.6,91.7,91.7,91.7,91.7,91.7,91.7,91.7] },
  { id:'fleet',   name:'Ocupación de flota',               value:'83.4%', unit:'%',  goal:'≥ 85%',  goalDir:'min',  status:'BAJO META', delta:'-1.1 pp',  deltaSign:'down', tone:'warn', icon:'Truck',        series:[84.5,84.5,84.4,84.3,84.3,84.2,84.1,84.0,83.9,83.9,83.8,83.8,83.7,83.7,83.6,83.6,83.5,83.5,83.4,83.4,83.4,83.3,83.4,83.4,83.4,83.3,83.4,83.4,83.4,83.4] },
  { id:'cobranza',name:'Días de cobranza promedio',        value:'47 d',  unit:'d',  goal:'≤ 45 d', goalDir:'max',  status:'BAJO META', delta:'+2 d',     deltaSign:'up',   tone:'warn', icon:'Clock',        series:[45,45,45,46,46,46,46,46,46,47,47,47,47,47,47,47,46,47,47,47,47,47,47,47,47,47,47,47,47,47] },
  { id:'coss-dev',name:'Desviación COSS',                  value:'4.2%',  unit:'%',  goal:'≤ 5%',   goalDir:'max',  status:'EN META',   delta:'-0.6 pp',  deltaSign:'down', tone:'good', icon:'Activity',     series:[4.8,4.7,4.7,4.6,4.6,4.5,4.5,4.5,4.4,4.4,4.4,4.4,4.3,4.3,4.3,4.3,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2,4.2] },
  { id:'inc',     name:'Incidencias por mil km',           value:'3.1',   unit:'',   goal:'≤ 3.5',  goalDir:'max',  status:'EN META',   delta:'-0.3',     deltaSign:'down', tone:'good', icon:'AlertTriangle',series:[3.4,3.4,3.4,3.3,3.3,3.3,3.3,3.2,3.2,3.2,3.2,3.2,3.2,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1,3.1] },
  { id:'cot-time',name:'Tiempo respuesta cotización',      value:'2.8 d', unit:'d',  goal:'≤ 3 d',  goalDir:'max',  status:'EN META',   delta:'-0.4 d',   deltaSign:'down', tone:'good', icon:'Zap',          series:[3.2,3.2,3.1,3.1,3.1,3.0,3.0,3.0,3.0,2.9,2.9,2.9,2.9,2.9,2.9,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8] },
  { id:'nps',     name:'NPS cliente',                      value:'8.1',   unit:'',   goal:'≥ 8.0',  goalDir:'min',  status:'EN META',   delta:'+0.3',     deltaSign:'up',   tone:'good', icon:'Users',        series:[7.8,7.8,7.9,7.9,7.9,7.9,8.0,8.0,8.0,8.0,8.0,8.0,8.1,8.0,8.1,8.1,8.1,8.1,8.1,8.0,8.1,8.1,8.1,8.1,8.1,8.1,8.1,8.1,8.1,8.1] },
];

// ─── Users ───────────────────────────────────────────────────────────────────
window.MOCK.ALL_USERS = [
  { who:'LM', name:'Luis Navarro', username:'admin',  password:'esgari2026', access:'admin',  email:'luis@esgari.mx',    role:'Project Manager', dept:'Pricing & Operaciones', status:'Activo', last:'ahora' },
];
