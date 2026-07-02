// ─────────────────────────────────────────────────────────────────────────────
// Vista "Mi día" — Centro de acción del Project Manager.
// Agrega lo que requiere atención HOY desde todas las fuentes (RFQ, proyectos,
// alertas), sin inventar datos: todo se deriva del estado real.
// ─────────────────────────────────────────────────────────────────────────────
function ViewMiDia({ onOpenProject }) {
  const { state } = useApp();

  const R = state.rfqs || {};
  const pendientes = R.pendientes || [];
  const proceso    = R.proceso || [];
  const enviadas   = R.enviadas || [];
  const projects   = state.projects || [];

  // Helper: extrae número de días de un texto tipo "hace 6 días" / "hace 1 día".
  const diasDesde = (txt) => {
    if (!txt) return 0;
    const m = String(txt).match(/(\d+)\s*d/i);
    return m ? parseInt(m[1]) : 0;
  };
  // Etiqueta de urgencia según días esperando.
  const urgencia = (dias, umbralAlto, umbralMedio) => {
    if (dias >= umbralAlto) return { tag:`${dias} días`, tone:'crit' };
    if (dias >= umbralMedio) return { tag:`${dias} días`, tone:'warn' };
    return { tag: dias > 0 ? `${dias} ${dias===1?'día':'días'}` : 'nuevo', tone:'info' };
  };

  // Proyectos en riesgo (mismo criterio que el resto de la plataforma).
  const enRiesgo = projects.filter(p =>
    (p.otif != null && p.otif < 90) || (p.margin != null && p.margin < 12)
  );
  // Proyectos sin movimiento reciente (días en operación altos sin actualización).
  const sinMovimiento = projects.filter(p => {
    const ev = (state.projectEvents[p.id] || []);
    return p.days != null && p.days >= 45 && ev.length === 0 && !enRiesgo.includes(p);
  });

  // Saludo según hora.
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  const hoy = new Date().toLocaleDateString('es-MX', { weekday:'long', day:'numeric', month:'long' });

  // Ordena items de más a menos urgente (por días desc).
  const ordenarPorUrgencia = (items) => items.slice().sort((a, b) => (b._dias || 0) - (a._dias || 0));

  // Bloques de acción (solo se muestran si tienen contenido), ya ordenados por urgencia.
  const bloques = [
    {
      key:'cotizar', icon:'Zap', color:'#F59E0B',
      title:'Cotizaciones por iniciar',
      desc:'Solicitudes recibidas esperando que arranques la cotización',
      items: ordenarPorUrgencia(pendientes.map(r => {
        const d = diasDesde(r.received);
        const u = urgencia(d, 5, 3);
        return { id:r.id, _dias:d, primary:r.client, secondary:`${r.type||''} · ${r.geo||r.unit||''}`.trim(), tag:u.tag, tone:u.tone, goto:'rfq' };
      })),
    },
    {
      key:'proceso', icon:'Clock', color:'#3B82F6',
      title:'En cotización',
      desc:'Análisis de pricing en curso',
      items: ordenarPorUrgencia(proceso.map(r => {
        const d = diasDesde(r.received);
        const u = urgencia(d, 5, 3);
        return { id:r.id, _dias:d, primary:r.client, secondary:`${r.type||''} · ${r.geo||''}`.trim(), tag:u.tag, tone:u.tone, goto:'rfq' };
      })),
    },
    {
      key:'enviadas', icon:'Send', color:'#6366F1',
      title:'Propuestas esperando respuesta',
      desc:'Cotizaciones enviadas al cliente · dar seguimiento',
      items: ordenarPorUrgencia(enviadas.map(r => {
        const d = diasDesde(r.sentDate) || diasDesde(r.received);
        const u = urgencia(d, 7, 4);
        const txt = d >= 7 ? `Sin respuesta hace ${d} días — dar seguimiento` : `Enviada ${r.sentDate || 'recientemente'}`;
        return { id:r.id, _dias:d, primary:r.client, secondary:txt, tag:u.tag, tone:u.tone, goto:'rfq' };
      })),
    },
    {
      key:'riesgo', icon:'AlertTriangle', color:'#EF4444',
      title:'Proyectos que requieren atención',
      desc:'Margen u OTIF por debajo de meta',
      items: enRiesgo.map(p => ({
        id:p.id, primary:p.name, secondary:`${p.client||''} · ${p.margin!=null?`margen ${p.margin}%`:''}${p.otif!=null?` · OTIF ${p.otif}%`:''}`.trim(),
        tag:'En riesgo', tone:'crit', goto:'project', projectId:p.id,
      })),
    },
    {
      key:'estancados', icon:'Clock', color:'#94A3B8',
      title:'Proyectos sin movimiento',
      desc:'Sin actividad registrada · conviene revisarlos',
      items: sinMovimiento.map(p => ({
        id:p.id, primary:p.name, secondary:`${p.client||''} · ${p.days} días en operación, sin eventos`,
        tag:'Revisar', tone:'warn', goto:'project', projectId:p.id,
      })),
    },
  ];

  const totalPendiente = bloques.reduce((a, b) => a + b.items.length, 0);

  const go = (it) => {
    if (it.goto === 'project' && onOpenProject) onOpenProject(it.projectId);
    else if (window.navigateTo) window.navigateTo(it.goto);
  };

  return (
    <div className="space-y-5">
      {/* Encabezado personalizado */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">{saludo}, Luis</h1>
        <p className="text-[13px] text-ink-muted mt-1 capitalize">{hoy}</p>
      </div>

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiDiaStat label="Por cotizar"   value={pendientes.length} color="#F59E0B" icon="Zap" />
        <MiDiaStat label="En cotización" value={proceso.length}    color="#3B82F6" icon="Clock" />
        <MiDiaStat label="Esperando respuesta" value={enviadas.length} color="#6366F1" icon="Send" />
        <MiDiaStat label="En riesgo"     value={enRiesgo.length}   color="#EF4444" icon="AlertTriangle" />
      </div>

      {/* Estado vacío global */}
      {totalPendiente === 0 && (
        <Card className="p-10 text-center">
          <span className="inline-flex w-12 h-12 rounded-full items-center justify-center bg-emerald-50 text-emerald-600 mb-3">
            <Icon name="CheckCircle" size={24} />
          </span>
          <h3 className="text-[15px] font-semibold text-ink">Todo bajo control</h3>
          <p className="text-[13px] text-ink-muted mt-1">No hay pendientes urgentes. Buen momento para revisar el pipeline o registrar nuevas solicitudes.</p>
        </Card>
      )}

      {/* Bloques de acción */}
      {bloques.filter(b => b.items.length > 0).map(b => (
        <Card key={b.key}>
          <div className="flex items-center gap-3 px-5 py-4 border-b border-line">
            <span className="inline-flex w-9 h-9 rounded-lg items-center justify-center shrink-0" style={{ background:b.color+'18', color:b.color }}>
              <Icon name={b.icon} size={17} />
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-semibold text-ink">{b.title} <span className="text-ink-faint font-normal">· {b.items.length}</span></h3>
              <p className="text-[12px] text-ink-muted">{b.desc}</p>
            </div>
          </div>
          <ul className="divide-y divide-line">
            {b.items.slice(0, 6).map(it => (
              <li key={it.id}>
                <button onClick={() => go(it)} className="w-full px-5 py-3 flex items-center gap-3 hover:bg-gray-50/70 transition-colors text-left">
                  <ClientAvatar name={it.primary} size={34} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-medium text-ink truncate">{it.primary}</p>
                    {it.secondary && <p className="text-[12px] text-ink-muted truncate">{it.secondary}</p>}
                  </div>
                  <StatusChip tone={it.tone || 'info'}>{it.tag}</StatusChip>
                  <Icon name="ChevronRight" size={16} className="text-ink-faint shrink-0" />
                </button>
              </li>
            ))}
            {b.items.length > 6 && (
              <li>
                <button onClick={() => window.navigateTo && window.navigateTo(b.items[0].goto)}
                  className="w-full px-5 py-2.5 text-[12px] font-medium text-esgari-700 hover:underline text-left">
                  Ver los {b.items.length - 6} restantes →
                </button>
              </li>
            )}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function MiDiaStat({ label, value, color, icon }) {
  return (
    <Card className="p-4 flex items-center gap-3">
      <span className="inline-flex w-10 h-10 rounded-lg items-center justify-center shrink-0" style={{ background:color+'18', color }}>
        <Icon name={icon} size={18} />
      </span>
      <div>
        <p className="text-[24px] font-bold text-ink num leading-none">{value}</p>
        <p className="text-[12px] text-ink-muted mt-1">{label}</p>
      </div>
    </Card>
  );
}

window.ViewMiDia = ViewMiDia;
