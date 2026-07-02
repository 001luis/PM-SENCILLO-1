"""
PM·ESGARI — Host de Streamlit
─────────────────────────────────────────────────────────────────────────────
La plataforma ya trae su PROPIA pantalla de login (usuario + contraseña), así que
Streamlit solo la sirve a pantalla completa. Los usuarios se definen DENTRO de la
app, en Configuración → Usuarios y roles.

Acceso inicial por defecto:  usuario  admin   ·  contraseña  esgari2026
(Cámbialo en cuanto entres, y crea los usuarios de tu equipo.)

Despliegue:
  streamlit run app.py                          # local
  o sube el repo a https://streamlit.io/cloud   # Community Cloud (gratis)
"""
from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components

APP_DIR = Path(__file__).parent
HTML_FILE = APP_DIR / "frontend" / "pm_esgari_app.html"

st.set_page_config(
    page_title="PM·ESGARI — Project Manager",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
      header, footer, #MainMenu {visibility: hidden;}
      .stApp {background: #FAFAFA;}
      .block-container {padding: 0 !important; max-width: 100% !important;}
      div[data-testid="stToolbar"] {display: none;}
      iframe {border: none !important;}
    </style>
    """,
    unsafe_allow_html=True,
)

if not HTML_FILE.exists():
    st.error(f"No se encontró la plataforma en: {HTML_FILE}")
    st.stop()

try:
    height = int(st.secrets.get("EMBED_HEIGHT", 1000) or 1000)
except Exception:
    height = 1000

components.html(HTML_FILE.read_text(encoding="utf-8"), height=height, scrolling=True)
