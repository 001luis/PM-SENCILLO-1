// View — Manual de uso + Arquitectura técnica (Streamlit / AWS)
// Una sola vista con dos pestañas: cómo usar la plataforma y cómo desplegarla.

const MANUAL_SECTIONS = [
  {
    id:'inicio',
    icon:'PlayCircle',
    title:'1. Primeros pasos',
    intro:'Recorrido de 5 minutos por la plataforma para nuevos PMs y ejecutivos.',
    steps:[
      { t:'Inicio de sesión',         d:'Entra con tu correo @esgari.mx. El rol (Director, PM, Líder Ops, Finanzas, Comercial, Operaciones) se asigna desde Configuración → Usuarios y permisos.' },
      { t:'Personaliza tu dashboard', d:'Pulsa Personalizar arriba a la derecha del Dashboard. Activa o desactiva las 7 secciones (KPIs, Margen, Pipeline, Top 3, Atención, Actividad, Hitos). Se guardan en tu navegador.' },
      { t:'Tu primera solicitud',     d:'Pulsa Nueva solicitud (botón azul en el header). El asistente de 4 pasos captura cliente, características, archivos y asignación.' },
      { t:'Sigue el flujo',           d:'Solicitudes RFQ → cotizar → Pipeline → Proyecto activo. Las alertas y KPIs se generan automáticamente en cada etapa.' },
    ],
  },
  {
    id:'solicitud',
    icon:'Inbox',
    title:'2. Captura de una nueva solicitud (RFQ)',
    intro:'4 pasos obligatorios. La solicitud queda en "Por cotizar" hasta que se inicie la cotización.',
    steps:[
      { t:'Paso 1 · Cliente',          d:'Selecciona un cliente existente o créalo (razón social, RFC, vertical, contacto). Si lo creas, queda disponible para todas las futuras solicitudes.' },
      { t:'Paso 2 · Características',  d:'Tipo (DEDICADO o SPOT), vertical, volumen, ruta origen→destino y ventana de operación (24/7, L-V, L-S, nocturno). Opcionalmente notas.' },
      { t:'Paso 3 · Archivos',         d:'Arrastra los archivos del cliente (RFQ, anexos técnicos, tarifas). Soporta PDF, XLSX, DOCX, imágenes hasta 25 MB cada uno.' },
      { t:'Paso 4 · Asignación',       d:'Elige el PM responsable, fecha objetivo de cotización, prioridad (alta < 24 h, media ≤ 48 h, baja ≤ 5 días) y probabilidad de cierre.' },
      { t:'Resultado',                 d:'Aparece automáticamente en Solicitudes RFQ > Por cotizar y en el Pipeline > columna Nueva solicitud.' },
    ],
  },
  {
    id:'cotizacion',
    icon:'Zap',
    title:'3. Cotizar y cerrar (ganadas / perdidas)',
    intro:'El flujo Por cotizar → En cotización → Ganada o Perdida. Cada transición se mide y se reporta.',
    steps:[
      { t:'Iniciar cotización',        d:'Desde Por cotizar pulsa Iniciar cotización. La solicitud pasa a la pestaña En cotización y al pipeline en columna "En cotización".' },
      { t:'Cerrar como Ganada',        d:'En En cotización pulsa el botón Ganada. Captura nombre del proyecto, valor, días para cerrar, margen y notas internas.' },
      { t:'Cerrar como Perdida',       d:'Pulsa Perdida y registra: motivo principal (8 categorías), competidor que ganó, brecha vs. competidor, detalle (mínimo 8 caracteres) y lección aprendida. El sistema sugiere la acción correctiva según el motivo.' },
      { t:'¿Dónde se ve?',             d:'Las ganadas/perdidas alimentan el funnel del mes, el bloque "¿Por qué perdemos?", el win rate, las matrices de aprendizaje y los reportes ejecutivos.' },
    ],
  },
  {
    id:'pipeline',
    icon:'Kanban',
    title:'4. Pipeline de proyectos',
    intro:'Vista kanban con 6 etapas. Arrastra tarjetas entre columnas para cambiar de etapa.',
    steps:[
      { t:'Etapas',                    d:'Nueva solicitud → En cotización → Propuesta enviada → Negociación → Aprobada → Ejecución / Cerrada.' },
      { t:'Filtros rápidos',           d:'Todos, Mis proyectos, DEDICADO, SPOT, En riesgo. Las tarjetas con riesgo muestran un triángulo rojo.' },
      { t:'Drag & drop',               d:'Mantén pulsada una tarjeta y arrástrala. La métrica de "días en etapa" se reinicia automáticamente al cambiar.' },
      { t:'Tarjeta',                   d:'Click abre el detalle completo del proyecto (documentos, incidencias, cotizaciones, equipo, bitácora).' },
    ],
  },
  {
    id:'dashboard',
    icon:'LayoutDashboard',
    title:'5. Dashboard ejecutivo',
    intro:'Vista principal. Se compone de 7 secciones que cada usuario puede activar o desactivar.',
    steps:[
      { t:'KPIs (4 tarjetas)',         d:'Margen consolidado, OTIF, proyectos en riesgo, facturación. Cada una con sparkline de tendencia.' },
      { t:'Margen real vs. cotizado',  d:'Gráfica de 6 meses con línea de referencia al 14%. Se enlaza con Reportes > Rentabilidad.' },
      { t:'Pipeline en números',       d:'Resumen del kanban: cuántos proyectos hay por etapa. Click → vista Pipeline.' },
      { t:'Top 3 por margen',          d:'Podio de los mejores proyectos del periodo seleccionado (hoy, 7d, 30d, trimestre).' },
      { t:'Proyectos que requieren atención', d:'Tabla con desviaciones de KPI. Click en una fila → detalle del proyecto.' },
      { t:'Actividad reciente',        d:'Bitácora de las últimas 24 horas (movimientos de pipeline, incidencias, aprobaciones).' },
      { t:'Próximos hitos',            d:'Kickoffs, cotizaciones, revisiones y cierres de esta semana y la siguiente.' },
      { t:'Personalizar',              d:'Botón "Personalizar" arriba a la derecha. Tu preferencia se guarda por navegador (no afecta a otros usuarios). Sincronización por usuario requiere la versión Streamlit/AWS con backend.' },
    ],
  },
  {
    id:'alertas',
    icon:'Bell',
    title:'6. Alertas y reglas',
    intro:'El motor genera alertas automáticas. Cada regla es configurable.',
    steps:[
      { t:'Reglas activas',            d:'8 reglas pre-cargadas: caída de margen, OTIF bajo, incidencia crítica, cobranza vencida, desviación COSS, cotización sin respuesta, renovación próxima, NPS bajo.' },
      { t:'Severidad',                 d:'Crítica (rojo), advertencia (ámbar), informativa (azul). Las críticas escalan a Director Ops si no se atienden en 4 h.' },
      { t:'Canales',                   d:'App, Email, WhatsApp Business. Se configuran por regla en Configuración → Reglas.' },
      { t:'Resolver / Postergar',      d:'En el Centro de alertas pulsa Resolver para cerrar la alerta o Postergar para silenciarla 24 h.' },
    ],
  },
  {
    id:'config',
    icon:'Settings',
    title:'7. Configuración (admin)',
    intro:'Solo accesible para roles Director y PM senior.',
    steps:[
      { t:'Usuarios y permisos',       d:'Alta y baja de usuarios; asignación de rol; toggle de permisos por rol (8 permisos por matriz).' },
      { t:'KPIs',                      d:'Activar/desactivar KPIs por proyecto y definir metas. Soporta KPIs personalizados.' },
      { t:'Reglas de alerta',          d:'Editar condiciones, severidad, canales y destinatarios.' },
      { t:'Integraciones',             d:'Estado de los 8 conectores (OTM, ESGARI Connect, Cotizador v3, n8n, WhatsApp, Gmail, Google Drive, PostgreSQL).' },
      { t:'Catálogos',                 d:'Verticales, tipos, unidades, rutas. Se usan en los selectores de Nueva solicitud.' },
      { t:'Restablecer datos',         d:'Configuración → Avanzado → Restablecer. Borra todos los cambios locales y vuelve a los seeds.' },
    ],
  },
];

