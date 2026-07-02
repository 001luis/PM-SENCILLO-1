// ─────────────────────────────────────────────────────────────────────────────
// PM·ESGARI — Capa de persistencia en la nube (Google Sheets vía Apps Script)
// Plain JS (sin JSX). Se carga ANTES de app-store.jsx.
//
// Patrón: offline-first.
//   • La app arranca al instante desde localStorage (caché).
//   • Si hay nube configurada, baja el estado compartido y lo hidrata.
//   • Cada cambio se guarda local de inmediato y se empuja a la nube (debounce).
//   • La Google Sheet es la "fuente de verdad" para el equipo.
//
// Backend esperado (Apps Script Web App):
//   GET  ?key=...            -> { ok:true, state:"<json-string>", updatedAt:123 }
//   POST body=text/plain JSON { key, state:"<json-string>", updatedAt } -> { ok, updatedAt }
//   (Content-Type text/plain evita el preflight CORS).
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  'use strict';

  var CFG_KEY = 'pm-esgari:cloud';

  // Opcional: si prefieres dejar la URL "quemada" en el archivo, ponla aquí y
  // todos los que abran la app quedan conectados sin configurar nada.
  var BAKED_IN = {
    url: '',   // p.ej. 'https://script.google.com/macros/s/AKfycb..../exec'
    key: ''    // clave compartida (la misma que pongas en el Apps Script)
  };

  // ── Config ────────────────────────────────────────────────────────────────
  function readCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    if (BAKED_IN.url) return { url: BAKED_IN.url, key: BAKED_IN.key || '' };
    return { url: '', key: '' };
  }
  function writeCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  var cfg = readCfg();

  // ── Estado de sincronización + suscriptores ─────────────────────────────────
  var status = cfg.url ? 'idle' : 'local'; // local | idle | syncing | synced | error
  var lastSyncTs = 0;
  var listeners = [];
  function setStatus(s) {
    status = s;
    if (s === 'synced') lastSyncTs = Date.now();
    listeners.forEach(function (cb) { try { cb(status, lastSyncTs); } catch (e) {} });
    renderPill();
  }
  function onStatus(cb) { listeners.push(cb); cb(status, lastSyncTs); }

  function isConfigured() { return !!(cfg.url && cfg.url.indexOf('http') === 0); }

  // ── Llamadas al backend ─────────────────────────────────────────────────────
  function loadRemote() {
    if (!isConfigured()) return Promise.resolve(null);
    setStatus('syncing');
    var u = cfg.url + (cfg.url.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(cfg.key || '');
    return fetch(u, { method: 'GET', redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || data.ok !== true) { setStatus('error'); return null; }
        setStatus('synced');
        if (!data.state) return { state: null, updatedAt: data.updatedAt || 0 };
        var parsed = null;
        try { parsed = JSON.parse(data.state); } catch (e) { return null; }
        return { state: parsed, updatedAt: data.updatedAt || 0 };
      })
      .catch(function () { setStatus('error'); return null; });
  }

  function saveRemote(stateObj) {
    if (!isConfigured()) return Promise.resolve(false);
    setStatus('syncing');
    var body = JSON.stringify({
      key: cfg.key || '',
      state: JSON.stringify(stateObj),
      updatedAt: Date.now()
    });
    return fetch(cfg.url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // simple request -> sin preflight
      body: body
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) { setStatus('synced'); return true; }
        setStatus('error'); return false;
      })
      .catch(function () { setStatus('error'); return false; });
  }

  // ── API pública ─────────────────────────────────────────────────────────────
  window.PMCloud = {
    isConfigured: isConfigured,
    getConfig: function () { return { url: cfg.url, key: cfg.key }; },
    setConfig: function (next) {
      cfg = { url: (next.url || '').trim(), key: (next.key || '').trim() };
      writeCfg(cfg);
      setStatus(isConfigured() ? 'idle' : 'local');
    },
    loadRemote: loadRemote,
    saveRemote: saveRemote,
    onStatus: onStatus,
    forceSync: function () {
      if (!isConfigured()) return Promise.resolve(false);
      if (window.__app && window.__app.state) return saveRemote(window.__app.state);
      return Promise.resolve(false);
    }
  };

  // ── Pill flotante + panel de configuración (DOM puro, sin React) ─────────────
  var pillEl = null, panelEl = null;

  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function pillLook() {
    switch (status) {
      case 'syncing': return { dot: '#3066C9', txt: 'Sincronizando…', cls: 'pulse-dot' };
      case 'synced':  return { dot: '#10B981', txt: 'Sincronizado · ' + fmtTime(lastSyncTs), cls: '' };
      case 'error':   return { dot: '#EF4444', txt: 'Sin conexión', cls: '' };
      case 'idle':    return { dot: '#3066C9', txt: 'Nube lista', cls: '' };
      default:        return { dot: '#9CA3AF', txt: 'Modo local', cls: '' };
    }
  }

  function renderPill() {
    if (!pillEl) return;
    var look = pillLook();
    pillEl.querySelector('.pm-dot').style.background = look.dot;
    pillEl.querySelector('.pm-dot').className = 'pm-dot ' + look.cls;
    pillEl.querySelector('.pm-txt').textContent = look.txt;
  }

  function buildPill() {
    pillEl = document.createElement('button');
    pillEl.setAttribute('type', 'button');
    pillEl.style.cssText = [
      'position:fixed', 'right:18px', 'bottom:18px', 'z-index:99999',
      'display:flex', 'align-items:center', 'gap:8px',
      'padding:8px 14px', 'border-radius:999px', 'border:1px solid #E5E7EB',
      'background:#FFFFFF', 'box-shadow:0 8px 24px -8px rgba(0,0,0,.18),0 2px 6px -2px rgba(0,0,0,.08)',
      'font-family:Inter,system-ui,sans-serif', 'font-size:12.5px', 'font-weight:600',
      'color:#111827', 'cursor:pointer'
    ].join(';');
    pillEl.innerHTML =
      '<span class="pm-dot" style="width:9px;height:9px;border-radius:50%;background:#9CA3AF;display:inline-block"></span>' +
      '<span class="pm-txt">Modo local</span>' +
      '<span style="color:#9CA3AF;font-weight:500">·  ⚙</span>';
    pillEl.addEventListener('click', togglePanel);
    document.body.appendChild(pillEl);
    renderPill();
  }

  function row(label, value, ph) {
    return '<label style="display:block;font-size:12px;font-weight:600;color:#374151;margin:10px 0 4px">' + label + '</label>' +
      '<input data-k="' + value + '" placeholder="' + (ph || '') + '" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #E5E7EB;border-radius:9px;font-size:13px;font-family:Inter,sans-serif;outline:none" />';
  }

  function buildPanel() {
    panelEl = document.createElement('div');
    panelEl.style.cssText = [
      'position:fixed', 'right:18px', 'bottom:64px', 'z-index:99999',
      'width:340px', 'max-width:calc(100vw - 36px)',
      'background:#FFFFFF', 'border:1px solid #E5E7EB', 'border-radius:16px',
      'box-shadow:0 20px 48px -12px rgba(0,0,0,.28)', 'padding:16px 16px 14px',
      'font-family:Inter,system-ui,sans-serif', 'display:none'
    ].join(';');
    panelEl.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between">' +
        '<div style="font-weight:700;font-size:14px;color:#0B3D91">Conexión a la nube</div>' +
        '<button id="pm-x" style="border:none;background:none;font-size:18px;color:#9CA3AF;cursor:pointer;line-height:1">×</button>' +
      '</div>' +
      '<div style="font-size:12px;color:#6B7280;margin-top:2px">Google Sheets como base compartida del equipo.</div>' +
      row('URL del Web App (Apps Script)', 'url', 'https://script.google.com/macros/s/…/exec') +
      row('Clave compartida', 'key', 'la misma del Apps Script') +
      '<div style="display:flex;gap:8px;margin-top:14px">' +
        '<button id="pm-save" style="flex:1;padding:9px;border:none;border-radius:9px;background:#0B3D91;color:#fff;font-weight:600;font-size:13px;cursor:pointer">Guardar y conectar</button>' +
        '<button id="pm-sync" style="padding:9px 12px;border:1px solid #E5E7EB;border-radius:9px;background:#fff;font-weight:600;font-size:13px;cursor:pointer">Sincronizar</button>' +
      '</div>' +
      '<button id="pm-local" style="width:100%;margin-top:8px;padding:8px;border:none;border-radius:9px;background:none;color:#6B7280;font-size:12px;cursor:pointer">Usar solo modo local (este navegador)</button>' +
      '<div id="pm-msg" style="font-size:11.5px;color:#6B7280;margin-top:8px;min-height:14px"></div>';
    document.body.appendChild(panelEl);

    var c = window.PMCloud.getConfig();
    panelEl.querySelector('[data-k="url"]').value = c.url || '';
    panelEl.querySelector('[data-k="key"]').value = c.key || '';

    panelEl.querySelector('#pm-x').addEventListener('click', function () { panelEl.style.display = 'none'; });
    panelEl.querySelector('#pm-local').addEventListener('click', function () {
      window.PMCloud.setConfig({ url: '', key: '' });
      msg('Modo local activado. Los datos se guardan solo en este navegador.');
    });
    panelEl.querySelector('#pm-save').addEventListener('click', function () {
      var url = panelEl.querySelector('[data-k="url"]').value;
      var key = panelEl.querySelector('[data-k="key"]').value;
      window.PMCloud.setConfig({ url: url, key: key });
      msg('Conectando…');
      window.PMCloud.loadRemote().then(function (res) {
        if (res && res.state && window.__app) {
          var st = window.mergeWithDefaults ? window.mergeWithDefaults(res.state) : res.state;
          window.__app.dispatch({ type: 'STATE.HYDRATE', state: st });
          msg('✓ Conectado. Datos compartidos cargados.');
        } else if (res) {
          // nube vacía: subimos el estado actual como base inicial
          window.PMCloud.forceSync().then(function () { msg('✓ Conectado. Estado inicial subido a la nube.'); });
        } else {
          msg('No se pudo conectar. Revisa la URL y la clave.');
        }
      });
    });
    panelEl.querySelector('#pm-sync').addEventListener('click', function () {
      msg('Sincronizando…');
      window.PMCloud.forceSync().then(function (ok) { msg(ok ? '✓ Sincronizado.' : 'No se pudo sincronizar.'); });
    });
  }

  function msg(t) { if (panelEl) panelEl.querySelector('#pm-msg').textContent = t; }
  function togglePanel() {
    if (!panelEl) buildPanel();
    panelEl.style.display = panelEl.style.display === 'none' ? 'block' : 'none';
  }

  function init() { buildPill(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
