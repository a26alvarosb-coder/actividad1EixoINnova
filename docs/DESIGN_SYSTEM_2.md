# EixoInnova — Sistema de Diseño

**Documento normativo para todos los productos de EixoInnova** (webs, plataformas SaaS, dashboards, plugins, documentación, presentaciones). Cualquier persona o modelo de IA que diseñe o implemente interfaces para EixoInnova debe seguir estas reglas. Cuando exista conflicto entre este documento y una preferencia puntual, este documento gana salvo que el responsable del producto indique lo contrario por escrito.

Referencia viva: la landing `eixo_web` implementa este sistema al completo — ante la duda, imitar lo que hace ella.

---

## 1. Identidad: el "eixo"

El nombre de la empresa es el concepto visual. *Eixo* = eje en gallego. Todo producto expresa la idea de **eje que conecta y ordena**:

- **Retícula técnica**: fondo de cuadrícula fina (44px) en azul corporativo a muy baja opacidad, con máscara radial para difuminarla hacia los bordes. Evoca plano de ingeniería.
- **Líneas de flujo**: los procesos y pipelines se dibujan sobre una línea con degradado azul → verde que conecta sus pasos, con nodos circulares numerados en mono.
- **Nodos**: cuadraditos verdes (no redondeados) como marcadores — preceden a los eyebrows y marcan el ítem activo en menús.
- La numeración (01, 02, 03…) **solo** se usa cuando el contenido es una secuencia real (pasos de un proceso). Nunca como decoración.

## 2. Color

### Paleta (nunca inventar colores fuera de esta)

| Token | Hex | Uso |
|---|---|---|
| `eixo-blue` | `#0b548d` | Color principal: botones primarios, titulares destacados, enlaces, líneas técnicas |
| `eixo-blue-dark` | `#094475` | Hover de elementos azules |
| `eixo-green` | `#89bd24` | Acento: CTAs secundarios, nodos, highlights, estelas, badges |
| `eixo-green-dark` | `#6f9a1d` | Iconos verdes sobre fondos claros, hover de elementos verdes |
| Blanco | `#ffffff` | Fondo principal |
| `eixo-gray-light` | `#f4f6f9` | Fondo de secciones alternas y chips |
| `eixo-gray-text` | `#4a5568` | Texto secundario |
| `eixo-dark` | `#1a202c` | Titulares, texto principal, fondos oscuros (footer) |

Config Tailwind de referencia:

```js
colors: {
  'eixo-blue': { DEFAULT: '#0b548d', dark: '#094475' },
  'eixo-green': { DEFAULT: '#89bd24', dark: '#6f9a1d' },
  'eixo-gray-light': '#f4f6f9',
  'eixo-gray-text': '#4a5568',
  'eixo-dark': '#1a202c',
}
```

### Reglas de contraste (verificadas WCAG)

- **Texto blanco sobre `eixo-green` está PROHIBIDO** — contraste ~2.2:1, no pasa ni AA large. Los botones y badges verdes llevan **texto `eixo-dark`** (contraste 7.3:1 ✓).
- Texto verde pequeño sobre blanco está prohibido (`eixo-green` da 2.1:1 y `eixo-green-dark` 3.3:1). Sobre fondos claros, el verde se usa solo como acento no textual (nodos, barras, iconos) o en textos grandes. Los eyebrows llevan **texto `eixo-blue`** (7.9:1 ✓) con nodo verde delante.
- Texto verde sobre `eixo-dark` sí es válido (7.3:1 ✓) — es la combinación del footer.
- Transparencias de marca habituales: retícula `rgba(11,84,141,0.06)`, estela verde `rgba(137,189,36,0.35)`, estela azul `rgba(11,84,141,0.22)`, chips de icono `color/10`.

## 3. Tipografía

- **Display y body**: Inter (Google Fonts). Titulares en 700/800 con `tracking-tight`; cuerpo en 400/500.
- **JetBrains Mono es la "voz técnica"** del sistema, no una fuente decorativa: eyebrows (uppercase, `tracking-[0.2em]`), numeración de pasos, métricas/cifras, badges, nombres de archivo y datos. Si un texto representa "dato o sistema", va en mono.
- Escala orientativa: hero `text-4xl→6xl` · título de sección `text-3xl/4xl` · card `text-xl` · body `text-base` · eyebrow `text-xs mono`.

## 4. Componentes canónicos

