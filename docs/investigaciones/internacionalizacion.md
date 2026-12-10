# Investigación de arquitectura de internacionalización

10/12/2026. Épica [#98](https://github.com/elkio-studio/UsTwo/issues/98),
historia [#120](https://github.com/elkio-studio/UsTwo/issues/120).
Contrato: [spec 045](../specs/ep-08-investigacion-viabilidad-alpha/045-investigacion-internacionalizacion/spec.md).
Investigación aprobada por Ángel y cerrada documentalmente el 10/12/2026,
con auditoría final test_reviewer PASS.
Las recomendaciones de implementación se conservan como propuestas, salvo las
decisiones confirmadas expresamente. Presupuesto objetivo 0 EUR, sin credenciales,
instalaciones, migraciones ni implementación de producción.

## Resultado y alternativas

Decisiones confirmadas: selector Español/English con prioridad sobre detección
y persistencia; interfaz y sinopsis externas en el idioma seleccionado; Google
Cloud Translation NMT para sinopsis es/en ausentes en TMDB; tabla compartida de
sinopsis reutilizables entre estanterías, conservando originales. Los títulos
comerciales no se traducen literalmente y los datos personales no se alteran.
Ángel descarta implementar backend o frontend en esta historia: solo documentar.

Es viable ofrecer interfaz es-ES/en con el stack actual, preservando los datos
de usuario. Se propone **i18next + react-i18next en React, traductor nativo de
Laravel en servidor e Intl para formatos**. Los mensajes de interfaz tendrían
catálogos redactados/revisados; las sinopsis externas pueden necesitar traducción
automática mediante Google Cloud Translation, seleccionado durante la revisión
posterior para las versiones es/en ausentes. No añadir otro
framework. La selección del proveedor no autoriza dependencias, credenciales ni implementación.

| Alternativa | Coste/licencia | Ventajas | Limitaciones |
| --- | --- | --- | --- |
| i18next + react-i18next | 0 EUR, MIT; conservar avisos de licencia | Hooks React, namespaces, interpolación, plurales y fallback configurables. Motor probado aisladamente. | Dos catálogos coordinados con Laravel; versiones actuales exigen Node >=22, frente al manifiesto que permite Node 20. No se probó el adaptador React en DOM. |
| React Intl / FormatJS | 0 EUR, BSD-3-Clause según metadatos publicados | Mensajes ICU y componentes de fechas/números/plurales; buen candidato si se prioriza ICU. | Mayor cambio respecto a los mensajes actuales; catálogo y sintaxis distintos a Laravel. No probado en esta investigación. |
| Traductor Laravel y diccionario compartido por Inertia | 0 EUR, Laravel ya instalado (MIT) | Puede evitar otra dependencia de runtime; servidor controla traducciones y errores. | React necesita una capa reactiva para cambiar idioma, interpolar/pluralizar y comprobar faltantes. Exportar todo el catálogo engorda cada respuesta. No se recomienda reimplementar un motor completo. |
| Context de React + diccionarios propios + Intl | 0 EUR, sin dependencia nueva | Válido para pocos textos sencillos. | Mantenimiento propio de plurales, fallback, extracción y cobertura; el proyecto ya tiene muchos mensajes. No es la opción recomendada para toda Alpha. |

Fuentes oficiales: [hook react-i18next](https://react.i18next.com/latest/usetranslation-hook),
[fallback](https://www.i18next.com/principles/fallback),
[plurales](https://www.i18next.com/translation-function/plurals),
[React Intl](https://formatjs.github.io/docs/react-intl/),
[Laravel](https://laravel.com/php/docs/13.x/localization),
[Inertia 3 shared data](https://inertiajs.com/docs/v3/data-props/shared-data),
[Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).
Licencias: [i18next](https://github.com/i18next/i18next/blob/master/LICENSE),
[react-i18next](https://github.com/i18next/react-i18next/blob/master/LICENSE).
Metadatos consultados: [i18next 27.2.11](https://registry.npmjs.org/i18next/27.2.11),
[react-i18next 18.0.3](https://registry.npmjs.org/react-i18next/18.0.3),
[react-intl 12.2.3](https://registry.npmjs.org/react-intl/12.2.3).
No se depende de sus plataformas comerciales de gestión de traducciones.

## Estado real de UsTwo y encaje técnico

Base inspeccionada: commit `5027b42976c961078699afc083c6dec32eed6310`.

- `package.json`: React 19.3.1, Inertia 3.11.0, Vite 8.3.6, JSX; ninguna de las
  librerías comparadas instalada. Node permitido `^20.19.0 || >=22.12.0`;
  Node del equipo 22.16.0. Los peers de react-i18next 18.0.3 permiten React >=18
  e i18next >=27.0.1. TypeScript y @types/react aparecen como peers opcionales;
  no justifican migrar a TypeScript. Elegir versiones requiere aprobar mantener
  Node 20 con una versión anterior comprobada o restringir a Node 22; no hacerlo
  como efecto secundario de instalar latest.
  CI (`.github/workflows/ci-cd.yml`) y Dockerfile ya usan Node 22: se recomienda
  alinear el soporte declarado con ese entorno si Ángel lo aprueba, en lugar
  de mantener compatibilidad Node 20 no ejercitada por esos dos caminos.
- `config/app.php`: locale y fallback configurables. Ya hay
  `lang/es/validation.php`. No se lee `.env` ni se deduce su valor efectivo.
- `resources/views/app.blade.php`: `lang="es"` fijo. Debería derivarse del
  locale resuelto si se implementa. No basta con cambiar textos React.
- `HandleInertiaRequests.php` comparte identidad e invitaciones, no locale.
  Candidato para entregar el locale resuelto a React sin exponer preferencias
  privadas de otros usuarios ni catálogos enteros innecesarios.
- `resources/js/utils/feedbackMessages.js` compone sustantivos y verbos españoles.
  Internacionalizar mensajes completos con parámetros evita errores de género,
  orden y plurales; no traducir fragmentos concatenados por sustitución global.
- Servicios y validaciones contienen errores españoles literales. Usar Laravel
  para mensajes servidor y catálogos React para interfaz. No cambiar el
  pluralizador interno de Eloquent ni nombres de tablas para traducir la UI.

## Locale, detección y persistencia: propuestas

Vocabulario propuesto: idiomas de mensajes `es`/`en`; locale de presentación
`es-ES`/`en`. Inglés genérico no fija país: decidir en implementación si se
quiere formato regional explícito en-US o en-GB. No equiparar idioma, país,
moneda y zona horaria. Canonizar/validar entradas y permitir solo es/en.

Orden propuesto de resolución: **preferencia explícita persistida → negociación
inicial de Accept-Language → español**. Mapear variantes es-* a español y en-*
a inglés; respetar prioridades q del navegador, no un simple startsWith del
header entero; excluir entradas q=0. No usar IP/geolocalización ni un detector externo de pago.
Resolver en servidor antes de renderizar y entregar esa misma elección por
Inertia; navigator.languages puede orientar, pero no debe competir con PHP.
No redetectar ni sobrescribir una elección explícita en cada navegación.

| Persistencia | Qué permite | Coste y consecuencias |
| --- | --- | --- |
| Cookie de preferencia | Servidor la conoce desde la primera petición; sirve sin login | Sin migración, limitada a navegador; caducidad y alcance a definir, valor validado y cookie segura en HTTPS. Si PHP la gestiona no necesita lectura JavaScript. No contiene credenciales. |
| Campo en cuenta + cookie para invitados | Idioma por persona y entre dispositivos | Requiere decisión y migración posterior; definir precedencia al login/logout y en dispositivo compartido. No usar idioma común de estantería. |
| Sesión | Coherencia servidor/cliente sin campo de cuenta | Puede perderse al expirar; no basta si se exige preferencia duradera. |
| localStorage | Persistencia sencilla en navegador | PHP no lo ve al primer render; riesgo de parpadeo/desacuerdo y no sincroniza dispositivos. No se recomienda como única fuente. |

Recomendación para decidir: preferencia por cuenta si debe acompañar a la
persona entre dispositivos y cookie antes del login; cookie sola es la
alternativa sin cambio de cuenta si basta por navegador. No está aprobada
ninguna de las dos y debe definirse su precedencia al login/logout.
Duración de cookie y el comportamiento al compartir navegador quedan pendientes.
Si una preferencia no puede guardarse, no afirmar que quedó persistida.

## Selector y preservación de la interacción

Propuestas de UX para revisión, sin posición/diseño aprobados: selector con
etiqueta «Idioma / Language» y opciones «Español» / «English», sin banderas;
operable por teclado y con foco visible. Disponible antes y después del login,
con ubicación concreta por decidir. Actualizar idioma de documento, etiquetas
accesibles, errores y estados vacíos, no solo el menú. Un cambio explícito
debe conservar formulario sin enviar, selección y contexto; no forzar recarga
que borre trabajo. Validar en móvil y con traducciones largas. No se ha abierto
navegador ni implementado selector.

Revisión conceptual de diseño/usabilidad de solo lectura: PASS, sin bloqueos
para la investigación. Añade propuestas no aprobadas: conservar también filtros
y selección; coordinar el cambio con peticiones activas para evitar resultados
en otro idioma; no añadir «Automático» por inferencia. Para notificaciones
existentes, decidir si mantienen su texto o guardan código/parámetros para
renderizarse de nuevo; no traducir una frase ya compuesta por sustituciones.
La revisión no observó pantallas ni probó teclado, zoom o móvil.

## Fallback, formatos y conservación de contenido

- Fallback técnico probado de mensajes: inglés faltante → español. Puede
  servir como protección provisional, pero no cumple el requisito posterior
  de interfaz completa en el idioma seleccionado; comprobar cobertura de claves
  y parámetros antes de publicar para que no se active en los flujos aprobados.
  Clave ausente en ambos idiomas: detectar en controles/diagnóstico seguro, no
  mostrar silenciosamente una clave técnica como texto final. Las sinopsis
  necesitan su propia política de traducción pendiente/fallida, aún por decidir.
- Plurales por biblioteca, no añadir una s. Mensajes completos con parámetros
  controlados. Renderizar texto mediante React; nunca ejecutar HTML de usuario
  o usar dangerouslySetInnerHTML para traducir. i18next escapa interpolación
  por defecto; ajustar esa opción solo según el punto de renderizado para
  evitar doble escape, sin prometer XSS validado por esta prueba de Node.
- Fechas de calendario conservan YYYY-MM-DD sin convertirlas a instantes que
  cambien de día. Instantes conservan su zona/UTC y se presentan con zona
  explícita acordada. El idioma no cambia el momento real ni la zona del usuario.
- Intl.NumberFormat y DateTimeFormat para presentación; no guardar cadenas
  formateadas. EUR sigue siendo EUR al cambiar idioma: no convertir moneda ni
  modificar importes. Validar parseo de entradas decimales en una fase posterior;
  Number('1,5') no es una solución de localización.
- Nombres de estantería/lista, notas, reseñas, títulos manuales y puntuaciones
  permanecen iguales en BD y en intercambio de datos. No pasar contenido libre
  a t() como clave ni realizar traducción automática. Separar mensajes propios,
  metadatos externos y datos personales, respetando DT-007.
- Preferencia por usuario/navegador, no por estantería compartida. Cambiar idioma
  no cambia IDs, permisos, estado compartido, orden persistido ni valoraciones.

## Localización de APIs y datos ya guardados

| Fuente | Inspección/documentación | Recomendación pendiente |
| --- | --- | --- |
| TMDB | `Tmdb.php` fija language=es-ES. Admite idioma-país, con lagunas según campo. | Mapear es→es-ES y acordar en→en-US/en-GB. Incluir locale en claves de caché si guardan payload localizado. No reescribir fichas persistidas al alternar interfaz; tabla compartida de sinopsis ya aprobada como dirección; esquema físico y migración pendientes. |
| Geoapify | `Geoapify.php` fija lang=es y filtra términos de calle españoles/ingleses. El proveedor acepta lang. | Revisar búsqueda localizada y algoritmos sin cambiar coordenadas, país o región por idioma. La etiqueta devuelta puede tener idioma de origen si falta traducción. |
| Open Library, MangaUpdates, GCD | `ReadingCatalog.php` y la investigación de Lecturas distinguen obras, ediciones e idiomas. | No asumir un parámetro universal que traduzca títulos; idioma de edición no es traducción de interfaz. Conservar IDs y procedencia. |
| IGDB, MusicBrainz y CAA | Decisiones de spec044; las muestras no garantizan sinopsis en español, ni títulos traducidos. | Mantener metadatos originales cuando no exista traducción; portadas por edición/localización no deben cambiar silenciosamente la identidad. Música sin descripción es válida. |

Fuentes: [TMDB idiomas](https://developer.themoviedb.org/docs/languages),
[Geoapify geocoding](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/),
[investigación de Lecturas](lecturas.md), [investigación de APIs](videojuegos-musica.md).
No se hicieron peticiones autenticadas ni se usaron claves para esta tarea.
No se ha demostrado una migración multilingüe de fichas ni se autoriza.

## Pruebas aisladas del 10/12/2026

Sin archivos de aplicación, instalación de paquetes ni modificación de locks.

**P-01: motor i18next 27.2.11, Node 22.16.0.** Se consultó `/latest` del registro
npm para comparar versiones, peers, engines y licencias; se descargó en memoria
el UMD versionado `https://unpkg.com/i18next@27.2.11/dist/umd/i18next.js` y se
evaluó con node:vm, sin escribirlo en disco. No es una recomendación de cargar
código remoto en producción; producción usaría paquetes aprobados y lock.

Configuración reproducible: `createInstance().init({lng:'es-ES',
supportedLngs:['es','en'],nonExplicitSupportedLngs:true,fallbackLng:'es',resources})`.
Recursos de prueba: `save` Guardar/Save; `items_one` '{{count}} elemento/item';
`items_other` '{{count}} elementos/items'; `onlySpanish` solo en español.

| Solicitud | Idioma resuelto | save | count=1 / count=2 | Clave solo española |
| --- | --- | --- | --- | --- |
| es-ES | es | Guardar | 1 elemento / 2 elementos | Solo español |
| en-GB | en | Save | 1 item / 2 items | Solo español |
| fr-FR | es | Guardar | 1 elemento / 2 elementos | Solo español |

Asersiones de cambio de idioma, plural, fallback y comparación JSON de un
objeto de usuario antes/después: PASS. Solo demuestra que el experimento no
mutó ese objeto, no preservación de todos los flujos ni de la BD de UsTwo.

**P-02: Intl.** Valor 12345.67: es-ES `12.345,67`, en `12,345.67`.
1234.5 EUR: es-ES `1234,50 €` (espacio no separable), en `€1,234.50`.
Instante 2026-12-10T12:00:00Z, timeZone Europe/Madrid, dateStyle long:
`10 de diciembre de 2026` / `December 10, 2026`. No se convierte EUR a USD.

**P-03: Laravel Translation instalado, PHP 8.5.12.** Ejecución por stdin con
PHP -n, `require 'vendor/autoload.php'`, ArrayLoader y Translator, sin arrancar
Laravel ni leer `.env`. Mensajes es/en en memoria; setFallback('es'), setLocale
y choice('probe.items',2): Guardar/Save, 2 elementos/2 items y Solo español
como fallback. Código 0. No hay acceso a BD ni servicio desplegado.

**Límites:** sin montaje React, integración Inertia, navegador, cookie, perfil,
negociador Accept-Language ni API localizada ejecutados. Compatibilidad React
es documental por peers; React Intl no ejecutado. Antes de integrar comprobar
versiones/engines, peso real de bundles, controles de claves, idioma del primer
render y cambios sin pérdida de formulario. No hace falta contratar servicios
ni credenciales para estas verificaciones.

## Sinopsis: flujo y almacenamiento acordados

La inspección de Tmdb.php, modelos, migraciones y CollectionController muestra:

- TMDB se consulta hoy con language=es-ES y overview se guarda tal cual.
- movies y series contienen overview (text nullable), tmdb_id, space_id y
  procedencia catalog_fields/metadata_version. El detalle presenta ese overview,
  por lo que cambiar solo el locale React no transforma una sinopsis guardada.
- Cada tabla impone unique(space_id, tmdb_id): los miembros de una estantería
  comparten ficha; distintas estanterías pueden registrar la misma obra.
- Las tablas de ratings guardan notas y puntuaciones por usuario, separadamente.
- El comando ustwo:movie-metadata completa datos ausentes; no traduce sinopsis
  existentes ni resuelve la localización bilingüe.

No se consultó la BD local o desplegada. Ángel observa sinopsis inglesas sobre
 todo en obras de nicho, sin dar títulos concretos. No se diagnostica por ello
una causa única: puede faltar traducción del proveedor, haber un dato previo,
una sinopsis mal localizada o una aportación manual. No se asume que todos los
overview heredados estén en inglés.

### Flujo aprobado como dirección funcional

1. La elección explícita del usuario determina es/en; se consulta la versión
   guardada y se reutiliza antes de realizar trabajo externo.
2. Si falta, consultar el texto localizado disponible en TMDB. Sus endpoints
   /movie/{id}/translations y /tv/{id}/translations recuperan traducciones
   aportadas, no generan traducciones automáticamente.
3. Si TMDB no tiene la sinopsis de destino y existe un texto fuente válido,
   Google Cloud Translation NMT genera la versión faltante hacia español o
   inglés. No traducir un texto que ya esté en destino ni inventar una sinopsis
   si no hay texto fuente. Determinar idioma del texto; no deducirlo solo del
   país de la obra. TMDB no garantiza versiones inglesas para todo su catálogo.
4. Conservar original y traducciones por separado para reutilizarlos entre
   estanterías. Volver a alternar idioma no relanza Google para lo preparado.
5. Si cambia la fuente, revisar o invalidar la traducción asociada a esa versión.
   No reclasificar ni sobrescribir lo manual como metadato de catálogo.

### Tabla compartida elegida

Ángel aprueba una tabla limitada a sinopsis públicas de catálogo y sus versiones
por idioma, frente a duplicar overview_es/overview_en en cada ficha. No es un
catálogo completo de películas ni cambia la pertenencia de las fichas actuales.

Identidad conceptual: proveedor + tipo movie/tv + ID externo + idioma destino.
Por ejemplo, TMDB/movie/680/es y TMDB/movie/680/en son dos localizaciones de
la misma obra. Tipo es necesario porque película y serie pueden compartir un
número externo. Conservar texto, procedencia TMDB/Google, relación o huella de
la fuente y fechas es propuesta técnica; índices, versiones y columnas exactas
se definirán antes de migrar, sin considerar aprobado el esquema físico.

Un índice único evita filas duplicadas, pero no evita dos peticiones Google
simultáneas. Coordinar por obra/idioma/versión y releer el resultado antes de
traducir; no sostener transacciones SQL durante llamadas de red. ReadingCatalog
ya usa Cache::lock como antecedente, sin demostrar coordinación entre múltiples
instancias con cualquier almacén. Notas, sinopsis manuales, valoraciones y
pertenencia a estanterías no se comparten ni se exponen mediante esa tabla.

### Contrato y latencia: propuesta para la futura implementación

Un servicio interno recibiría referencia de obra, texto fuente, su idioma y
versión, y destino. Devolvería texto disponible con procedencia o un estado
pendiente/fallido. Su responsabilidad es reutilizar datos y coordinar TMDB y
Google; no hace falta crear varios adaptadores mientras solo haya un motor.

Preparar traducciones al incorporar/actualizar fichas o mediante procesamiento
controlado evita traducir colecciones completas al pulsar el selector. La lista
actual solicita título/portada y no necesita traducir todas las sinopsis.
Las traducciones guardadas no requieren otra llamada Google; una primera
traducción puede tardar o fallar. No hay medición de segundos desde Render.
Las colas locales actuales son síncronas: un proceso de fondo requeriría decidir
cómo ejecutarlo, no asumir que ya existe un worker desplegado.

Estados y propuestas revisados conceptualmente por diseño/usabilidad (PASS):
interfaz cambia sin bloquear formularios; sinopsis pendiente con estado
localizado; distinguir ausencia de traducción y fallo de proveedor; reintento
explícito, sin bucles infinitos. Descartar respuestas de un idioma anterior
si el usuario cambió entretanto. Identificar traducción automática y permitir
consultar original son propuestas, no UX aprobada. Mostrar el original durante
un fallo requiere decisión y no equivale a traducirlo al idioma solicitado.
No se han observado pantallas ni probado navegador, zoom o teclado.

## Google y alternativas para sinopsis

Google Cloud Translation NMT es el proveedor elegido para ambos destinos.
Tiene soporte es/en y API de texto; no requiere alojar modelos en Render.
Sus primeros 500.000 caracteres mensuales se cubren mediante crédito de 10 USD
según las condiciones consultadas. Requiere proyecto, autenticación y facturación
habilitada. Varios destinos suman consumo; exceder crédito puede generar cargos.
Una sinopsis hipotética de 1.000 caracteres equivale a unas 500 traducciones a
un destino dentro de ese cupo, sin medir otros consumos ni tamaños reales.

**Coste cero condicionado, no garantizado:** definir y comprobar un límite
preventivo de consumo y la respuesta al agotarlo antes de habilitar el servicio.
Una alerta de presupuesto no sustituye un límite. No se han creado cuentas,
activado facturación, usado claves ni medido calidad/latencia de la API. Es un
impedimento documentado admisible en la investigación, no una integración probada.

| Alternativa evaluada | Utilidad | Límite frente a Google elegido |
| --- | --- | --- |
| Traducciones de TMDB | Primera fuente cuando existen | No genera sinopsis faltantes; requiere autenticación para comprobar fichas concretas. |
| DeepL API Developer | API de traducción alojada | La ayuda actual indica un millón de caracteres total sin renovación; el antiguo API Free mensual no está disponible para nuevas altas. |
| LibreTranslate / Argos propio | Motor abierto y ejecución sin clave externa obligatoria | Instalación, modelos, CPU/RAM y mantenimiento; despliegue no probado. LibreTranslate AGPL-3.0, licencias de modelos por revisar. El alojamiento oficial de LibreTranslate requiere comprar clave. |
| Translator API del navegador | Modelo local al dispositivo | Disponibilidad según navegador/dispositivo y descarga; no garantiza todos los móviles/navegadores. No se ha probado. |
| Traducciones preparadas/revisadas manualmente | Sin llamada externa en cada visita | Trabajo editorial para cada texto nuevo; no es automatización universal. |

Fuentes oficiales consultadas el 10/12/2026:
[TMDB traducciones de películas](https://developer.themoviedb.org/reference/movie-translations),
[series](https://developer.themoviedb.org/reference/tv-series-translations),
[idiomas Google](https://docs.cloud.google.com/translate/docs/languages),
[precios](https://cloud.google.com/products/translate/pricing),
[activación](https://docs.cloud.google.com/translate/docs/setup),
[planes DeepL](https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-plans),
[LibreTranslate](https://docs.libretranslate.com/),
[FAQ](https://docs.libretranslate.com/guides/faq/),
[instalación](https://docs.libretranslate.com/guides/installation/),
[Translator API](https://developer.chrome.com/docs/ai/translator-api),
[disponibilidad](https://developer.chrome.com/docs/modern-web-guidance/guides/built-in-ai/translator).
No se recurrirá a endpoints no oficiales de Google Traductor ni se considera
un mirror comunitario una garantía de servicio gratuito permanente.

## Títulos comerciales: regla confirmada y propuesta

Confirmado: no traducir títulos literalmente con Google ni modificar títulos
manuales. Propuesta pendiente: título localizado que registre TMDB para España;
si no existe, original u otro oficial disponible. Los aliases requieren atender
territorio/tipo, no elegir el primero sin criterio; un título idéntico al inglés
puede ser el nombre comercial español correcto. Algunas obras no tienen título
de distribución en España. Ayudar a buscar por aliases y año no crea otra obra.

Fuentes: [detalle y locale por defecto](https://developer.themoviedb.org/reference/movie-details),
[títulos alternativos de películas](https://developer.themoviedb.org/reference/movie-alternative-titles),
[series](https://developer.themoviedb.org/reference/tv-series-alternative-titles).
El default en-US del endpoint no significa original inglés para todas las obras.
No hay cobertura real medida de títulos de nicho en esta investigación.

## Recomendaciones pendientes antes de implementar

| Decisión | Recomendación no aprobada | Alternativa o límite |
| --- | --- | --- |
| Librería y versiones/engines | i18next + react-i18next, Laravel e Intl; alinear a Node22 ya usado en CI/Docker | Mantener Node20 requiere probar versiones anteriores compatibles. |
| Recordar idioma | Cuenta entre dispositivos y cookie antes del login | Cookie sola si basta por navegador; definir precedencia al login/logout. El selector siempre manda. |
| Detección inicial | Solo al no haber elección, Accept-Language y español por defecto | Español fijo hasta selección; no elegir por ubicación ni sobrescribir selección explícita. |
| Región inglesa | en-US para formatos/APIs, es-ES para español | en-GB es alternativa; idioma no cambia EUR ni zona horaria. |
| Títulos faltantes | Título español del proveedor, original/oficial disponible si falta | Nunca generar título comercial mediante traducción literal. |
| Fallo/agotamiento de traducción | Conservar textos guardados, aviso localizado/reintento y freno preventivo de consumo | Original identificado durante fallo requiere decisión; no prometer traducción completa ni activar costes automáticamente. |

Estas recomendaciones pueden trasladarse a la especificación de implementación
sin impedir entregar el estudio. Sí están aprobados el requisito bilingüe,
Google para faltantes es/en y la dirección de tabla compartida (DT-009); no se
considera aprobada la arquitectura completa ni los detalles de infraestructura.

## Evidencia, límites y separación de historias

CA-01: comparativa y fuentes oficiales. CA-02: selector, persistencia, fallback
y formatos propuestos con revisión conceptual. CA-03: P-01–P-03 y límites
expresos. CA-04: inventario del código, APIs y preservación de datos. CA-05:
comparativa de traducción, Google elegido y requisitos/impedimentos registrados.

No hay backend ni frontend implementado, migraciones, cambios de datos, paquetes
instalados, servicios activados o credenciales usadas. Ángel descarta iniciar
backend en esta US de investigación: tablas, servicio y pruebas de integración
corresponderán a otra historia/especificación autorizada. No se crean ahora
plan.md ni tasks.md, ni se afirma que la futura fase sea solo dibujar un botón.
La integración completa y accesibilidad deberán verificarse al implementar.

La investigación puede entregarse con recomendaciones pendientes de decisión
para esa fase y con el impedimento explícito de API sin probar. No afirmar
viabilidad universal a 0 EUR: está condicionada a límites de consumo. La spec
completa está cerrada con aprobación de Ángel y auditoría final PASS, con
recomendaciones de implementación aún por decidir. Hora, tramos y dictamen
final se registran en la spec 045; no se autoriza código ni publicación.
