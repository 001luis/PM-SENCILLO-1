# PM·ESGARI — Despliegue con login de usuarios

## Cómo funciona el acceso
La plataforma pide **usuario y contraseña al abrirla**. Tú defines los usuarios
dentro de la propia app: **Configuración → Catálogos no**, sino en
**Configuración → Usuarios y roles → Agregar usuario de acceso**.

Cada usuario tiene un **nivel de acceso**:
- **Administrador** — todo, incluido crear/editar usuarios.
- **Editor** — captura y edita solicitudes, rutas y cambios.
- **Lector** — solo consulta (no ve botones de edición).

## Acceso inicial (cámbialo enseguida)
- Usuario: `admin`
- Contraseña: `esgari2026`

Entra, ve a **Configuración → Usuarios y roles**, crea tus usuarios y, si quieres,
elimina o cambia el admin por defecto.

## Desplegar en Streamlit Community Cloud (gratis)
1. Sube esta carpeta a un repositorio de GitHub.
2. https://streamlit.io/cloud → **New app** → elige el repo y `app.py`.
3. Deploy. Al abrir la URL, pedirá usuario y contraseña.

## Uso local (sin Streamlit)
Solo abre `frontend/pm_esgari_app.html` en el navegador: también pedirá login.

## Nota de seguridad
- El login es una barrera de acceso a nivel de interfaz, ideal para un equipo
  de trabajo. Los datos compartidos viven en Google Sheets (vía Apps Script).
- Usa contraseñas distintas por persona y cambia la del admin.
- La sesión dura mientras la pestaña esté abierta (se cierra al salir).
