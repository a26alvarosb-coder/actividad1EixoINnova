# EixoInnova — AI-Gate (Gobernanza y Planificación de Recursos de IA)

Aplicación web y arquitectura backend diseñada bajo la normativa `docs/DESIGN_SYSTEM_2.md` e identidad visual de **EixoInnova**.

## Opciones de ejecución

### Opción A: Apertura directa con doble clic (sin instalar nada)
Abre el archivo **`index-autonomo.html`** directamente en tu navegador (Chrome, Edge, Firefox, Safari). Incluye los logos SVG vectoriales incrustados y toda la lógica interactiva.

### Opción B: Proyecto profesional React + Vite (`index.html` + `src/`)
```bash
npm install
npm run dev
```

## Contenido del paquete
- `index-autonomo.html`: Versión autocontenida ejecutable directamente con doble clic.
- `src/` y `index.html`: Código fuente modular en React + Vite + Tailwind + Framer Motion.
- `public/logo_eixo_2.svg`, `public/logo_eixo_icon_2.svg`, `public/logo_eixo_dark.svg`: Logos corporativos EixoInnova.
- `docs/DESIGN_SYSTEM_2.md`: Sistema de diseño normativo aplicado.
- `backend/mysql/schema_ai_gate.sql` y `backend/n8n/workflow_api_gate.json`: Esquema de base de datos y flujo de validación API.
