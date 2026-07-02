#!/usr/bin/env python3
"""Inlines every <script src="*.jsx"> referenced by pm_esgari_source.html into a
single self-contained HTML file, injecting cloud.jsx right before app-store.jsx."""
import re, sys, pathlib

HERE = pathlib.Path(__file__).parent
SRC  = HERE / "pm_esgari_source.html"
OUT  = HERE.parent / "frontend" / "pm_esgari_app.html"
OUT.parent.mkdir(parents=True, exist_ok=True)

html = SRC.read_text(encoding="utf-8")

# Match: <script ...optional type... src="NAME.jsx"></script>
pattern = re.compile(r'[ \t]*<script\b([^>]*?)\bsrc="([^"]+\.jsx)"[^>]*></script>\s*\n')

def inline(name: str, is_babel: bool) -> str:
    code = (HERE / name).read_text(encoding="utf-8")
    # Never let a literal </script> inside JS strings close the tag early.
    code = code.replace("</script>", "<\\/script>")
    type_attr = ' type="text/babel"' if is_babel else ''
    return f'  <!-- inlined: {name} -->\n  <script{type_attr}>\n{code}\n  </script>\n'

cloud_injected = [False]
seen = set()

def repl(m: re.Match) -> str:
    attrs, name = m.group(1), m.group(2)
    is_babel = 'text/babel' in attrs
    out = ''
    # Evita re-inyectar el mismo archivo (el HTML fuente duplicaba uno y eso
    # provocaba redeclaración de const en el mismo scope global).
    if name in seen:
        return ''
    seen.add(name)
    # Inject cloud.jsx (plain JS) just before the store so window.PMCloud exists.
    if name == 'app-store.jsx' and not cloud_injected[0]:
        out += inline('cloud.jsx', is_babel=False)
        cloud_injected[0] = True
    out += inline(name, is_babel)
    return out

bundled, n = pattern.subn(repl, html)

if not cloud_injected[0]:
    sys.exit("ERROR: app-store.jsx no encontrado en el HTML fuente; cloud.jsx no se inyectó.")

OUT.write_text(bundled, encoding="utf-8")
print(f"OK · {n} scripts inlined · cloud.jsx injected · -> {OUT}")
print(f"Tamaño final: {OUT.stat().st_size/1024:.0f} KB")
