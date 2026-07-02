# PM·ESGARI — Guía rápida (plataforma 100% funcional)

Plataforma de Project Manager para control de operaciones y nuevos proyectos.
Conserva el 100% de la interfaz original (Dashboard, Pipeline, RFQ, Control de
cambios, Detalle por proyecto, KPIs, Reportes, Clientes, Config, Manual) y le
agrega **persistencia compartida real** sobre Google Sheets.

## Qué cambió (en una línea)
Antes guardaba solo en el navegador (`localStorage`) → no se compartía. Ahora la
app guarda en una **Google Sheet** vía un **Google Apps Script**, con caché local
para velocidad y modo offline. La Sheet es la fuente de verdad del equipo.

```
Plataforma React  →  PMCloud (capa de sync)  →  Google Apps Script (/exec)  →  Google Sheet
        ↑ caché local (localStorage) para arranque instantáneo y offline
```

---

## 1) Probar YA en local (1 min)
La forma más rápida y fiel:
```bash
cd PM_ESGARI
pip install -r requirements.txt
streamlit run app.py
```
Se abre en el navegador a pantalla completa. Por defecto arranca en **modo local**
(guarda solo en ese navegador). Para compartir datos entre personas, conecta la
nube (paso 2).

> Alternativa sin Streamlit: `cd PM_ESGARI/frontend && python -m http.server 8000`
> y abre `http://localhost:8000/pm_esgari_app.html`.

---

## 2) Conectar la nube (Google Sheets) — el paso clave
Esto hace que todos vean y editen los mismos datos.

1. Crea una **Google Sheet nueva y vacía**.
2. Dentro de la Sheet: menú **Extensiones → Apps Script**.
3. Borra lo que haya y **pega TODO el archivo** `apps_script/Code.gs`.
4. En la línea `var SHARED_KEY = 'esgari-2026';` **cambia la clave** por una tuya.
5. Botón **Implementar → Nueva implementación**:
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquiera**
   - **Implementar** → autoriza los permisos (es tu propia cuenta).
6. Copia la **URL** que termina en `/exec`.
7. En la plataforma, abre el botón flotante **"Conexión a la nube"** (esquina
   inferior derecha) → pega la **URL** y la **clave** → **Guardar y conectar**.

Listo. El indicador pasa a verde **"Sincronizado"**. La primera vez sube el estado
actual; a partir de ahí cada cambio se guarda en tu Sheet automáticamente.

> Para que un compañero entre conectado: dale la URL de la app + la URL `/exec` +
> la clave, y que los pegue una vez en el mismo botón. (O "quema" la URL en
> `src/cloud.jsx` → `BAKED_IN` y reconstruye; así nadie configura nada.)

---

## 3) Desplegar para compartir
**Opción A — Streamlit Community Cloud (lo que querías, gratis):**
1. Sube la carpeta `PM_ESGARI` a un repo de GitHub.
2. Entra a `https://streamlit.io/cloud` → **New app** → elige el repo y `app.py`.
3. (Opcional) En *Settings → Secrets* agrega `APP_PASSWORD = "tu-clave"`.
4. Deploy. Comparte la URL pública.

**Opción B — Solo el HTML (lo más simple):** sube `frontend/pm_esgari_app.html`
a Netlify Drop, Vercel o GitHub Pages. Es **un solo archivo**.

**Opción C — Local:** `streamlit run app.py`.

En las tres, la persistencia compartida la da el Apps Script (paso 2), no el host.

---

## 4) Editar la plataforma y reconstruir
El código fuente está en `src/`. Para cambiar algo:
```bash
# edita los .jsx que quieras (vistas, datos semilla en data.jsx, etc.)
cd PM_ESGARI/src
python bundle.py        # regenera ../frontend/pm_esgari_app.html
```
`bundle.py` incrusta todo en el HTML final e inyecta `cloud.jsx` antes del store.

---

## 5) Notas de arquitectura (para sustentarlo)
- **Fuente de verdad:** la Google Sheet. `localStorage` es solo caché/offline.
- **Concurrencia:** *last-write-wins* por timestamp + `LockService` en el backend.
  Para un equipo PM chico es suficiente; el botón **Sincronizar** baja lo último.
- **Sin límite de celda:** el estado se parte en *chunks* de 40 000 caracteres.
- **Seguridad:** cambia `SHARED_KEY`. No subas `.streamlit/secrets.toml` a GitHub.
- **Internet:** la app carga React/Babel/Tailwind/Recharts desde CDN en el primer
  arranque.

---

## 6) Cómo demostrarlo como experto (flujo de 3 minutos)
1. **Dashboard** — foto del portafolio: proyectos activos, margen, alertas vivas.
2. **Pipeline** — arrastra una RFQ de etapa (Nuevo → En análisis → Aprobado).
3. **Control de cambios** — abre Pepsi Cancún: cada cambio de tarifa/margen con su
   **impacto en $** y estado de aprobación. Es tu narrativa de gobierno comercial.
4. **Detalle de proyecto** — docs, incidencias con SLA, equipo, historial de
   cotización (v1→v3).
5. **KPIs / Alertas** — OTIF, reglas automáticas (caída de margen, cobranza, SLA).
6. **Reportes** — programados (ejecutivo semanal, rentabilidad mensual).

Mensaje de cierre: *"Una sola fuente de control de operaciones y nuevos proyectos,
con trazabilidad de decisiones comerciales y datos compartidos en vivo."*
