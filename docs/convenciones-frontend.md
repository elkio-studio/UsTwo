# Convenciones de frontend

## Responsabilidades y carpetas

- La página compone la vista y coordina el estado y las acciones que afectan
  a varias partes. Cada formulario, menú, listado u otra pieza con una
  responsabilidad clara puede tener su propio componente.
- Los layouts viven en `resources/js/layouts/NombreLayout/` con su JSX y CSS
  Module. Contienen la estructura visual compartida: cabecera, navegación,
  tema y ubicación del contenido. No gestionan formularios o movimientos.
  JournalLayout estructura las páginas privadas; AccessLayout representa el
  recibidor y recibe su modo desde la página. Son componentes envolventes,
  sin un mecanismo de layout persistente adicional.
- Un componente exclusivo vive junto a su consumidor. Si lo reutilizan
  varias vistas, muévelo al ámbito común más cercano y comparte la misma
  implementación. Por ejemplo, Películas y Series comparten
  `CollectionPoster` en `resources/js/components`.
- Una carpeta de agrupación contiene solo subcarpetas. Cada carpeta final
  contiene `Nombre.jsx` y, si hay estilos propios, `Nombre.module.css`.
  Usa nombres que describan la función de cada pieza. Por ejemplo,
  `layouts` agrupa `JournalLayout` y `AccessLayout`; los menús siguen en components.
- Retira las carpetas intermedias que solo envuelven un componente y carecen
  de un propósito concreto.

## JSX y formato

- Declara las páginas y componentes con `export default function Nombre(...)`.
  Desestructura las props en la firma cuando las recibas y escribe el
  `return` de forma explícita.
- Empieza cada archivo JSX con un comentario breve en español que indique
  qué parte de la web representa. Deja una línea en blanco después.
- Aplica a los archivos que modifiques el formato de la extensión Prettier
  de VS Code.

## Estilos

- Escribe CSS estándar en cada módulo para las reglas propias de su vista.
- No uses `!important` en CSS propio. Resuelve prioridades con selectores,
  alcance y orden de reglas; comprueba hover, foco y movimiento reducido.
  Usa `var(...)` para consumir colores, tipografías, cursores y demás
  valores de diseño definidos en `resources/css/global.css`.
- Mantén las variables, los estilos base y los temas compartidos en
  `global.css`. Impórtalo únicamente desde las páginas principales.
- Evita los colores hexadecimales y `composes` en los módulos. Corrige los
  avisos del editor en su origen. Si un módulo queda sin reglas, elimínalo.

### Estilo prioritario de listas y sus acciones

Decisión aprobada por Ángel el 04/12/2026. La referencia visual es el listado
de «Listas de esta estantería» del panel de Sitios y sus acciones: una
presentación limpia, compacta y sin recuadros decorativos.

**Esta norma manda sobre cualquier otro criterio visual para las listas y
sus acciones de toda la web**, tanto en móvil como en escritorio. Si un estilo
existente, una captura anterior, una especificación previa o una recomendación
de una skill contradice estas reglas, prevalece esta sección. Una indicación
posterior de Ángel puede modificarla. Se mantienen los requisitos de
accesibilidad y las reglas funcionales de cada vista.

- Coloca el contenido sobre el fondo de la página o del panel que lo contiene.
  No añadas tarjetas, recuadros, sombras ni fondos individuales permanentes
  alrededor de cada fila o grupo de elementos.
- Ordena las filas con separadores finos y discretos cuando hagan falta.
  Usa alineación, jerarquía tipográfica y espaciado para agrupar la información.
- Presenta las acciones como texto o iconos sin borde ni fondo permanente:
  añadir (`+`), opciones (`⋯`), editar, eliminar y otras acciones del listado.
  Evita convertir cada acción en un botón visualmente encerrado.
- Mantén títulos destacados, información secundaria discreta y acciones
  alineadas. El contenido debe poder recorrerse con facilidad, sin repetir
  títulos o nombres que ya identifiquen claramente el contexto.
- Usa espacios compactos y regulares, sin amontonar el texto. En móvil,
  conserva áreas táctiles de al menos 44 × 44 px aunque el icono o texto
  visible sea pequeño y no tenga recuadro.
