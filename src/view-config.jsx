// View — Configuración (totalmente CRUD, vive en el store)
const CFG_TABS = [
  { id:'general',     label:'General',          icon:'Settings' },
  { id:'users',       label:'Usuarios y roles', icon:'Users' },
  { id:'catalogs',    label:'Catálogos',        icon:'FolderOpen' },
];

const PERMS = ['Ver','Crear','Editar','Eliminar proy.','Ver finanzas','Configurar','Exportar','Admin usuarios'];

// ─── General ─────────────────────────────────────────────────────────────────
function CfgGeneral({ theme, setTheme }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Organización" subtitle="Datos básicos de la empresa" />
        <div className="px-5 pb-5 grid grid-cols-3 gap-5">
          <div className="col-span-2 space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-1.5">Nombre de la organización</p>
              <input defaultValue="ESGARI México" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink outline-none focus:ring-2 focus:ring-esgari-500/15 focus:border-esgari-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-1.5">Zona horaria</p>
                <select defaultValue="America/Mexico_City" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink outline-none">
                  <option>America/Mexico_City</option><option>America/Monterrey</option><option>America/Cancun</option>
                </select>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-1.5">Moneda</p>
                <select defaultValue="MXN" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] text-ink outline-none">
                  <option>MXN — Peso mexicano</option><option>USD — Dólar</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-1.5">Logo</p>
            <div className="flex flex-col items-center gap-2 p-4 border border-dashed border-line rounded-lg bg-gray-50">
              <span className="w-14 h-14 rounded-lg bg-esgari-700 flex items-center justify-center text-white text-[20px] font-bold">E</span>
              <Btn variant="outline" size="sm" icon="Plus" onClick={async () => {
                const files = await window.openFilePicker({ multiple:false, accept:'image/*' });
                if (files.length) window.showToast(`Logo "${files[0].name}" cargado`, 'success');
              }}>Cambiar logo</Btn>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Periodo fiscal" />
          <div className="px-5 pb-5 space-y-3 text-[12.5px]">
            <div className="flex items-center justify-between"><span className="text-ink-muted">Año fiscal actual</span><span className="font-medium text-ink num">2026 (ene–dic)</span></div>
            <div className="flex items-center justify-between"><span className="text-ink-muted">Periodo de corte</span><span className="font-medium text-ink">Quincenal</span></div>
            <div className="flex items-center justify-between"><span className="text-ink-muted">Cierre mensual</span><span className="font-medium text-ink num">Día 5 del mes siguiente</span></div>
            <div className="flex items-center justify-between"><span className="text-ink-muted">Cierre fiscal anual</span><span className="font-medium text-ink num">31 Dic</span></div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Apariencia" subtitle="Tema y acento" />
          <div className="px-5 pb-5 space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-2">Modo</p>
              <div className="inline-flex p-1 bg-gray-100 rounded-lg border border-line">
                <button onClick={() => setTheme && setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md ${theme !== 'dark' ? 'bg-white shadow-sm text-ink' : 'text-ink-muted'}`}><Icon name="Sun" size={13} /> Claro</button>
                <button onClick={() => setTheme && setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md ${theme === 'dark' ? 'bg-white shadow-sm text-ink' : 'text-ink-muted'}`}><Icon name="Moon" size={13} /> Oscuro</button>
              </div>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-faint font-medium mb-2">Color de acento</p>
              <div className="flex items-center gap-2">
                {['#0B3D91','#1E40AF','#2563EB','#059669','#9333EA','#DC2626'].map((c, i) => (
                  <button key={c} className={`w-7 h-7 rounded-full border-2 ${i===0?'border-ink':'border-white shadow-card'}`} style={{ background:c }} />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Datos guardados" subtitle="Exporta un respaldo, restaura los ejemplos o empieza de cero" />
        <div className="px-5 pb-5 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Btn variant="outline" size="sm" icon="Download" onClick={() => window.downloadJSON('pm-esgari-backup.json', JSON.parse(localStorage.getItem('pm-esgari:v3') || '{}'))}>Exportar backup</Btn>
            <Btn variant="outline" size="sm" icon="History" onClick={() => window.resetAllData && window.resetAllData()}>Restaurar datos de ejemplo</Btn>
            <Btn variant="outline" size="sm" icon="Trash2" onClick={() => window.emptyAllData && window.emptyAllData()} className="!text-red-700 !border-red-200 hover:!bg-red-50">Vaciar todo (empezar de cero)</Btn>
          </div>
          <p className="text-[11.5px] text-ink-faint leading-snug">
            <span className="font-medium text-ink-muted">Restaurar datos de ejemplo</span> vuelve a los proyectos y cotizaciones de muestra. <span className="font-medium text-ink-muted">Vaciar todo</span> deja la plataforma en blanco para que cargues solo tu información real. Ambas acciones se sincronizan con Google Sheets.
          </p>
        </div>
      </Card>
    </div>
  );
}

// ─── Users + Roles ───────────────────────────────────────────────────────────
function CfgUsers() {
  const { state, dispatch } = useApp();

  const handleInvite = () => window.openModal({
    eyebrow:'Nuevo usuario',
    title:'Agregar usuario de acceso',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [username, setUsername] = React.useState('');
      const [password, setPassword] = React.useState('');
      const [access, setAccess] = React.useState('editor');
      React.useEffect(() => { window.__newUsr = () => ({ name, username, password, access }); });
      const ACCESS = [
        { id:'admin',  label:'Administrador — todo + gestiona usuarios' },
        { id:'editor', label:'Editor — captura y edita' },
        { id:'lector', label:'Lector — solo consulta' },
      ];
      const inp = "w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15";
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre completo</p>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ej. Jazmin Pérez" className={inp} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Usuario</p>
              <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="jazmin" className={inp} /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Contraseña</p>
              <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className={inp} /></div>
          </div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nivel de acceso</p>
            <select value={access} onChange={e=>setAccess(e.target.value)} className={inp}>
              {ACCESS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select></div>
        </div>
      );
    },
    confirmLabel:'Agregar usuario',
    onConfirm: () => {
      const d = window.__newUsr && window.__newUsr();
      if (!d || !d.name.trim() || !d.username.trim() || !d.password.trim()) { window.showToast('Captura nombre, usuario y contraseña', 'warning'); return false; }
      const who = d.name.trim().split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase();
      dispatch({ type:'USERS.ADD', user: { who, name:d.name, username:d.username.trim().toLowerCase(), password:d.password, access:d.access, email:`${d.username.trim().toLowerCase()}@esgari.mx`, role: d.access==='admin'?'Administrador':d.access==='editor'?'Editor':'Lector', dept:'—', status:'Activo', last:'nuevo' } });
      window.showToast(`Usuario ${d.username} creado`, 'success');
    },
  });

  const handleEdit = (u) => window.openModal({
    eyebrow:'Editar usuario',
    title: u.name,
    body: ({close}) => {
      const [role, setRole] = React.useState(u.role);
      const [dept, setDept] = React.useState(u.dept);
      const [status, setStatus] = React.useState(u.status);
      React.useEffect(() => { window.__editUsr = () => ({ role, dept, status }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Rol</p>
            <select value={role} onChange={e=>setRole(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              {state.roles.map(r => <option key={r.id}>{r.name}</option>)}
            </select></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Departamento</p>
            <input value={dept} onChange={e=>setDept(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Estado</p>
            <select value={status} onChange={e=>setStatus(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              <option>Activo</option><option>Inactivo</option><option>Pausado</option>
            </select></div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editUsr && window.__editUsr();
      if (!d) return;
      dispatch({ type:'USERS.UPDATE', email: u.email, patch: d });
      window.showToast(`${u.name} actualizado`, 'success');
    },
  });

  const handleRemove = (u) => window.confirmAction({
    title:'Eliminar usuario', message:`Se quitará a ${u.name} (${u.email}) de la plataforma.`,
    confirmLabel:'Eliminar', danger:true,
    onConfirm: () => { dispatch({ type:'USERS.REMOVE', email: u.email }); window.showToast('Usuario eliminado', 'info'); }
  });

  const handleNewRole = () => window.openModal({
    eyebrow:'Nuevo rol',
    title:'Crear rol personalizado',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      React.useEffect(() => { window.__newRol = () => ({ name }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre del rol</p>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ej. Auditor" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <p className="text-[11px] text-ink-faint">El rol se creará con todos los permisos desactivados. Podrás activarlos en la matriz.</p>
        </div>
      );
    },
    confirmLabel:'Crear rol',
    onConfirm: () => {
      const d = window.__newRol && window.__newRol();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      dispatch({ type:'ROLE.ADD', role: { id: window.uid('rol'), name: d.name.trim(), perms: PERMS.map(() => false) } });
      window.showToast(`Rol "${d.name}" creado`, 'success');
    },
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Usuarios" subtitle={`${state.users.length} usuarios activos en la organización`}
          action={
            <div className="flex items-center gap-2">
              <Btn variant="outline" size="sm" icon="Download" onClick={() => window.downloadCSV('Usuarios.csv', state.users, ['name','email','role','dept','status','last'])}>Exportar</Btn>
              <Btn variant="primary" size="sm" icon="UserPlus" onClick={handleInvite}>Invitar usuario</Btn>
            </div>
          } />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-gray-50/60">
              <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Usuario</th>
                <th className="px-3 py-2.5 font-medium">Email</th>
                <th className="px-3 py-2.5 font-medium">Rol</th>
                <th className="px-3 py-2.5 font-medium">Departamento</th>
                <th className="px-3 py-2.5 font-medium">Estado</th>
                <th className="px-3 py-2.5 font-medium">Último acceso</th>
                <th className="px-5 py-2.5 font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {state.users.map(u => (
                <tr key={u.email} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={u.who} size={28} />
                      <span className="font-medium text-ink">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-ink-muted mono text-[11.5px]">{u.email}</td>
                  <td className="px-3 py-3"><StatusChip tone="info" dot={false}>{u.role}</StatusChip></td>
                  <td className="px-3 py-3 text-ink-muted">{u.dept}</td>
                  <td className="px-3 py-3"><StatusChip tone={u.status==='Activo'?'good':u.status==='Pausado'?'warn':'muted'}>{u.status}</StatusChip></td>
                  <td className="px-3 py-3 text-ink-muted num">{u.last}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconBtn title="Editar" onClick={() => handleEdit(u)}><Icon name="Pencil" size={13} /></IconBtn>
                      <IconBtn title="Eliminar" onClick={() => handleRemove(u)}><Icon name="X" size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Roles y permisos" subtitle={`${state.roles.length} roles × ${PERMS.length} permisos`} action={<Btn variant="outline" size="sm" icon="Plus" onClick={handleNewRole}>Nuevo rol</Btn>} />
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead className="bg-gray-50/60">
              <tr className="text-left text-[10.5px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-2.5 font-medium sticky left-0 bg-gray-50/60">Rol</th>
                {PERMS.map(p => <th key={p} className="px-3 py-2.5 font-medium text-center whitespace-nowrap">{p}</th>)}
                <th className="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {state.roles.map(r => (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-5 py-3 font-semibold text-ink sticky left-0 bg-white whitespace-nowrap">{r.name}</td>
                  {r.perms.map((on, i) => (
                    <td key={i} className="px-3 py-3 text-center">
                      <button onClick={() => dispatch({ type:'ROLE.TOGGLE_PERM', id: r.id, idx: i })}
                        className={`inline-flex w-5 h-5 rounded-full items-center justify-center transition-colors ${on ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-ink-faint hover:bg-gray-200'}`}>
                        {on ? <Icon name="Check" size={12} /> : <Icon name="X" size={10} />}
                      </button>
                    </td>
                  ))}
                  <td className="px-5 py-3 text-right">
                    {!['Director','PM','Líder Ops','Finanzas','Comercial','Operaciones'].includes(r.name) && (
                      <IconBtn title="Eliminar rol" onClick={() => window.confirmAction({ title:'Eliminar rol', message:`Se eliminará "${r.name}".`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'ROLE.REMOVE', id: r.id }); window.showToast('Rol eliminado', 'info'); } })}><Icon name="X" size={13} /></IconBtn>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── KPIs y metas ────────────────────────────────────────────────────────────
function CfgKpis() {
  const { state, dispatch } = useApp();

  const handleAddKpi = () => window.openModal({
    eyebrow:'KPI personalizado',
    title:'Agregar KPI',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [unit, setUnit] = React.useState('%');
      const [goal, setGoal] = React.useState('≥ 95%');
      const [value, setValue] = React.useState('—');
      const [icon, setIcon] = React.useState('Activity');
      React.useEffect(() => { window.__newKpi = () => ({ name, unit, goal, value, icon }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre del KPI</p>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ej. Eficiencia combustible" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Unidad</p>
              <input value={unit} onChange={e=>setUnit(e.target.value)} placeholder="%, d, $" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Meta</p>
              <input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="≥ 95%" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Valor inicial</p>
              <input value={value} onChange={e=>setValue(e.target.value)} placeholder="—" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          </div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Ícono</p>
            <select value={icon} onChange={e=>setIcon(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
              {['Activity','TrendingUp','TrendingDown','DollarSign','Clock','Truck','Zap','Flag','CheckCircle','Percent','AlertTriangle','Users','Package','MapPin'].map(x => <option key={x}>{x}</option>)}
            </select></div>
        </div>
      );
    },
    confirmLabel:'Crear KPI',
    onConfirm: () => {
      const d = window.__newKpi && window.__newKpi();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      dispatch({ type:'KPI.ADD', kpi: {
        id: window.uid('kpi'), name: d.name.trim(), value: d.value, unit: d.unit, goal: d.goal,
        goalDir:'min', status:'EN META', delta:'0', deltaSign:'flat', tone:'info', icon: d.icon,
        series: Array.from({length:30}, () => 50),
      }});
      window.showToast(`KPI "${d.name}" agregado`, 'success');
    },
  });

  const handleEditGoal = (k) => window.openModal({
    eyebrow:'KPI',
    title: k.name,
    body: ({close}) => {
      const [goal, setGoal] = React.useState(k.goal);
      React.useEffect(() => { window.__editKpi = () => ({ goal }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Meta</p>
            <input value={goal} onChange={e=>setGoal(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
        </div>
      );
    },
    confirmLabel:'Guardar',
    onConfirm: () => {
      const d = window.__editKpi && window.__editKpi();
      if (!d) return;
      dispatch({ type:'KPI.SET_GOAL', id: k.id, value: d.goal });
      window.showToast('Meta actualizada', 'success');
    },
  });

  const handleRemove = (k) => window.confirmAction({
    title:'Eliminar KPI', message:`Se eliminará "${k.name}" de la plataforma.`,
    confirmLabel:'Eliminar', danger:true,
    onConfirm: () => { dispatch({ type:'KPI.REMOVE', id: k.id }); window.showToast('KPI eliminado', 'info'); }
  });

  return (
    <Card>
      <CardHeader title="KPIs y metas" subtitle={`${state.kpis.length} indicadores · activa/desactiva los que monitorea la plataforma`} action={
        <div className="flex items-center gap-2">
          <Btn variant="outline" size="sm" icon="Download" onClick={() => window.downloadCSV('KPIs.csv', state.kpis, ['name','value','goal','status'])}>Exportar</Btn>
          <Btn variant="primary" size="sm" icon="Plus" onClick={handleAddKpi}>Agregar KPI</Btn>
        </div>
      } />
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50/60">
            <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-2.5 font-medium">KPI</th>
              <th className="px-3 py-2.5 font-medium">Valor actual</th>
              <th className="px-3 py-2.5 font-medium">Meta</th>
              <th className="px-3 py-2.5 font-medium">Estado</th>
              <th className="px-3 py-2.5 font-medium text-center">Activo</th>
              <th className="px-5 py-2.5 font-medium text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {state.kpis.map(k => {
              const enabled = state.kpiEnabled[k.id];
              return (
                <tr key={k.id} className="border-t border-line">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex w-7 h-7 rounded-md items-center justify-center bg-gray-100 text-ink-muted"><Icon name={k.icon} size={13} /></span>
                      <span className="font-medium text-ink">{k.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 num text-ink">{k.value}</td>
                  <td className="px-3 py-3 num text-ink">{k.goal}</td>
                  <td className="px-3 py-3"><StatusChip tone={k.tone}>{k.status}</StatusChip></td>
                  <td className="px-3 py-3 text-center">
                    <button onClick={() => dispatch({ type:'KPI.TOGGLE', id: k.id })} className={`relative inline-flex h-5 w-9 items-center rounded-full ${enabled ? 'bg-esgari-700' : 'bg-gray-300'} transition-colors`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconBtn title="Editar meta" onClick={() => handleEditGoal(k)}><Icon name="Pencil" size={13} /></IconBtn>
                      <IconBtn title="Eliminar" onClick={() => handleRemove(k)}><Icon name="X" size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ─── Reglas de alertas ───────────────────────────────────────────────────────
function CfgRules() {
  const { state, dispatch } = useApp();
  const sevColor = { crit:'#EF4444', warn:'#F59E0B', info:'#3B82F6' };

  const handleNewOrEdit = (rule) => window.openModal({
    eyebrow: rule ? 'Editar regla' : 'Nueva regla',
    title: rule ? rule.name : 'Crear regla de alerta',
    body: ({close}) => {
      const [name, setName] = React.useState(rule?.name || '');
      const [cond, setCond] = React.useState(rule?.cond || 'SI <métrica> <condición> ENTONCES <acción>');
      const [sev, setSev]   = React.useState(rule?.sev || 'warn');
      const [channels, setChannels] = React.useState(rule?.channels?.slice() || ['App']);
      const [who, setWho]   = React.useState(rule?.who?.slice() || ['LM']);
      React.useEffect(() => { window.__editRule = () => ({ name, cond, sev, channels, who }); });
      const allCh = ['App','Email','WhatsApp','SMS','Teams'];
      const allWho = ['RA','AM','LM','EC','EM','OL','OS'];
      const toggleArr = (arr, set, v) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Condición</p>
            <textarea value={cond} onChange={e=>setCond(e.target.value)} rows={2}
              className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15 mono" /></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Severidad</p>
            <div className="flex items-center gap-2">
              {['crit','warn','info'].map(s => (
                <button key={s} onClick={() => setSev(s)} className={`px-3 py-1.5 rounded-lg border text-[12px] font-medium ${sev===s ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted'}`}>{s==='crit'?'Crítica':s==='warn'?'Advertencia':'Informativa'}</button>
              ))}
            </div></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Canales</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {allCh.map(c => (
                <button key={c} onClick={() => toggleArr(channels, setChannels, c)}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border ${channels.includes(c) ? 'bg-esgari-700 border-esgari-700 text-white' : 'bg-white border-line text-ink-muted'}`}>{c}</button>
              ))}
            </div></div>
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Destinatarios</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {allWho.map(w => (
                <button key={w} onClick={() => toggleArr(who, setWho, w)}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border ${who.includes(w) ? 'bg-esgari-700 border-esgari-700 text-white' : 'bg-white border-line text-ink-muted'}`}>{w}</button>
              ))}
            </div></div>
        </div>
      );
    },
    confirmLabel: rule ? 'Guardar cambios' : 'Crear regla',
    onConfirm: () => {
      const d = window.__editRule && window.__editRule();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      if (rule) dispatch({ type:'RULE.UPDATE', id: rule.id, patch: d });
      else      dispatch({ type:'RULE.ADD', rule: { id: window.uid('r'), on:true, ...d } });
      window.showToast(rule ? 'Regla actualizada' : 'Regla creada', 'success');
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] text-ink-muted">{state.rules.length} reglas configuradas · {state.rules.filter(r => r.on).length} activas · evaluación cada 5 min</p>
        <Btn variant="primary" size="sm" icon="Plus" onClick={() => handleNewOrEdit(null)}>Nueva regla</Btn>
      </div>
      {state.rules.map(r => (
        <Card key={r.id} className="p-4">
          <div className="flex items-start gap-4">
            <span className="inline-flex w-9 h-9 rounded-lg items-center justify-center shrink-0" style={{ background: sevColor[r.sev] + '1A', color: sevColor[r.sev] }}>
              <Icon name="Bell" size={15} />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="mono text-[10px] uppercase font-bold tracking-wider text-ink-faint">{r.id.toUpperCase()}</span>
                <p className="text-[13.5px] font-semibold text-ink">{r.name}</p>
                <StatusChip tone={r.sev}>{r.sev === 'crit' ? 'Crítica' : r.sev === 'warn' ? 'Advertencia' : 'Informativa'}</StatusChip>
              </div>
              <p className="text-[12.5px] text-ink leading-snug">
                {(r.cond || r.text || '').split(/(SI|ENTONCES)/).map((p, i) => /^(SI|ENTONCES)$/.test(p)
                  ? <span key={i} className="mono text-[10px] font-bold tracking-wider text-esgari-700">{p}</span>
                  : <span key={i}>{p}</span>)}
              </p>
              <div className="mt-2 flex items-center gap-3 text-[11.5px] text-ink-muted flex-wrap">
                {r.channels && (
                  <span className="inline-flex items-center gap-1.5 flex-wrap">Canales:
                    {r.channels.map(c => <span key={c} className="px-1.5 py-0.5 rounded bg-gray-100 text-ink font-medium">{c}</span>)}
                  </span>
                )}
                {r.who && (
                  <>
                    <span className="text-ink-faint">·</span>
                    <span className="inline-flex items-center gap-1.5">Destinatarios:
                      <span className="inline-flex -space-x-1.5">{r.who.map(w => <Avatar key={w} initials={w} size={18} ring />)}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <button onClick={() => dispatch({ type:'RULE.TOGGLE', id: r.id })} className={`relative inline-flex h-5 w-9 items-center rounded-full ${r.on?'bg-esgari-700':'bg-gray-300'} transition-colors`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${r.on?'translate-x-4':'translate-x-0.5'}`} />
              </button>
              <div className="flex items-center gap-1">
                <Btn variant="outline" size="sm" onClick={() => handleNewOrEdit(r)}>Editar</Btn>
                <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar regla', message:`Se eliminará "${r.name}".`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'RULE.REMOVE', id: r.id }); window.showToast('Regla eliminada', 'info'); } })}><Icon name="X" size={13} /></IconBtn>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ─── Integraciones ───────────────────────────────────────────────────────────
function CfgIntegrations() {
  const { state, dispatch } = useApp();

  const handleNew = () => window.openModal({
    eyebrow:'Integración',
    title:'Conectar nuevo sistema',
    subtitle:'Configura una conexión a base de datos, hoja de cálculo o servicio externo',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [desc, setDesc] = React.useState('');
      const [kind, setKind] = React.useState('postgres');
      React.useEffect(() => { window.__newInt = () => ({ name, desc, kind }); });
      const kinds = [
        { id:'postgres',  label:'PostgreSQL',         icon:'Activity' },
        { id:'mysql',     label:'MySQL',              icon:'Activity' },
        { id:'mssql',     label:'SQL Server',         icon:'Activity' },
        { id:'excel',     label:'Hoja Excel / CSV',   icon:'FileText' },
        { id:'gsheet',    label:'Google Sheets',      icon:'FileText' },
        { id:'api',       label:'API REST',           icon:'Zap' },
        { id:'webhook',   label:'Webhook entrante',   icon:'Zap' },
        { id:'sap',       label:'SAP',                icon:'Activity' },
      ];
      return (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Tipo de conexión</p>
            <div className="grid grid-cols-4 gap-2">
              {kinds.map(k => (
                <button key={k.id} onClick={() => setKind(k.id)} className={`px-2 py-2 rounded-lg border text-[11px] font-medium ${kind===k.id ? 'border-esgari-700 bg-esgari-50 text-esgari-700' : 'border-line bg-white text-ink-muted'}`}>
                  <Icon name={k.icon} size={14} className="mx-auto mb-1" />
                  <div>{k.label}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ej. Base operativa Cancún" className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Descripción</p>
            <input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Para qué la usaremos..." className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" />
          </div>
          <p className="text-[11px] text-ink-faint">Después de crear, podrás capturar credenciales y probar la conexión.</p>
        </div>
      );
    },
    confirmLabel:'Crear conexión',
    onConfirm: () => {
      const d = window.__newInt && window.__newInt();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      const palette = [['#FEE2E2','#B91C1C'],['#DBEAFE','#1E40AF'],['#E0E7FF','#3730A3'],['#FCE7F3','#9D174D'],['#DCFCE7','#166534'],['#FEF3C7','#92400E'],['#F3E8FF','#6B21A8']];
      const [bg, fg] = palette[state.integrations.length % palette.length];
      const short = d.name.trim().split(/\s+/).map(s => s[0]).slice(0,2).join('').toUpperCase();
      dispatch({ type:'INT.ADD', integration: {
        id: window.uid('int'), name: d.name, desc: d.desc || `Conexión ${d.kind}`, short, bg, fg,
        on: true, sync: 'ahora', meta: `Tipo: ${d.kind}`,
      }});
      window.showToast(`Conexión "${d.name}" creada`, 'success');
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] text-ink-muted">{state.integrations.length} integraciones · {state.integrations.filter(i => i.on).length} activas</p>
        <Btn variant="primary" size="sm" icon="Plus" onClick={handleNew}>Nueva conexión</Btn>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {state.integrations.map(i => (
          <Card key={i.id} className="p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex w-11 h-11 rounded-lg items-center justify-center shrink-0 font-bold text-[14px] mono" style={{ background:i.bg, color:i.fg }}>{i.short}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[14px] font-semibold text-ink">{i.name}</p>
                  <StatusChip tone={i.on?'good':'muted'}>{i.on?'Conectado':'Desconectado'}</StatusChip>
                </div>
                <p className="text-[12px] text-ink-muted mt-1 leading-snug">{i.desc}</p>
                <div className="mt-2 flex items-center gap-2 text-[11.5px] text-ink-muted">
                  <Icon name="Clock" size={11} className="text-ink-faint" />
                  <span>Último sync: <span className="text-ink font-medium num">{i.sync}</span></span>
                </div>
                <p className="mt-1 text-[11.5px] text-ink-faint">{i.meta}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-line">
              <button onClick={() => dispatch({ type:'INT.TOGGLE', id: i.id })} className={`relative inline-flex h-5 w-9 items-center rounded-full ${i.on ? 'bg-esgari-700' : 'bg-gray-300'} transition-colors`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${i.on ? 'translate-x-4' : 'translate-x-0.5'}`} />
              </button>
              <Btn variant="outline" size="sm" icon="Settings" onClick={() => { dispatch({ type:'INT.UPDATE', id: i.id, patch: { sync:'ahora' } }); window.showToast(`Sincronización "${i.name}" iniciada`, 'success'); }}>Sincronizar</Btn>
              <Btn variant="ghost" size="sm" onClick={() => window.showToast(`Logs de ${i.name}`, 'info')}>Logs</Btn>
              <IconBtn title="Eliminar" onClick={() => window.confirmAction({ title:'Eliminar conexión', message:`Se eliminará "${i.name}".`, confirmLabel:'Eliminar', danger:true, onConfirm: () => { dispatch({ type:'INT.REMOVE', id: i.id }); window.showToast('Conexión eliminada', 'info'); } })}><Icon name="X" size={13} /></IconBtn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Catálogos ───────────────────────────────────────────────────────────────
const CATALOG_TABS = [
  { id:'vendedores', label:'Vendedores' },
  { id:'verticales', label:'Categorías' },
  { id:'tipos',      label:'Tipos de proyecto' },
  { id:'unidades',   label:'Tipos de unidad' },
];

function CfgCatalogs() {
  const { state, dispatch } = useApp();
  const [sub, setSub] = React.useState('vendedores');

  // Build rows based on sub
  let rows = (state.catalogs[sub] || []).map(v => ({ key: v, name: v, info: '' }));

  const handleAdd = () => window.openModal({
    eyebrow:'Catálogo',
    title:'Agregar entrada',
    body: ({close}) => {
      const [name, setName] = React.useState('');
      const [info, setInfo] = React.useState('');
      const [vertical, setVertical] = React.useState('Retail');
      React.useEffect(() => { window.__newCat = () => ({ name, info, vertical }); });
      return (
        <div className="space-y-3">
          <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Nombre</p>
            <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-esgari-500/15" /></div>
          {sub === 'clientes' && (
            <div><p className="text-[11px] uppercase tracking-wider font-medium text-ink-faint mb-1.5">Vertical</p>
              <select value={vertical} onChange={e=>setVertical(e.target.value)} className="w-full bg-white border border-line rounded-lg px-3 py-2 text-[13px] outline-none">
                {state.catalogs.verticales.map(v => <option key={v}>{v}</option>)}
              </select></div>
          )}
        </div>
      );
    },
    confirmLabel:'Agregar',
    onConfirm: () => {
      const d = window.__newCat && window.__newCat();
      if (!d || !d.name.trim()) { window.showToast('Falta el nombre', 'warning'); return false; }
      if (sub === 'clientes') {
        dispatch({ type:'CLIENTS.ADD', c: {
          name: d.name, short: d.name.split(/\s+/)[0], vertical: d.vertical,
          projects: 0, monthly: 0, nps: 8.0, margin: 0, exec:'EC', lastContact:'ahora',
        }});
      } else {
        dispatch({ type:'CATALOG.ADD', key: sub, value: d.name });
      }
      window.showToast('Entrada agregada', 'success');
    },
  });

  const handleRemove = (r) => window.confirmAction({
    title:'Eliminar entrada', message:`Se eliminará "${r.name}".`, confirmLabel:'Eliminar', danger:true,
    onConfirm: () => {
      if (sub === 'clientes') dispatch({ type:'CLIENTS.REMOVE', short: r.key });
      else                    dispatch({ type:'CATALOG.REMOVE', key: sub, value: r.key });
      window.showToast('Entrada eliminada', 'info');
    },
  });

  const handleExport = () => window.downloadCSV(`Catalogo_${sub}.csv`, rows, ['name','info']);

  return (
    <Card>
      <CardHeader
        title="Catálogos"
        subtitle="Listas maestras del sistema"
        action={
          <div className="flex items-center gap-2">
            <Btn variant="outline" size="sm" icon="Download" onClick={handleExport}>Exportar</Btn>
            <Btn variant="primary" size="sm" icon="Plus" onClick={handleAdd}>Agregar</Btn>
          </div>
        }
      />
      <div className="px-5 pb-2 flex items-center gap-1 flex-wrap">
        {CATALOG_TABS.map(t => (
          <ChipMulti key={t.id} active={sub===t.id} onClick={() => setSub(t.id)}>{t.label}</ChipMulti>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50/60">
            <tr className="text-left text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-2.5 font-medium">Nombre</th>
              <th className="px-3 py-2.5 font-medium">Detalle</th>
              <th className="px-5 py-2.5 font-medium text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan="3" className="px-5 py-10 text-center text-[12.5px] text-ink-muted">Sin entradas. Usa <span className="font-semibold text-ink">+ Agregar</span> para crear la primera.</td></tr>
            )}
            {rows.map(r => (
              <tr key={r.key} className="border-t border-line hover:bg-gray-50/60 transition-colors">
                <td className="px-5 py-3 font-medium text-ink">{r.name}</td>
                <td className="px-3 py-3 text-ink-muted">{r.info}</td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <IconBtn title="Eliminar" onClick={() => handleRemove(r)}><Icon name="X" size={14} /></IconBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ─── Container ───────────────────────────────────────────────────────────────
function ViewConfig({ theme, setTheme }) {
  const [tab, setTab] = React.useState('general');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Configuración</h1>
        <p className="text-[13px] text-ink-muted mt-1">Administra la plataforma, usuarios y reglas del sistema</p>
      </div>

      <div className="grid grid-cols-[220px_1fr] gap-5 items-start">
        <nav className="bg-white border border-line rounded-xl shadow-card p-2 sticky top-[5rem]">
          {CFG_TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${active ? 'bg-esgari-50 text-esgari-700' : 'text-ink-muted hover:bg-gray-50 hover:text-ink'}`}>
                <Icon name={t.icon} size={15} strokeWidth={active?2.2:1.8} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div>
          {tab === 'general'      && <CfgGeneral theme={theme} setTheme={setTheme} />}
          {tab === 'users'        && <CfgUsers />}
          {tab === 'kpis'         && <CfgKpis />}
          {tab === 'rules'        && <CfgRules />}
          {tab === 'integrations' && <CfgIntegrations />}
          {tab === 'catalogs'     && <CfgCatalogs />}
        </div>
      </div>
    </div>
  );
}

window.ViewConfig = ViewConfig;