function ManualSection({ s, open, onToggle }) {
  return (
    <Card className="overflow-hidden">
      <button onClick={onToggle} className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-gray-50/60 transition-colors">
        <span className="inline-flex w-9 h-9 rounded-lg bg-esgari-50 text-esgari-700 items-center justify-center shrink-0">
          <Icon name={s.icon} size={16} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-ink">{s.title}</p>
          <p className="text-[12px] text-ink-muted mt-0.5">{s.intro}</p>
        </div>
        <Icon name={open ? 'ChevronDown' : 'ChevronRight'} size={16} className="text-ink-faint shrink-0" />
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-line bg-gray-50/40">
          <ol className="mt-4 space-y-3">
            {s.steps.map((st, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="inline-flex w-6 h-6 rounded-md bg-white border border-line items-center justify-center shrink-0 num text-[11px] font-bold text-esgari-700 mt-0.5">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-ink leading-snug">{st.t}</p>
                  <p className="text-[12.5px] text-ink-muted leading-relaxed mt-0.5">{st.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}

// ─── Arquitectura técnica ────────────────────────────────────────────────────

const ARCH_LAYERS = [
  {
    id:'front',
    title:'Capa de presentación',
    icon:'LayoutDashboard',
    color:'#0B3D91',
    bg:'#EFF3FB',
    items:[
      { t:'Streamlit (MVP rápido)', d:'st.set_page_config(layout="wide"). Sidebar con st.radio para navegación. Páginas en /pages.' },
      { t:'React + Vite (producción)', d:'Componentes idénticos al prototipo (este HTML). Tailwind + Recharts.' },
      { t:'CloudFront + S3 (hosting)', d:'CDN global para los assets estáticos del front React.' },
    ],
  },
  {
    id:'api',
    title:'Capa de aplicación / API',
    icon:'Code',
    color:'#065F46',
    bg:'#D1FAE5',
    items:[
      { t:'FastAPI (Python)', d:'Endpoints REST: /rfqs, /pipeline, /alerts, /kpis, /reports. Auth con JWT.' },
      { t:'API Gateway + Lambda', d:'Despliegue serverless: cada endpoint = una Lambda. Auto-escala sin servidores.' },
      { t:'Cognito', d:'Identidad y SSO con dominio @esgari.mx. Grupos = roles (Director, PM, etc.).' },
    ],
  },
  {
    id:'data',
    title:'Capa de datos',
    icon:'Database',
    color:'#7C2D12',
    bg:'#FFEDD5',
    items:[
      { t:'RDS PostgreSQL', d:'Tablas: clients, projects, rfqs, pipeline_cards, alerts, kpis, users, roles, audit_log.' },
      { t:'S3 (documentos)', d:'Buckets por cliente: /clients/<id>/rfqs, /quotes, /contracts. Cifrado SSE-S3.' },
      { t:'DynamoDB (eventos)', d:'Bitácora append-only, eventos del pipeline y notificaciones.' },
    ],
  },
  {
    id:'integ',
    title:'Integraciones',
    icon:'Workflow',
    color:'#6B21A8',
    bg:'#F3E8FF',
    items:[
      { t:'OTM (Oracle Transportation)', d:'Sincronización de viajes, OTIF y costos. Conector via API REST.' },
      { t:'ESGARI Connect (WhatsApp)', d:'Bot para operadores y alertas críticas. SNS → WhatsApp Business API.' },
      { t:'Cotizador v3', d:'Motor de pricing. Lambda dedicada que consume tarifarios y devuelve estimaciones.' },
      { t:'n8n (orquestador)', d:'Workflows entre sistemas: nuevo RFQ → notificar PM → crear carpeta Drive.' },
      { t:'Gmail / Google Drive', d:'Reportes y respaldo documental. OAuth2 con cuenta de servicio.' },
    ],
  },
  {
    id:'obs',
    title:'Observabilidad y seguridad',
    icon:'AlertTriangle',
    color:'#991B1B',
    bg:'#FEE2E2',
    items:[
      { t:'CloudWatch', d:'Logs, métricas y alarmas. Dashboards por servicio (Lambda, RDS, API GW).' },
      { t:'IAM + KMS', d:'Roles mínimos privilegios. Cifrado en reposo (KMS) y en tránsito (TLS 1.2+).' },
      { t:'VPC privada', d:'RDS y servicios sensibles en subnets privadas. Acceso solo vía API Gateway.' },
      { t:'Backup automático', d:'RDS snapshot diario · S3 versionado · retención 30 días.' },
    ],
  },
];

const STREAMLIT_FILES = [
  { path:'app.py',                   d:'Punto de entrada · st.set_page_config + sidebar de navegación' },
  { path:'pages/01_Dashboard.py',    d:'Dashboard ejecutivo · KPIs, gráficas, top 3, atención' },
  { path:'pages/02_Pipeline.py',     d:'Tablero kanban con st.columns y st-aggrid' },
  { path:'pages/03_Solicitudes.py',  d:'RFQ · pestañas Por cotizar / En proceso / Ganadas / Perdidas' },
  { path:'pages/04_NuevaSolicitud.py', d:'Wizard de 4 pasos con st.form + st.session_state' },
  { path:'pages/05_Proyectos.py',    d:'Listado y detalle de proyectos activos' },
  { path:'pages/06_KPIs.py',         d:'Configuración y visualización de KPIs' },
  { path:'pages/07_Alertas.py',      d:'Centro de alertas con filtros' },
  { path:'pages/08_Reportes.py',     d:'Reportes programados y descarga PDF' },
  { path:'pages/09_Clientes.py',     d:'Gestión de cuentas' },
  { path:'pages/10_Config.py',       d:'Usuarios, roles, reglas, integraciones' },
  { path:'lib/db.py',                d:'Conexión PostgreSQL · psycopg + connection pool' },
  { path:'lib/auth.py',              d:'Cognito JWT validation' },
  { path:'lib/services/rfq.py',      d:'Lógica de negocio de cotizaciones (mark_won, mark_lost…)' },
  { path:'lib/services/pipeline.py', d:'Mover tarjetas, calcular totales por etapa' },
  { path:'lib/services/kpis.py',     d:'Cálculo de OTIF, margen, COSS, NPS' },
  { path:'.streamlit/secrets.toml',  d:'Credenciales (no commitear) — DB_URL, COGNITO_POOL, etc.' },
  { path:'requirements.txt',         d:'streamlit, pandas, plotly, psycopg2-binary, boto3, pyjwt' },
  { path:'Dockerfile',               d:'python:3.11-slim + streamlit run app.py --server.port=8501' },
];

const AWS_STEPS = [
  { n:1, t:'Cuenta y red',     d:'Crear cuenta AWS, configurar VPC con subnets pública (ALB) y privada (RDS, Lambda).' },
  { n:2, t:'Identidad',         d:'Cognito User Pool con dominio @esgari.mx; grupos = roles del sistema.' },
  { n:3, t:'Base de datos',     d:'RDS PostgreSQL 15 (db.t4g.medium para arrancar). Ejecutar schema.sql con las 12 tablas.' },
  { n:4, t:'Almacenamiento',    d:'S3 bucket pm-esgari-docs (versionado, cifrado SSE-S3, lifecycle 365 días → Glacier).' },
  { n:5, t:'Backend API',       d:'FastAPI empaquetado para Lambda con Mangum. API Gateway con autorizador Cognito.' },
  { n:6, t:'Frontend',          d:'Opción A (rápido): Streamlit en ECS Fargate detrás de ALB.\nOpción B (largo plazo): React en S3 + CloudFront.' },
  { n:7, t:'Dominio + TLS',     d:'Route 53 con pm.esgari.mx. ACM para certificado TLS. CloudFront con HTTPS forzado.' },
  { n:8, t:'CI/CD',             d:'GitHub Actions → ECR (Docker) → ECS deploy. Lambda zips suben con SAM/CDK.' },
  { n:9, t:'Observabilidad',    d:'CloudWatch dashboards + alarmas: latencia API > 1s, error rate > 1%, CPU RDS > 80%.' },
  { n:10, t:'Hardening',        d:'WAF en API Gateway, Secrets Manager para credenciales DB, KMS para cifrado de campos sensibles.' },
];

const SQL_SCHEMA = `-- Esquema base PostgreSQL (resumen)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name TEXT NOT NULL, short_name TEXT NOT NULL,
  rfc TEXT UNIQUE, vertical TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE rfqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  status TEXT NOT NULL CHECK (status IN
    ('pendiente','en_cotizacion','ganada','perdida','descartada')),
  type TEXT CHECK (type IN ('DEDICADO','SPOT')),
  vertical TEXT, volume TEXT, geo TEXT,
  received_at TIMESTAMPTZ DEFAULT now(),
  closed_at TIMESTAMPTZ,
  -- Loss tracking
  loss_reason TEXT, loss_detail TEXT, winner TEXT,
  competitor_gap TEXT, lesson_learned TEXT,
  -- Win tracking
  margin NUMERIC(5,2), final_value NUMERIC(14,2),
  days_to_close INT,
  pm_id UUID REFERENCES users(id),
  priority TEXT, target_date DATE
);

CREATE TABLE pipeline_cards (
  id UUID PRIMARY KEY, rfq_id UUID REFERENCES rfqs(id),
  stage TEXT NOT NULL, days_in_stage INT DEFAULT 0,
  at_risk BOOLEAN DEFAULT false
);

CREATE TABLE alerts (
  id UUID PRIMARY KEY, rule_id UUID, project_id UUID,
  severity TEXT, status TEXT, created_at TIMESTAMPTZ
);

CREATE TABLE users (
  id UUID PRIMARY KEY, email TEXT UNIQUE,
  name TEXT, role TEXT, cognito_sub TEXT UNIQUE
);
`;

function ArchLayer({ layer }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex w-10 h-10 rounded-lg items-center justify-center shrink-0"
              style={{ background: layer.bg, color: layer.color }}>
          <Icon name={layer.icon} size={18} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-ink">{layer.title}</p>
          <ul className="mt-2.5 space-y-2">
            {layer.items.map((it, i) => (
              <li key={i} className="text-[12.5px]">
                <span className="font-medium text-ink">{it.t}</span>
                <span className="text-ink-muted"> · {it.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

// Flow diagram (SVG) — pipeline data flow
function ArchFlowDiagram() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[13px] font-semibold text-ink">Flujo de datos · solicitud → cierre</p>
          <p className="text-[11.5px] text-ink-muted mt-0.5">Recorrido de una RFQ a través de las capas del sistema</p>
        </div>
        <span className="text-[11px] text-ink-faint">Cada paso queda en audit_log</span>
      </div>
      <svg viewBox="0 0 920 280" className="w-full h-auto">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#6B7280" />
          </marker>
        </defs>
        {/* Boxes */}
        {[
          { x:20,  y:40, w:140, h:60, t:'Cliente envía RFQ',    s:'Email / Drive',     bg:'#DBEAFE', fg:'#1E40AF' },
          { x:200, y:40, w:140, h:60, t:'Front (Streamlit)',     s:'Wizard 4 pasos',    bg:'#EFF3FB', fg:'#0B3D91' },
          { x:380, y:40, w:140, h:60, t:'API FastAPI',           s:'POST /rfqs',        bg:'#D1FAE5', fg:'#065F46' },
          { x:560, y:40, w:140, h:60, t:'PostgreSQL',            s:'INSERT rfq',        bg:'#FFEDD5', fg:'#7C2D12' },
          { x:740, y:40, w:160, h:60, t:'S3 bucket docs',        s:'Adjuntos RFQ',      bg:'#F3E8FF', fg:'#6B21A8' },
          { x:200, y:160, w:140, h:60, t:'Pipeline kanban',      s:'Tarjeta creada',    bg:'#EFF3FB', fg:'#0B3D91' },
          { x:380, y:160, w:140, h:60, t:'Motor de alertas',     s:'Reglas activas',    bg:'#FEE2E2', fg:'#991B1B' },
          { x:560, y:160, w:140, h:60, t:'Notificaciones',       s:'WhatsApp · Email',  bg:'#FEF3C7', fg:'#92400E' },
          { x:740, y:160, w:160, h:60, t:'Dashboard ejecutivo',  s:'KPIs · funnel',     bg:'#D1FAE5', fg:'#065F46' },
        ].map((b,i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill={b.bg} stroke={b.fg} strokeOpacity="0.25" />
            <text x={b.x + b.w/2} y={b.y + 25} textAnchor="middle" fontSize="12" fontWeight="600" fill={b.fg}>{b.t}</text>
            <text x={b.x + b.w/2} y={b.y + 43} textAnchor="middle" fontSize="10.5" fill={b.fg} opacity="0.75">{b.s}</text>
          </g>
        ))}
        {/* Arrows */}
        {[
          [160, 70, 200, 70],
          [340, 70, 380, 70],
          [520, 70, 560, 70],
          [700, 70, 740, 70],
          [270, 100, 270, 160],
          [340, 190, 380, 190],
          [520, 190, 560, 190],
          [700, 190, 740, 190],
        ].map((a,i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} stroke="#6B7280" strokeWidth="1.5" markerEnd="url(#arrow)" />
        ))}
      </svg>
    </Card>
  );
}

function ViewManual() {
  const [tab, setTab] = React.useState('manual');
  const [open, setOpen] = React.useState({ inicio: true });
  const toggle = (id) => setOpen(o => ({ ...o, [id]: !o[id] }));

  const tabs = [
    { id:'manual', label:'Manual de uso',      badge: MANUAL_SECTIONS.length },
    { id:'arch',   label:'Arquitectura técnica',badge: ARCH_LAYERS.length },
    { id:'deploy', label:'Despliegue (Streamlit / AWS)', badge: AWS_STEPS.length },
  ];

  const handleExport = () => window.showLoadingThenToast('Generando PDF del manual...', 'Manual descargado · PM-ESGARI_Manual.pdf');

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink">Manual de uso y arquitectura</h1>
          <p className="text-[13px] text-ink-muted mt-1">
            Cómo se llena, cómo funciona y cómo se despliega en producción (Streamlit MVP o AWS completo).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="md" icon="Download" onClick={handleExport}>Descargar PDF</Btn>
        </div>
      </div>

      <Tabs items={tabs} active={tab} onChange={setTab} />

      {tab === 'manual' && (
        <div className="space-y-3">
          <Card className="p-5 bg-esgari-50/40 border-esgari-100">
            <div className="flex items-start gap-3">
              <span className="inline-flex w-10 h-10 rounded-lg bg-white text-esgari-700 border border-esgari-100 items-center justify-center shrink-0">
                <Icon name="BookOpen" size={18} />
              </span>
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-ink">Guía rápida</p>
                <p className="text-[12.5px] text-ink-muted mt-1 leading-relaxed">
                  Esta plataforma centraliza la operación comercial y de proyectos de ESGARI:
                  desde la captura de una RFQ hasta el cierre (ganado o perdido) y el seguimiento
                  del proyecto activo. Cada sección expande con un click; todos los pasos están
                  alineados al rol y los permisos del usuario.
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[
                    { k:'Roles soportados', v:'6' },
                    { k:'Pasos para captura', v:'4' },
                    { k:'Motivos de pérdida', v:'8' },
                    { k:'Secciones del dashboard', v:'7' },
                  ].map((c,i) => (
                    <div key={i} className="bg-white rounded-lg border border-line px-3 py-2">
                      <p className="text-[10.5px] uppercase tracking-wider text-ink-faint">{c.k}</p>
                      <p className="text-[16px] font-semibold text-ink num mt-0.5">{c.v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {MANUAL_SECTIONS.map(s => (
            <ManualSection key={s.id} s={s} open={!!open[s.id]} onToggle={() => toggle(s.id)} />
          ))}
        </div>
      )}

      {tab === 'arch' && (
        <div className="space-y-4">
          <ArchFlowDiagram />
          <div className="grid grid-cols-2 gap-3">
            {ARCH_LAYERS.map(l => <ArchLayer key={l.id} layer={l} />)}
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">Esquema PostgreSQL (resumen)</p>
                <p className="text-[11.5px] text-ink-muted mt-0.5">Tablas mínimas para el MVP — incluye campos de registro de pérdida</p>
              </div>
              <Btn variant="outline" size="sm" icon="Download" onClick={() => window.showToast('schema.sql descargado', 'success')}>schema.sql</Btn>
            </div>
            <pre className="mono text-[11.5px] leading-relaxed text-ink bg-gray-50 border border-line rounded-lg p-4 overflow-x-auto scrollbar-thin whitespace-pre">
{SQL_SCHEMA}
            </pre>
          </Card>
        </div>
      )}

      {tab === 'deploy' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex w-9 h-9 rounded-lg bg-red-50 text-red-700 items-center justify-center"><Icon name="PlayCircle" size={16} /></span>
                <div>
                  <p className="text-[13.5px] font-semibold text-ink">Opción A · Streamlit (MVP)</p>
                  <p className="text-[11.5px] text-ink-muted">2–4 semanas · 1 desarrollador</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-[12.5px] text-ink-muted">
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Misma UX que el prototipo</li>
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Backend en Python (FastAPI / SQLAlchemy)</li>
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Despliegue en ECS Fargate o EC2 simple</li>
                <li className="flex items-start gap-2"><span className="text-amber-600 mt-0.5">!</span> Concurrencia limitada (~30 usuarios)</li>
              </ul>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex w-9 h-9 rounded-lg bg-orange-50 text-orange-700 items-center justify-center"><Icon name="Cloud" size={16} /></span>
                <div>
                  <p className="text-[13.5px] font-semibold text-ink">Opción B · AWS completo</p>
                  <p className="text-[11.5px] text-ink-muted">6–10 semanas · 2 desarrolladores</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-[12.5px] text-ink-muted">
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> React + FastAPI serverless</li>
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Cognito SSO con @esgari.mx</li>
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Auto-escala (cientos de usuarios)</li>
                <li className="flex items-start gap-2"><span className="text-emerald-600 mt-0.5">✓</span> Observabilidad CloudWatch + alarmas</li>
              </ul>
            </Card>
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">Estructura del proyecto Streamlit</p>
                <p className="text-[11.5px] text-ink-muted mt-0.5">Carpetas y archivos clave para arrancar — copia/pega esta estructura</p>
              </div>
              <Btn variant="outline" size="sm" icon="Download" onClick={() => window.showToast('Estructura zip descargada', 'success')}>Descargar scaffold</Btn>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {STREAMLIT_FILES.map((f, i) => (
                <div key={i} className="flex items-start gap-2 text-[12px] border-b border-line py-1.5">
                  <Icon name="FileText" size={12} className="text-ink-faint shrink-0 mt-0.5" />
                  <span className="mono text-ink font-medium shrink-0">{f.path}</span>
                  <span className="text-ink-muted flex-1 truncate" title={f.d}>{f.d}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] font-semibold text-ink mb-3">Plan de despliegue AWS · 10 pasos</p>
            <ol className="space-y-3">
              {AWS_STEPS.map(st => (
                <li key={st.n} className="flex items-start gap-3 pb-3 border-b border-line last:border-0 last:pb-0">
                  <span className="inline-flex w-7 h-7 rounded-md bg-esgari-50 text-esgari-700 items-center justify-center shrink-0 num text-[12px] font-bold">{st.n}</span>
                  <div className="flex-1">
                    <p className="text-[13px] font-semibold text-ink">{st.t}</p>
                    <p className="text-[12.5px] text-ink-muted mt-0.5 leading-relaxed whitespace-pre-line">{st.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-5">
            <p className="text-[13px] font-semibold text-ink mb-2">Comandos para arrancar local (Streamlit)</p>
            <pre className="mono text-[11.5px] leading-relaxed text-emerald-700 bg-gray-900 rounded-lg p-4 overflow-x-auto scrollbar-thin whitespace-pre">
{`# 1. Clonar el repo
git clone git@github.com:esgari/pm-esgari.git
cd pm-esgari

# 2. Entorno virtual
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 3. Variables (usar .streamlit/secrets.toml en local)
export DB_URL="postgresql://user:pass@host:5432/pm_esgari"
export COGNITO_POOL_ID="us-east-1_XXXXXX"

# 4. Levantar
streamlit run app.py

# 5. Build Docker (para ECS Fargate)
docker build -t pm-esgari .
docker run -p 8501:8501 --env-file .env pm-esgari`}
            </pre>
          </Card>
        </div>
      )}
    </div>
  );
}

window.ViewManual = ViewManual;
