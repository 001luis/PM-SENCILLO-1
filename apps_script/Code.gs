/**
 * PM·ESGARI — Backend de persistencia sobre Google Sheets
 * ───────────────────────────────────────────────────────────────────────────
 * Guarda TODO el estado de la app (un solo JSON) en una hoja, partido en
 * "chunks" para esquivar el límite de 50,000 caracteres por celda.
 *
 * Endpoints (Web App):
 *   GET  ?key=CLAVE                      -> { ok, state:"<json>", updatedAt }
 *   POST text/plain {key,state,updatedAt} -> { ok, updatedAt }
 *
 * Cómo publicar:
 *   1) Crea una Google Sheet nueva (vacía). Copia su ID de la URL.
 *   2) Menú Extensiones → Apps Script. Pega TODO este archivo.
 *   3) Cambia SHARED_KEY por una clave tuya (la misma que pondrás en la app).
 *   4) Implementar → Nueva implementación → Tipo: Aplicación web.
 *        Ejecutar como: Yo   ·   Acceso: Cualquiera
 *   5) Copia la URL .../exec y pégala en la app (pill "Conexión a la nube").
 * ───────────────────────────────────────────────────────────────────────────
 */

var SHARED_KEY  = 'esgari-2026';   // ⬅ CÁMBIALA (debe coincidir con la app)
var SHEET_NAME  = 'PM_STATE';
var CHUNK_SIZE  = 40000;           // < 50,000 (límite por celda)

function _sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A1').setValue(0);   // updatedAt
    sh.getRange('B1').setValue(0);   // chunk count
  }
  return sh;
}

function _json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function _checkKey(key) {
  return String(key || '') === String(SHARED_KEY);
}

