# SPEC 02 — Portada y panel con identidad visual

> **Estado:** Approved
>
> **Depende de:** [SPEC 01 — Registro manual de pedidos](01-pedidos-manuales.md)
>
> **Fecha:** 2026-12-08
>
> **Objetivo:** Presentar a Margret Ayala con un sitio público editorial inspirado en la propuesta web de su manual de marca y un panel operativo coherente con esa identidad, sin cambiar el flujo de pedidos.

## Alcance

**Incluye**

- Reemplazar la portada inicial de `/` por una presentación de la marca. La primera vista conserva la apertura acordada de la página 1: imagotipo rosa original, centrado sobre vino. La **página 14 es la referencia principal del diseño web**: a partir de esa apertura, adaptar su cabecera equilibrada, bloques rosa y crema, titular editorial «Viste la mujer que eres», composición asimétrica y flores de trazo en los bordes. En escritorio, contrastar texto y composición gráfica en dos columnas; en móvil, apilarlas sin perder jerarquía. No simular el menú comercial del mockup.
- Crear la página pública **Nosotros** (`/nosotros`), accesible desde la navegación. Presentar la **Misión**, la **Visión** y los valores de la página 4: calidad, responsabilidad, personalización y versatilidad. Adaptar el contraste de bloques vino y rosa y la transición curva de la referencia; mantener el contenido como texto legible, no como captura del PDF.
- Incorporar los **recursos gráficos de la página 12** en portada y Nosotros. Usar la flor de trazo fino como motivo principal, con recortes decorativos en los bordes o un patrón discreto en franjas separadas del texto. Reservar la percha u otros iconos del manual para los casos en que apoyen el contenido. La decoración acompaña la composición: no tapa el logo, el titular ni los enlaces.
- Mostrar **Contacto** con enlaces externos a WhatsApp e Instagram. Seguir el formato de la página 4: bloque vino, iconos circulares rosa y etiquetas visibles. WhatsApp abre el número comercial de esa página, `+57 313 328 7473`. Instagram abre el perfil `@Margretayala`. Facebook se omite: el manual muestra el nombre, pero no un enlace verificable.
- Pulir visualmente acceso, listado, detalle, alta y edición. Unificar navegación, jerarquía tipográfica, botones, tarjetas, campos y estados de carga, vacío, error y conflicto. Mantener el panel sobrio, sin patrones ni fotos detrás de datos.
- Conservar el recorrido actual: inicio y cierre de sesión, alta, consulta y edición con control de versión. La portada es pública y el panel sigue protegido.

**No incluye**

- Tienda, galería de prendas, catálogo, carrito, pagos, búsqueda ni formularios de contacto. No se simulan con controles sin destino, aunque aparezcan en los mockups del manual.
- Integración con WhatsApp o Instagram, envío automático de mensajes ni importación de chats. Los enlaces solo abren destinos externos.
- Uso de mockups o fotos de referencia como si fueran prendas realizadas, locales reales o inventario. No se añaden fotos de terceros ni imágenes generadas. La composición se apoya en los recursos de marca disponibles.
- Cambios de API, Oracle, permisos o reglas de pedidos. Confirmación de fechas y anticipos se mantienen en la [SPEC 03](03-confirmacion-fecha-anticipos.md).

## Referencias y reglas de diseño

