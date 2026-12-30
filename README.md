# Café Bar Rívoli — Web oficial

Web estática del **Café Bar Rívoli** (Carretera de Logroño, 37, 42004 Soria). Hecha en HTML, CSS y JavaScript puro, sin dependencias externas ni cookies de seguimiento.

## Estructura

- `index.html` — Página principal (vermut, jueves de jamón, carta, pinchos, reseñas y horario).
- `pinchos.html` — Galería de fotos de pinchos, barra y salón.
- `aviso-legal.html` y `politica-privacidad.html` — Textos legales (LSSI-CE y RGPD).
- `css/styles.css` — Hoja de estilos única.
- `js/script.js` — Menú móvil, indicador de abierto/cerrado según horario en Madrid y visor de fotos.
- `assets/img/` — Fotografías optimizadas en `.webp` y `.jpg`.
- `FOTOS_PENDIENTES.md` — Huecos reservados para las próximas fotos de barra y pinchos.

## Previsualizar en local

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000` en el navegador.

## Publicación

Al ser estática, se puede publicar directamente en GitHub Pages, Cloudflare Pages o Vercel apuntando el dominio `rivolisoria.es` a la raíz del repositorio.