- **Button**: 3 variantes — `primary` (azul, texto blanco, hover `eixo-blue-dark`), `secondary` (verde, **texto oscuro**, hover `eixo-green-dark`), `outline` (borde verde, texto oscuro, hover relleno verde). Radio `rounded-lg`, focus ring visible siempre (`focus-visible:ring-2` + offset).
- **SectionTitle**: eyebrow (nodo verde + mono uppercase azul) → título extrabold → subtítulo gris. Alineable a centro o izquierda.
- **Badge**: pill con nodo verde + texto mono uppercase. Variantes `outline` (borde azul suave sobre claro) y `solid` (fondo azul, texto blanco).
- **Card**: `rounded-xl/2xl`, `border border-gray-100`, `shadow-sm`, fondo blanco; hover eleva (`y: -4` + `shadow-xl`). Las cards de servicio llevan borde superior de 4px alternando verde/azul.
- **Stat**: cifra grande en mono azul + etiqueta gris, con animación de conteo 0→valor (1.4s, easeOut) al entrar en viewport. El valor real siempre disponible para lectores de pantalla (`sr-only`), cifra animada con `aria-hidden`.
- **InteractiveGrid (estela)**: capa de celdas de 44px alineada con la retícula; la celda bajo el cursor se ilumina y desvanece en 1.2s. Escucha `mousemove` en la sección padre con `pointer-events: none` (nunca bloquea clics). Verde en secciones hero/protagonistas, azul en secciones de apoyo. Desactivada en táctil y con `prefers-reduced-motion`.
- **Formularios**: labels semibold, placeholders de ejemplo, campos `rounded-lg` con focus azul (`ring-eixo-blue/20`); errores con icono de alerta + borde/fondo rojizo suave + **foco automático al primer campo inválido**; honeypot anti-spam; microcopy RGPD con enlace a la política de privacidad; estado de éxito con check en círculo verde y opción de reenviar.
- **Header**: sticky con `bg-white/90 backdrop-blur`, sombra al hacer scroll, scrollspy que subraya en verde la sección activa (subrayado deslizante con `layoutId`), skip-link "Saltar al contenido". Logo: marca X + wordmark "Eixo" azul / "Innova" verde; clic vuelve al inicio.
- **Footer**: fondo `eixo-dark`, logo en versión clara, columnas de enlaces, hover en verde.

## 5. Animación (framer-motion)

Principios obligatorios:

1. **Replay**: todo `whileInView` lleva `viewport={{ once: false }}` — las animaciones se repiten cada vez que el elemento entra en pantalla, no solo la primera.
2. **Orquestación cronológica**: los elementos aparecen en el orden en que se leen. En procesos: la línea del eje se dibuja mientras cada paso aparece en orden (nodo con scale-in → tarjeta con slide-up), stagger ~0.45s entre pasos y ~0.15-0.2s dentro de cada uno.
3. **Valores estándar**: entrada fade + slide-up `y: 16-48 → 0`, duración 0.4-0.6s, ease `easeOut`; stagger de cards 0.1-0.12s; entradas laterales `x: ±56` para pares texto/tarjeta.
4. **`prefers-reduced-motion` SIEMPRE respetado**: con reducción activa se muestra el estado final estático (usar `useReducedMotion()` y `initial={reduce ? false : 'hidden'}`); los efectos ambiente (estela) no se renderizan.
5. **Microinteracciones**: hover de cards con elevación; spotlight en grids de cards (la activa destaca, las demás bajan a opacidad 40% + scale 0.97, 300ms); subrayado de menú deslizante con muelle (`stiffness: 400, damping: 32`).
6. Máximo una animación ambiente por sección. Ante la duda, quitar una.

Trampas conocidas:

- **NUNCA animar `height: 0 → auto` con framer-motion en páginas con scroll a anclas**: la medición interna de keyframes llama a `window.scrollTo(0,0)` y rompe la navegación. Usar fade + `y` en su lugar.
- Las entradas laterales (`x`) exigen `overflow-hidden` en la sección para no crear scroll horizontal.
- Animaciones "de montaje" solo se ejecutan una vez por diseño — para replay usar variantes + `whileInView`.

## 6. Layout y estructura

- Contenedor `max-w-7xl` con `px-4 sm:px-6 lg:px-8`; secciones `py-20 md:py-24`.
- Fondos alternos blanco / `eixo-gray-light`; los bloques de conversión sobre azul sólido.
- Mobile-first obligatorio. Breakpoints estándar de Tailwind. Sin scroll horizontal jamás.
- Rutas SPA: gestor de scroll propio (a ancla con reintentos si hay lazy-loading; a top al cambiar de ruta), página 404, lazy-loading de todo lo below-the-fold.

## 7. Accesibilidad (mínimos no negociables)

- Contraste AA en todo texto (ver §2), foco visible en todo elemento interactivo, skip-link, `aria-label` en botones icónicos, `aria-current` en navegación activa, `aria-invalid`/`aria-describedby` en formularios, `alt` reales en imágenes, Escape cierra los desplegables, `prefers-reduced-motion` (ver §5).

## 8. Copy y tono

- Profesional pero cercano, directo, orientado a resultados. Sin tecnicismos innecesarios; los que aporten (LLM, RAG, SaaS) se muestran como "voz técnica" en mono.
- Verbos activos y específicos: "Enviar mensaje", no "Submit". El mismo nombre en todo el flujo (el botón "Publicar" produce "Publicado").
- Los errores dicen qué pasó y cómo arreglarlo, sin disculpas ni vaguedad. Los estados vacíos invitan a actuar.
- Datos reales antes que adjetivos: "+350 profesionales, 30 cursos" convence más que "líderes del sector".

## 9. Convenciones de código

- React + Vite + Tailwind + framer-motion + lucide-react. JavaScript salvo indicación contraria.
- Componentes PascalCase, uno por archivo; props destructuradas; sin lógica de negocio embebida en componentes de UI.
- Nada de colores hardcodeados fuera de los tokens (§2). Los `rgba()` de marca solo en los casos listados.
- ESLint con `react/jsx-uses-vars` y reglas de hooks; `npm run lint` y `npm run build` limpios antes de entregar.
- **Todo cambio visual se verifica en navegador real** (escritorio + móvil 390px), incluidas capturas a mitad de animación para validar la cronología. Sin errores de consola.

---

*Última actualización: agosto 2026. Origen: landing corporativa `eixo_web`, donde cada regla de este documento está implementada y verificada.*