Fuente primaria: [Manual de Marca «Margret Ayala» en Behance](https://www.behance.net/gallery/258068201/Manual-de-Marca-MARGRET-AYALA), revisado en la copia local `apps/web/references/local/visuales-margret-ayala-behance.pdf`. La [guía visual del proyecto](../apps/web/references/guia-visual.md) traduce estas reglas al panel. El PDF de consulta no se publica.

| Páginas | Aplicación en esta spec |
| --- | --- |
| 1 | Referencia directa para el primer bloque público: imagotipo rosa sobre vino. Usar el SVG original [`VERSION PRINCIPAL MARGRET AYALA-01.svg`](../apps/web/references/marca/01_LOGOTIPOS/VERSION%20PRINCIPAL/VERSION%20PRINCIPAL%20MARGRET%20AYALA-01.svg), sin redibujarlo, recolorearlo ni recrear su texto con una fuente. No copiar la interfaz de Behance. |
| 2–5 | Presentar la confección a medida y el cuidado artesanal. La página 4 guía **Nosotros**, con misión, visión y valores, y define el formato y los destinos de contacto seleccionados. La 5 aporta el lema. |
| 6–10 | Respetar proporciones, orden y área de seguridad. Medir la marca visible, no el lienzo del SVG: mínimo de pantalla `413 × 316 px` para el imagotipo. Si no cabe con su área de seguridad, usar el [`MONOGRAMA MARGRET AYALA-01.svg`](../apps/web/references/marca/01_LOGOTIPOS/SIMBOLO/MONOGRAMA%20MARGRET%20AYALA-01.svg), mínimo `236 × 190 px`. Donde tampoco quepa, como en una cabecera compacta, mostrar el nombre como texto normal, no como imitación del logotipo. |
| 10–12 | Usar los valores RGB de los SVG digitales: vino `#631028`, rosa `#F5B6BE`, frambuesa `#9D3352` y crema `#F6EAD1`. Bodoni Moda para titulares y Montserrat para texto, navegación y controles. La flor y el patrón de la página 12 son recursos del sitio público, no fondos de formularios. |
| 13–20 | La maqueta web de la página 14 es la referencia principal para la composición: cabecera rosa, división editorial en dos zonas, titular de gran formato y flores en los márgenes. Se adapta su lenguaje visual sin copiar la foto de la modelo ni sus elementos de tienda. Las demás aplicaciones orientan el uso de ornamentación y proporciones. |
| 21–23 | Son páginas de Behance, no referencias de diseño para el sitio. |

La fidelidad del logo se comprueba cotejándolo con la página 1. La dirección visual del sitio se evalúa principalmente contra la maqueta de la página 14 y se adapta a cada pantalla sin alterar la marca.

## Modelo de datos

No se introducen estructuras de datos ni persistencia. Portada y Nosotros usan contenido editorial y recursos estáticos, sin leer pedidos ni necesitar la API. El panel conserva los contratos de la SPEC 01.

## Plan de implementación

1. **Base de marca.** Preparar los SVG originales para uso web en `apps/web/public/brand/`. En `apps/web/src/app/globals.css`, consolidar la paleta y los estilos compartidos de foco y contraste. Comprobar las variantes y sus áreas de seguridad en escritorio y móvil.
2. **Portada editorial.** Reemplazar `apps/web/src/app/page.tsx` y reunir sus secciones en `apps/web/src/features/brand/`. Construir la apertura de la página 1 y dar prioridad a la composición de la página 14 en la presentación, con los adornos de la página 12. Añadir el contacto basado en la página 4 y comprobar ambos destinos sin enviar mensajes.
3. **Nosotros.** Añadir `apps/web/src/app/nosotros/page.tsx`. Mostrar misión, visión y valores de la página 4, aplicar los motivos decorativos de la página 12 y conectar la página desde la navegación pública.
4. **Acceso y navegación interna.** Actualizar la presentación de `apps/web/src/app/operacion/acceso/page.tsx`, `apps/web/src/features/auth/login-form.tsx` y `apps/web/src/app/operacion/(panel)/layout.tsx`. Preservar las guardas y los mensajes; comprobar inicio de sesión, error de acceso y cierre.
5. **Vistas de pedidos.** Ajustar estilos y componentes de `apps/web/src/features/orders/` y de las páginas existentes bajo `apps/web/src/app/operacion/(panel)/pedidos/`. Mantener permisos, datos, navegación y acciones. Verificar el recorrido de alta y edición, incluida la recuperación del borrador ante un conflicto.

## Criterios de aceptación

- [ ] `/` y `/nosotros` funcionan sin sesión ni API. No quedan logotipos, textos ni enlaces de la plantilla inicial.
- [ ] A 1440 px, el primer bloque muestra el imagotipo original rosa sobre vino, centrado, sin filtros, deformaciones ni cambios de color o tipografía. A 360 px, se usa la variante oficial que cumple el tamaño mínimo y el área de seguridad.
- [ ] Debajo del primer bloque se lee «Viste la mujer que eres», se explica la confección a medida y se puede llegar a **Contacto**. Al cotejar con la página 14 se reconocen la cabecera rosa, la jerarquía editorial, la composición en dos zonas en escritorio y la flor en los bordes, sin simular una tienda.
- [ ] **Nosotros** es accesible desde la navegación y presenta misión, visión y los cuatro valores de la página 4 como texto. Las flores y los patrones remiten a la página 12 sin competir con el contenido.
- [ ] El bloque de contacto presenta iconos circulares rosa sobre vino con etiquetas visibles. WhatsApp abre el número comercial terminado en `7473`; Instagram abre `@Margretayala`. No hay enlaces de Facebook, sitios inventados ni botones vacíos.
- [ ] Las pantallas de acceso, listado, detalle, alta y edición usan la paleta digital y las dos fuentes oficiales. Los formularios muestran errores con texto y los estados de carga, vacío y conflicto siguen siendo distinguibles.
- [ ] A 360 y 1440 px no hay desplazamiento horizontal. Enlaces, botones y campos se pueden recorrer por teclado, tienen foco visible y el texto normal tiene contraste de al menos `4.5:1`.
- [ ] En la demo, con datos ficticios, se puede iniciar sesión, crear un pedido, abrirlo, editarlo con control de versión y cerrar sesión. No se muestran contactos de pedidos en la portada ni en el listado. Pasan lint y build web con Node 24.
- [ ] La revisión de la demo incluye capturas de portada, Nosotros, acceso y pedidos en móvil y escritorio. La comparación visual usa la página 14 como referencia principal del sitio, la 1 para el logo, la 4 para Nosotros y contacto, y la 12 para los recursos gráficos.

## Decisiones tomadas y descartadas

- **Portada para presentar; panel para trabajar.** Comparten marca, no la misma densidad visual. La sección editorial puede usar ornamento; las áreas de datos y captura no.
- **SVG original antes que calco.** El logo se toma del archivo de marca, no se genera, recorta del PDF ni reconstruye. La variante móvil también sale del manual.
- **RGB digital antes que muestrear el PDF.** Las diferencias de color entre el PDF y los SVG no se resuelven modificando el logo. La interfaz adopta la paleta digital validada para este uso.
- **Contacto útil, no tienda simulada.** WhatsApp e Instagram son enlaces directos. No se inventan perfiles ni se presentan piezas o funcionalidades que no existen.

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Reducir o alterar la marca hasta que pierda legibilidad | Usar las variantes originales y comprobar tamaño visible y área de seguridad. |
| Confundir un mockup con oferta comercial real | Adaptar su jerarquía, no publicar tiendas, productos ni controles de compra ficticios. |
| Mostrar un número incorrecto de los distintos ejemplos del manual | Tomar el WhatsApp de la página 4, corroborado en las páginas 15 y 19, no el de la papelería de la página 13. |
| Que la decoración dificulte la operación o rompa el flujo de pedidos | Verificar contraste, foco, estados y el recorrido de la SPEC 01 en ambas medidas. |

## Qué no se hará en esta spec

No se publican catálogo, galería, tienda ni carrito, no se automatiza el contacto y no se modifica el backend. El trabajo de fechas confirmadas y anticipos queda para la SPEC 03.