function doGet(e) {
  try {
    var key = e && e.parameter && e.parameter.key;
    // Si abres la URL en el navegador SIN clave, responde un "ping" amistoso
    // para confirmar que el Web App está vivo y publicado correctamente.
    if (typeof key === 'undefined') {
      return _json({ ok: true, ping: 'PM-ESGARI backend activo', hint: 'Agrega ?key=TU_CLAVE para leer el estado.' });
    }
    if (!_checkKey(key)) {
      return _json({ ok: false, error: 'bad_key' });
    }
    var sh = _sheet();
    var updatedAt = Number(sh.getRange('A1').getValue()) || 0;
    var count     = Number(sh.getRange('B1').getValue()) || 0;
    if (count <= 0) return _json({ ok: true, state: '', updatedAt: updatedAt });

    var values = sh.getRange(2, 1, count, 1).getValues(); // A2:A(count+1)
    var state = '';
    for (var i = 0; i < values.length; i++) state += values[i][0];
    return _json({ ok: true, state: state, updatedAt: updatedAt });
  } catch (err) {
    return _json({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return _json({ ok: false, error: 'busy' });
  }
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!_checkKey(body.key)) return _json({ ok: false, error: 'bad_key' });

    var state = String(body.state || '');
    var updatedAt = Number(body.updatedAt) || Date.now();

    var sh = _sheet();

    // Limpia chunks anteriores.
    var oldCount = Number(sh.getRange('B1').getValue()) || 0;
    if (oldCount > 0) sh.getRange(2, 1, oldCount, 1).clearContent();

    // Parte el JSON en chunks y escríbelos en A2:A(N+1).
    var chunks = [];
    for (var i = 0; i < state.length; i += CHUNK_SIZE) {
      chunks.push([state.substring(i, i + CHUNK_SIZE)]);
    }
    if (chunks.length > 0) sh.getRange(2, 1, chunks.length, 1).setValues(chunks);

    sh.getRange('A1').setValue(updatedAt);
    sh.getRange('B1').setValue(chunks.length);

    // ── Genera pestañas legibles (vista tipo Excel) ──────────────────────────
    // Además del PM_STATE técnico, escribe tablas planas que puedes leer/filtrar.
    try { _writeReadableTabs(state); } catch (e2) { /* no romper el guardado por esto */ }

    return _json({ ok: true, updatedAt: updatedAt, chunks: chunks.length });
  } catch (err) {
    return _json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Pestañas legibles: convierten el estado JSON en tablas planas y fáciles de leer.
// Se regeneran completas en cada guardado (la fuente de verdad es PM_STATE).
// ─────────────────────────────────────────────────────────────────────────────
function _writeReadableTabs(stateStr) {
  var s;
  try { s = JSON.parse(stateStr); } catch (e) { return; }
  if (!s) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // Proyectos
  _renderTab(ss, 'Proyectos',
    ['ID','Nombre','Cliente','Tipo','Unidad','Vertical','Inicio','Valor M/mes','OTIF %','Margen %','Días','PM','Estatus'],
    (s.projects || []).map(function (p) {
      return [p.id, p.nombre || p.name, p.cliente || p.client, p.type, p.unit || '—', p.vertical,
              p.start || p.fecha_inicio, p.monthly, p.otif, p.margin, p.days, p.pm, p.status || p.estatus];
    }));

  // RFQ (pendientes / proceso / ganadas / perdidas)
  var rfqRows = [];
  var R = s.rfqs || {};
  (R.pendientes || []).forEach(function (r) { rfqRows.push(_rfqRow('Por cotizar', r)); });
  (R.proceso    || []).forEach(function (r) { rfqRows.push(_rfqRow('En cotización', r)); });
  (R.enviadas   || []).forEach(function (r) { rfqRows.push(_rfqRow('Propuesta enviada', r)); });
  (R.ganadas    || []).forEach(function (r) { rfqRows.push(_rfqRow('Ganada', r)); });
  (R.perdidas   || []).forEach(function (r) { rfqRows.push(_rfqRow('Perdida', r)); });
  _renderTab(ss, 'RFQ',
    ['Estado','ID','Cliente','Vertical','Tipo','Unidad','Proveedor','Target venta','Dirigido a','Volumen','Ruta','Valor','Archivo','Notas'], rfqRows);

  // Incidencias (todas, con su proyecto)
  var incRows = [];
  var inc = s.incidents || {};
  Object.keys(inc).forEach(function (pid) {
    (inc[pid] || []).forEach(function (it) {
      incRows.push([pid, it.id, it.date, it.sev, it.title, it.route, it.unit, it.sla, it.status, it.pm]);
    });
  });
  _renderTab(ss, 'Incidencias',
    ['Proyecto','ID','Fecha','Severidad','Título','Ruta','Unidad','SLA','Estatus','PM'], incRows);

  // Control de cambios (todos los proyectos)
  var ccRows = [];
  var cc = s.changeLog || {};
  Object.keys(cc).forEach(function (pid) {
    (cc[pid] || []).forEach(function (c) {
      ccRows.push([pid, c.date, c.client, c.category, c.field, c.before, c.after, c.delta, c.impact, c.requestedBy, c.status, c.approver]);
    });
  });
  _renderTab(ss, 'Control_Cambios',
    ['Proyecto','Fecha','Cliente','Categoría','Campo','Antes','Después','Delta','Impacto','Solicitado por','Estatus','Aprobó'], ccRows);

  // Clientes
  _renderTab(ss, 'Clientes',
    ['ID','Nombre','Corto','Sector','Estatus','Contacto','Correo','Teléfono'],
    (s.clients || []).map(function (c) {
      return [c.id, c.name || c.nombre, c.short, c.sector || c.vertical, c.status || c.estatus,
              c.contacto || c.contact, c.correo || c.email, c.telefono || c.phone];
    }));

  _renderTab(ss, 'Historico_Rutas',
    ['ID','Origen','Destino','Unidad','Costo','Venta','Margen %','Proveedor','Cliente','Fecha','Origen dato'],
    (s.routes || []).map(function (r) {
      var mg = (r.sell > 0) ? (((r.sell - r.cost) / r.sell) * 100).toFixed(1) : '';
      return [r.id, r.origin, r.dest, r.unit, r.cost, r.sell, mg, r.provider, r.client, r.date, r.source];
    }));

  _renderTab(ss, 'Grupos_Operativos',
    ['ID','Nombre','Tipo unidad','Equipo','Ruta','Activo','Rendimiento','Bono/km','Carga social %','Carga fiscal %','Costo vehículo/mes','Costo operador/mes','GPS/mes'],
    (s.grupos || []).map(function (g) {
      var cv = (g.costos_vehiculo || []).reduce(function (a, i) { return a + (i.monto || 0); }, 0);
      var co = (g.costos_operador || []).reduce(function (a, i) { return a + (i.monto || 0); }, 0);
      return [g.id, g.nombre, g.tipo_unidad, g.tipo_equipo, g.tipo_ruta, g.activo !== false ? 'Sí' : 'No',
              g.rendimiento_kml, g.bono_operador_km, (g.carga_social_pct||0)*100, (g.carga_fiscal_pct||0)*100, cv, co, g.gps_mes||0];
    }));
}

function _rfqRow(estado, r) {
  return [estado, r.id, r.client, r.vertical, r.type, r.unit || '', r.provider || '', r.target || '', r.recipient || '', r.volume, r.geo || r.route, r.value, r.file, r.notes || r.reason || ''];
}

function _renderTab(ss, name, headers, rows) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  if (rows && rows.length > 0) {
    // Normaliza: rellena celdas vacías y evita undefined/null.
    var clean = rows.map(function (row) {
      var out = [];
      for (var i = 0; i < headers.length; i++) {
        var v = row[i];
        out.push(v === undefined || v === null ? '' : v);
      }
      return out;
    });
    sh.getRange(2, 1, clean.length, headers.length).setValues(clean);
  }
  sh.setFrozenRows(1);
}
