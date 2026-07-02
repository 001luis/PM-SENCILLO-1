// Real-world helpers used across the app: file picker, CSV/JSON download,
// uid generator, human size formatter.

// ── Control de acceso por rol (inyectado por Streamlit en window.__USER_ROLE) ──
// admin/editor pueden editar; lector es solo lectura. Si no hay rol inyectado
// (uso local sin Streamlit), se asume control total.
window.__userRole = window.__USER_ROLE || 'admin';
window.__canEdit = function () { return window.__userRole === 'admin' || window.__userRole === 'editor'; };
(function () {
  if (window.__userRole === 'lector') {
    var style = document.createElement('style');
    // Oculta botones de crear/editar/eliminar y deshabilita inputs en modo lector.
    style.textContent = '[data-edit-only]{display:none !important;}';
    document.head.appendChild(style);
    document.documentElement.setAttribute('data-readonly', 'true');
  }
})();

(function () {
  // Hidden global file input we re-use for "Subir documento" buttons everywhere.
  let fileInput = null;
  function getFileInput() {
    if (fileInput) return fileInput;
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.style.position = 'fixed';
    fileInput.style.left = '-9999px';
    fileInput.style.top = '-9999px';
    document.body.appendChild(fileInput);
    return fileInput;
  }

  // Open the native file picker. Returns a Promise<File[]>.
  // opts: { multiple = true, accept = '' }
  window.openFilePicker = function (opts = {}) {
    return new Promise((resolve) => {
      const inp = getFileInput();
      inp.value = '';
      inp.multiple = !!opts.multiple;
      inp.accept = opts.accept || '';
      const handler = () => {
        inp.removeEventListener('change', handler);
        const files = Array.from(inp.files || []);
        resolve(files);
      };
      inp.addEventListener('change', handler);
      // Some browsers also need a focus listener to detect "cancel".
      const cancelHandler = () => {
        setTimeout(() => {
          if (!inp.files || inp.files.length === 0) {
            inp.removeEventListener('change', handler);
            resolve([]);
          }
          window.removeEventListener('focus', cancelHandler);
        }, 300);
      };
      window.addEventListener('focus', cancelHandler, { once: true });
      inp.click();
    });
  };

  // Human-readable file size
  window.humanFileSize = function (bytes) {
    if (!bytes && bytes !== 0) return '—';
    const u = ['B','KB','MB','GB'];
    let i = 0; let v = bytes;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + u[i];
  };

  // File-extension → type label (PDF / XLSX / DOCX / IMG / OTRO)
  window.fileTypeFromName = function (name) {
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (['pdf'].includes(ext))                            return 'PDF';
    if (['xls','xlsx','csv'].includes(ext))               return 'XLSX';
    if (['doc','docx','odt'].includes(ext))               return 'DOCX';
    if (['png','jpg','jpeg','gif','webp','svg'].includes(ext)) return 'IMG';
    if (['ppt','pptx'].includes(ext))                     return 'PPT';
    return 'FILE';
  };

  // Generic browser download from a Blob/string.
  function _download(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
  }

  // Build CSV from array of rows (objects).
  window.downloadCSV = function (filename, rows, columns) {
    if (!rows || !rows.length) {
      window.showToast && window.showToast('No hay datos para exportar', 'warning');
      return;
    }
    const cols = columns || Object.keys(rows[0]);
    const esc = (v) => {
      const s = v == null ? '' : String(v);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };
    const header = cols.join(',');
    const lines = rows.map(r => cols.map(c => esc(r[c])).join(','));
    const csv = '\uFEFF' + header + '\n' + lines.join('\n'); // BOM for Excel
    _download(filename, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    window.showToast && window.showToast(`Archivo descargado: ${filename}`, 'success');
  };

  // JSON export
  window.downloadJSON = function (filename, data) {
    _download(filename, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    window.showToast && window.showToast(`Archivo descargado: ${filename}`, 'success');
  };

  // Fake PDF/HTML export — emits an HTML "report" wrapped to print as PDF.
  window.downloadHTMLReport = function (filename, title, htmlBody) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; padding:32px; color:#111827; background:#fff; }
        h1 { font-size:22px; margin:0 0 4px 0; }
        .sub { color:#6B7280; font-size:12px; }
        table { width:100%; border-collapse:collapse; margin-top:18px; font-size:12px; }
        th, td { text-align:left; padding:8px 10px; border-bottom:1px solid #E5E7EB; }
        th { color:#374151; text-transform:uppercase; letter-spacing:0.05em; font-size:10px; background:#F9FAFB; }
        h2 { font-size:14px; margin-top:24px; color:#0B3D91; }
        .num { font-variant-numeric: tabular-nums; }
      </style></head><body>
      <h1>${title}</h1>
      <p class="sub">Generado por PM·ESGARI · ${new Date().toLocaleString('es-MX')}</p>
      ${htmlBody}
      </body></html>`;
    _download(filename, new Blob([html], { type: 'text/html;charset=utf-8' }));
    window.showToast && window.showToast(`Archivo descargado: ${filename}`, 'success');
  };

  // Short uid
  window.uid = function (prefix = 'id') {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  };

  // ¿Es un proyecto/RFQ de EJEMPLO (seed)? Los seed tienen ids como 'p101','rfq01'
  // (sin guion bajo). Los creados por el usuario usan uid() → 'p_xxxx' (con guion bajo).
  // Para los seed mostramos datos de muestra; para los nuevos, datos reales/vacíos.
  window.isSeedId = function (id) {
    return typeof id === 'string' && id.indexOf('_') === -1;
  };

  // Spanish "ahora" / "hace X" formatter
  window.timeAgo = function (ts) {
    const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60)    return 'hace ' + s + ' s';
    if (s < 3600)  return 'hace ' + Math.floor(s/60) + ' min';
    if (s < 86400) return 'hace ' + Math.floor(s/3600) + ' h';
    return 'hace ' + Math.floor(s/86400) + ' d';
  };
})();