- Conserva la paleta cálida y los tokens del proyecto: tonos cacao para el
  fondo, lino para el texto y acentos cálidos para las acciones. Reutiliza
  los componentes y variables existentes en lugar de crear estilos paralelos.
- Los estados deben seguir siendo perceptibles: hover, pulsación, foco de
  teclado, selección, carga, deshabilitado y error. Se permiten cambios de
  color o fondo durante esos estados y los indicadores de selección necesarios;
  no se debe ocultar el foco para conseguir una apariencia limpia.
- Un control flotante sobre un mapa o una imagen puede conservar una superficie
  opaca para asegurar contraste. Esta excepción funcional no añade recuadros a
  las filas ni a sus acciones; por ejemplo, Abrir panel sobre el mapa de Sitios.
- Mantén nombres accesibles en las acciones iconográficas, controles semánticos
  y una distinción clara de las acciones destructivas. Quitar un recuadro no
  elimina las confirmaciones ni las protecciones existentes.

**El formulario original de crear sitio no es una referencia de este estilo.**
La referencia sigue siendo el listado limpio aprobado, no la composición
anterior de ese formulario. Los campos se adaptan mediante la regla de
formularios indicada a continuación; los diálogos conservan su superficie.
El panel inferior arrastrable es una interacción de Sitios y no se impone
como estructura para el resto de páginas.

Aplica estas reglas en las futuras creaciones y adaptaciones de listas y sus
acciones. Una vista antigua no constituye una excepción por usar otro estilo.
Tras esta definición, Ángel solicita expresamente aplicar el estilo en toda
la web, no solo en Sitios ni solo en móvil. La presentación compartida de
botones, enlaces de acción e iconos es sin recuadro ni relleno permanente,
también para las acciones de formularios. Los tonos principal, éxito y peligro
se expresan mediante texto legible sobre cada superficie, sin reutilizar un
color de texto pensado para un relleno que ya no existe. Se mantienen las
superficies y excepciones de confirmaciones/diálogos y los elementos gráficos
aprobados de estantería/mapa.

### Formularios sin recuadros

Por petición posterior de Ángel, los formularios de toda la web también usan
el estilo limpio, tanto en altas como en edición, búsquedas, cuenta y menús.
**Las únicas excepciones son Iniciar sesión y Crear cuenta**, que conservan
sus campos con recuadro; «create» se aclaró expresamente como Crear cuenta,
no como todas las pantallas de alta.

- Campos transparentes, sin marco rectangular ni esquinas redondeadas, con una
  línea inferior discreta que permite reconocer la zona editable.
- Etiquetas siempre visibles, errores junto al campo y foco perceptible;
  el estado no depende solo del color. Se mantienen límites y validaciones.
- Texto de entrada legible y controles cómodos: en móvil, entradas de16px y
  objetivos táctiles de44px. Los textareas conservan su función y redimensionado.
- Selectores con el mismo tratamiento transparente, selección explícita,
  marca lateral y Actual, manteniendo teclado, cierre y retorno de foco.
- La variante se hereda en JournalLayout mediante variables compartidas;
  el recibidor de acceso/registro conserva los valores de campos con recuadro.
  No se duplican formularios para obtener una apariencia distinta.

## Hooks y utilidades

- Los hooks extraídos viven en `resources/js/hooks`; las funciones puras,
  independientes de React, en `resources/js/utils`.
- Separa coordinación y adaptadores de entrada cuando tengan responsabilidades
  reales. En el movimiento de cajones, el coordinador posee una sola operación,
  snapshot y supresión compartida; puntero/teclado leen referencias vigentes y
  la copia visual gestiona únicamente su DOM. Re-renderizar no debe reinstalar
  listeners ni cancelar temporizadores activos. Extraer no implica duplicar estado.

- Extrae un hook cuando encapsule una responsabilidad clara de React o
  permita compartir esa lógica. El estado sencillo que solo usa un
  componente puede quedarse en él.
- Extrae la lógica reutilizada que puede funcionar sin React a una utilidad.
  Por ejemplo, listado, alta y detalle comparten `collectionUrl` para
  construir la ruta de Películas o Series.
