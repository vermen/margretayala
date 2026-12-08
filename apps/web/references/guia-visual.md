# Guía visual de Margret Ayala

Referencia obligatoria para las interfaces del sistema. El manual define la identidad; las adaptaciones del CRM son decisiones de producto, no reglas oficiales de marca.

## 1. Lineamientos del manual

Fuente: [Manual de Marca — Margret Ayala (Behance)](https://www.behance.net/gallery/258068201/Manual-de-Marca-MARGRET-AYALA). Las páginas citadas corresponden al PDF de consulta `visuales-margret-ayala-behance.pdf`, excluido de Git. Puede guardarse una copia local en `references/local/`.

### Identidad y personalidad (pp. 1–5)

Margret Ayala es una marca santandereana de diseño y confección femenina a medida. Busca que la mujer latina se sienta cómoda, segura y auténtica con prendas que se adapten a su cuerpo, sus gustos y sus necesidades. Su propuesta combina elegancia, comodidad y exclusividad con atención cercana, calidad de materiales y cuidado artesanal.

- **Personalidad:** exclusiva, elegante, femenina, segura y versátil.
- **Valores:** calidad, responsabilidad, personalización y versatilidad.
- **Concepto:** «Viste la mujer que eres».
- **Misión:** ofrecer moda actual, original y exclusiva con acabados de calidad, atención personalizada y asesoría de imagen.
- **Visión:** lograr reconocimiento por diseños de calidad a precios justos que atiendan distintos cuerpos y necesidades; crecer y generar trabajo para madres cabeza de familia y mujeres artesanas.

### Paleta (pp. 10–11)

Los nombres de color son descriptivos. La última columna registra los valores encontrados en `marca/02_COLOR/RGB (DIGITAL)/RGB MARGRET AYALA.svg`; no son correcciones al manual.

| Paleta | Color | HEX publicado | HEX del SVG digital |
| --- | --- | --- | --- |
| Corporativa | Rosa | `#F5B6BE` | `#F5B6BE` |
| Corporativa | Vino | `#630625` | `#631028` |
| Complementaria | Frambuesa | `#9B3251` | `#9D3352` |
| Complementaria | Crema | `#F5E9D1` | `#F6EAD1` |

La carpeta [`02_COLOR`](marca/02_COLOR/) conserva los SVG de referencia digital, blanco y negro y escala de grises. Los recursos de impresión quedan fuera del repo. No usar colores muestreados de fotografías, mockups o exportaciones de impresión como sustitutos de la paleta digital.

### Tipografías y jerarquía (p. 11)

- **Corporativa:** Bodoni Moda, serif de alto contraste.
- **Complementaria:** Montserrat, sans serif.
- En los ejemplos se observa Bodoni Moda en titulares y Montserrat en textos de apoyo. El manual no fija tamaños, pesos ni interlineado para interfaces.
- [`03_TIPOGRAFIAS`](marca/03_TIPOGRAFIAS/) conserva las fuentes variables en redonda y cursiva, con sus licencias.

### Marca gráfica (pp. 5–10)

El monograma une las iniciales M y A mediante una curva que aporta movimiento. La retícula de construcción y el área de seguridad están ilustradas en la p. 6. El espacio libre alrededor de cada variante se mide tomando como referencia la altura de la **M del logotipo**.

| Variante | Composición | Mínimo de pantalla indicado en la p. 7 |
| --- | --- | --- |
| Imagotipo | Monograma y nombre | 413 × 316 px |
| Símbolo | Monograma MA | 236 × 190 px |
| Logotipo | Nombre «Margret Ayala» | 542 × 47 px |

El manual muestra el símbolo como alternativa responsive al imagotipo y no fija puntos de quiebre web. Muestra las versiones rosa/vino en positivo y negativo, además de blanco y negro y escala de grises. **No cambiar tipografía, colores, orden ni proporciones; no rotar ni distorsionar.** Usar los originales de [`01_LOGOTIPOS`](marca/01_LOGOTIPOS/). Los SVG incluyen un lienzo con fondo: comprobar el tamaño visible de la marca, no solo el tamaño del archivo.

### Recursos y composición (pp. 12–20)

La flor de trazo fino es el motivo principal; el manual presenta además percha, corazón, marcador de ubicación, bombilla, silueta femenina y paquete. Describe ilustraciones delicadas y sutiles, pensadas sobre todo para redes sociales y adaptables a otras piezas.

La retícula publicitaria organiza logotipo, imagen, texto y ornamento. En los ejemplos se observan patrones florales repetidos, flores recortadas en los bordes, curvas, telas de apariencia satinada, fotografía de moda y confección, y alternancia de superficies claras y oscuras. Las aplicaciones incluyen papelería, web editorial, uniformes, etiquetas, empaque, exhibición, redes y publicidad exterior. Son ejemplos de aplicación, no especificaciones del CRM. Las pp. 21–23 corresponden a la plataforma Behance, no a la marca.

Los mockups de papelería, empaque, tote, stand y valla se contrastaron con el PDF. Los exportados PNG/JPG y los editables `.ai` y `.eps` quedan fuera del repo; no son dependencias de la interfaz.

## 2. Propuesta de adaptación al CRM

**Paleta digital propuesta, pendiente de validación de marca:** usar el RGB entregado para los componentes y conservar los logotipos sin recolorear. Vino para acciones principales y texto destacado; crema o blanco para superficies; rosa para acentos; frambuesa para énfasis secundario cuando el contraste lo permita. Los colores semánticos de error, éxito o advertencia son decisiones del sistema, no colores oficiales de marca.

**Jerarquía propuesta:** Bodoni Moda para títulos de página o destacados; Montserrat para texto operativo, etiquetas, acciones, datos y navegación. No usar patrones ni fotografías detrás de datos. La tienda y la galería pueden usar una composición más editorial que el CRM, sin cambiar las reglas oficiales.

| Componente | Adaptación propuesta |
| --- | --- |
| Botones | Primario vino con texto blanco; secundario con borde vino. Texto que nombra la acción, foco visible y estados de interacción distinguibles. |
| Formularios | Superficies claras, etiquetas persistentes y errores junto al campo con texto. No sustituir etiquetas por placeholders. |
| Tarjetas | Fondos claros, borde discreto y rosa para acentos puntuales. Reservar la serif para encabezados destacados, no para datos pequeños. |
| Tablas | Montserrat, encabezados distinguibles y cifras alineadas. Estados con texto; distinguir confección y pago cuando ambos estén disponibles. |
| Navegación | Identificar la sección activa sin depender solo del color. Usar una variante original si caben su mínimo y área de seguridad; en un espacio menor, usar el nombre como texto normal, no recrear ni encoger el logotipo. |
| Dashboard | Priorizar tareas, pedidos e indicadores accionables. Usar ornamentación solo donde no compita con información operativa. |

### Verificación para cada interfaz

- Comprobar variante, proporciones, tamaño visible y espacio libre del logotipo si se usa.
- Verificar el contraste de los pares reales. Como referencia, en el RGB entregado: blanco sobre vino **12.84:1**, vino sobre rosa **7.53:1**, frambuesa sobre rosa **4.07:1** y blanco sobre rosa **1.70:1**. No usar estos dos últimos pares para texto normal.
- Comprobar navegación por teclado, foco visible y estados comprensibles sin depender del color.
- Revisar legibilidad, orden y comportamiento en móvil. No trasladar la decoración editorial a formularios, tablas ni áreas de lectura operativa.
