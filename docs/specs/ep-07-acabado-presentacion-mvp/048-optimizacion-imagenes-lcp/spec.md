---
id: "048"
title: "Optimización de imágenes y diagnóstico del LCP de la estantería"
status: approved
---

# 048 — Optimización de imágenes y diagnóstico del LCP de la estantería

Rama autorizada: `feat/auditoria-web-doce-puntos`, base `7c28c92b`.
Inicio de especificación: **2026-12-11 12:39:38 CET, Europe/Madrid,
UTC+01:00**, lectura del reloj al crear el artefacto; no confundir con el
inicio de toda la auditoría ni con tiempo de trabajo medido.
Cierre y tramos pendientes. Esta spec agrupa los dos puntos relacionados de la
auditoría: LCP y recursos gráficos, sin definir los otros diez puntos.

## Problema y objetivo

Ángel quiere LCP móvil inferior a 2,5 s en la estantería después de iniciar
sesión, explicar las primeras peticiones de unos 2–2,5 s y optimizar las imágenes
con formatos modernos, respaldo JPG/PNG, dimensiones y carga diferida adecuada.
Preservar diseño, datos, privacidad, navegación y gestos actuales.

## Alcance incluido

- Identificar elemento LCP en carga directa autenticada; separar esa métrica de
  la transición Inertia tras login y del tiempo de respuesta del servidor.
- Comparar HTML/TTFB, recursos, carga/ejecución y renderizado con build de
  producción. El Vite de desarrollo no acredita el objetivo de producción.
- Inventariar imágenes propias, medir dimensiones renderizadas y DPR, preparar
  formatos/variantes y preservar proporciones, transparencias y recortes.
- Selección de formato con picture para imágenes y fallback de fondos CSS;
  width/height o reserva de relación de aspecto verificable sin inventar
  dimensiones naturales de imágenes remotas.
- Lazy loading únicamente fuera de la vista inicial; prioridad de la imagen
  crítica solo tras identificarla. No aplicar loading a fondos CSS.
- Medir bytes antes/después, incluyendo variantes y respaldos, y distinguir
  peso de carpeta de transferencia de la variante seleccionada.
- Portadas externas: usar los tamaños ofrecidos por cada proveedor y lazy
  loading donde corresponda, decisión expresa de Ángel. Sin conversión,
  almacenamiento de imágenes ni proxy en nuestro servidor. No cambiar las
  portadas o metadatos guardados por el usuario para ajustar su presentación.

## Alcance excluido

Despliegue, consulta del CI, cambios de hosting/plan, SSR, dependencias nuevas,
caché pública de contenido autenticado, modificación de .env o datos de uso.
No descargar ni almacenar el catálogo externo ni introducir un servicio
de transformación de portadas: Ángel descarta esa opción en esta tarea.
Conservar SVG/ICO de favicon, PNG Apple y JPEG Open Graph por compatibilidad.

## Actores, flujo y errores

Ángel proporciona acceso manual a su sesión para medir y aprueba fases SDD.
El agente mide, propone e implementa solo tras las aprobaciones. Revisores de
solo lectura no modifican archivos ni toman decisiones.

1. Abrir la estantería autenticada y obtener baseline de carga directa móvil.
2. Separar causas de servidor, imágenes y JavaScript; presentar plan verificable.
3. Generar candidatos fuera de producción y comparar calidad/tamaños efectivos.
4. Implementar lo aprobado, probar formato alternativo y controles existentes.
5. Repetir medición en condiciones iguales y documentar límites/remanentes.

Si una imagen no admite el formato preferido, usar su respaldo. Preservar el
tratamiento actual de error de portadas externas. No dejar cajas vacías,
saltos de layout ni imágenes prioritarias ocultas detrás de lazy loading.

## Evidencia inicial y límites

Inventario de fuentes, sin public/build, dependencias, .git ni temporales:

- `resources/images`: **1.742.112 bytes**, incluidos once WebP de estantería
  (**1.741.476 bytes**) y el SVG fuente de Open Graph (636 bytes).
- Imágenes de `public`, excluyendo build: **36.849 bytes**.
- Total de imágenes propias de ambas ubicaciones: **1.778.961 bytes**.
- Fondos: horizontal1440×810/58.764B y vertical900×1200/46.606B. Lomos
  1774×887/416.408–534.200B; Deseos900×620/172.222B.
- No hay originales JPG/PNG de las imágenes de estantería en el repositorio.
  Un respaldo generado parte del WebP existente: no llamarlo original sin pérdida.
- Fuentes actuales system-ui/Georgia; sin descarga externa de fuente detectada.

Prueba aislada en carpeta temporal, sin sustituir fuentes: AVIF calidad65 a
dimensiones originales suma **1.050.888 bytes** frente a1.741.476B de WebP.
Los respaldos PNG con alfa/JPEG opacos suman **8.665.711 bytes**. Esto no es un
resultado implementado ni una calidad aprobada: demuestra que añadir formatos
puede aumentar el peso de disco aunque reduzca la transferencia del navegador.
No fijar resolución final mediante un factor arbitrario; los layouts actuales
responden a contenedores/orientación y no tienen un máximo universal de viewport.

Muestras puntuales de red anónima: Render raíz con redirección total0,71s;
acceso caliente0,30s; SVG0,10s. No son peticiones autenticadas ni prueba de cold
start. Ángel aclara que Render sirve main antiguo; no representa dev actual.
El resultado de LCP de acceso público no es el LCP de estantería y no se usa
para validar este objetivo. Render Free puede dormir tras inactividad; no
atribuirle la demora descrita sin evidencia.
[LCP y desglose](https://web.dev/articles/optimize-lcp),
[límites Render](https://render.com/docs/free).

Ángel completó el login manual y devolvió el control; hubo observación de la
estantería autenticada. Tras una pausa prolongada, la sesión caducó. Recuperar
acceso manual antes de continuar las verificaciones privadas. No usar Brave
ni extraer/reutilizar cookies, credenciales o perfiles para evitar ese paso.

## Criterios de aceptación

### Perfil móvil de medición

Ángel confirma expresamente este perfil en el chat: viewport **390 × 844 CSS
px**, **DPR 3**, conexión **4G simulada**, **CPU ×4** y **cinco cargas frías y
cinco calientes**. Se mantiene la sesión autenticada y se mide carga directa
de la estantería con build de producción, no la transición Inertia del login.

Para reproducir «4G», se fija la configuración técnica de laboratorio en
**1,6 Mbit/s de descarga, 750 kbit/s de subida y 150 ms de latencia añadida**.
Registrar herramienta/versión y si el ajuste es aplicado o simulado; mantener
exactamente los mismos parámetros antes y después. No representa todas las
redes 4G reales ni garantiza equivalencia entre motores de medición.

Fría significa caché HTTP del navegador vacía o deshabilitada para esa carga;
caliente significa caché habilitada y previamente poblada. No borrar cookies
de sesión ni datos de usuario. Documentar aparte caché del servidor y arranque
del hosting; no confundirlos con caché del navegador.

Informar las diez muestras individuales y **mediana por grupo**, sin mezclar
frías con calientes. Para CA-07, comparar cada mediana con **LCP < 2,5 s**;
solo declarar alcanzado el objetivo de laboratorio cuando ambas lo cumplan.
Esto no acredita el percentil 75 de usuarios reales ni una mejora de dev
desplegado si solo se ha medido localmente. Registrar también valores extremos.
Si la herramienta no permite el perfil acordado, documentar el impedimento y
no certificar el objetivo con una prueba diferente.

- **CA-01:** identificar LCP con elemento/URL y registrar perfil móvil, viewport,
  DPR, caché, red/CPU, build, ruta y datos representativos, sin publicar datos
  personales. Repetir varias cargas comparables y separar carga fría/caliente.
- **CA-02:** medir TTFB y waterfall autenticados; no presentar local/SQLite,
  Vite o main antiguo como rendimiento de dev desplegado con Supabase.
- **CA-03:** variantes modernas y respaldo JPG/PNG correctos para imágenes
  propias, preservando alfa y geometría. No declarar originales inexistentes.
- **CA-04:** dimensiones/reserva de espacio comprobadas y lazy solo fuera de
  vista; la imagen LCP, si la hay, no tiene lazy y su prioridad está justificada.
- **CA-05:** mantener ambos layouts, recortes/animaciones, mapa, foco, gestos y
  movimiento reducido; comprobar la rama de fallback, no solo el navegador moderno.
- **CA-06:** informar peso total antes/después con misma población de archivos,
  desglose de variantes/respaldos y bytes transferidos reales. Si el directorio
  aumenta, decirlo; no contabilizar solo AVIF como ahorro total.
- **CA-07:** contrastar objetivo2,5s en condiciones acordadas; si infraestructura
  o medición impiden certificarlo, registrar el impedimento sin declarar éxito.

## Decisiones confirmadas y pendientes

Ángel autoriza auditar y mejorar estos puntos dentro de la rama común. Quiere
formatos modernos con respaldo JPG/PNG. Se conserva el diseño existente.
Ángel elige tamaños nativos de proveedores y lazy loading para portadas, sin
servicio de conversión propio. Esto resuelve la decisión de alcance remoto;
no presupone aprobación global de esta spec ni de un plan de implementación.

### Portadas remotas: diagnóstico y propuesta verificable

| Proveedor actual | Estado observado en código | Dirección propuesta |
| --- | --- | --- |
| TMDB, películas/series | CollectionPoster solicita w342 por defecto, w185 en búsqueda y w500 en ficha; buscador muestra 2,5rem. | srcset/sizes por contexto, usando tamaños confirmados de TMDB. El navegador elige según ancho y DPR. |
| Open Library, libros | ReadingCatalog genera URL -M; API ofrece S/M/L sin ancho fijo universal. | Elegir variante por contexto y conservar identificador/query. No atribuir descriptores de ancho ficticios a S/M/L. |
| MangaUpdates, manga | Búsqueda usa thumb con respaldo original; ficha prioriza original. | Reutilizar URLs devueltas por API y comprobar si thumb cubre el tamaño mostrado; no inventar rutas de redimensionado. |
| Comic Vine, cómics | Búsquedas/ficha usan original_url. | Comprobar variantes devueltas y preferir la adecuada; mantener respaldo si falta. No fabricar URLs a partir de patrones sin verificar. |

CollectionPoster ya reserva relación 2:3 y dimensiones342×513; ReadingCover
reserva 2:3 mediante CSS. Las fichas usan eager; listados y buscadores usan
lazy. La selección final debe mantener carga inmediata para la portada visible
crítica y diferida fuera de vista, sin convertir todas las portadas en recursos
de prioridad alta. No cambiar proporciones, object-fit ni el estado sin portada.
URLs desconocidas se conservan; una variante fallida no debe provocar bucles
de reintentos. No hacer peticiones extra al catálogo por cada renderizado.

Fuentes oficiales: [TMDB imágenes](https://developer.themoviedb.org/docs/image-basics),
[Open Library Covers](https://openlibrary.org/dev/docs/api/covers),
[MangaUpdates API](https://api.mangaupdates.com/),
[Comic Vine API](https://comicvine.gamespot.com/api/).
Las dos primeras confirman las variantes de tamaño descritas. La documentación
detallada de MangaUpdates/Comic Vine no fue accesible mediante la herramienta
web en esta consulta: validar campos/dimensiones con respuesta real antes de
depender de ellos. El código local acredita qué campos consume hoy, no todos
los tamaños disponibles. No prometer WebP/AVIF si el proveedor no lo entrega.

Pendientes de ejecución: ensayo autenticado con el perfil acordado; resoluciones y
calidad tras observar la vista y validar variantes de proveedores. La carpeta puede crecer por los respaldos;
el objetivo de red debe evaluarse por la variante descargada.

## Revisiones y estado

Revisión conceptual de diseño: PASS para preparar alternativas, sin afirmar
LCP inferior a2,5s ni autorizar resoluciones máximas. Recomienda preservar
proporciones, alfa, anclajes y recortes; evitar preloads duplicados por orientación.
Revisiones anteriores spec_reviewer: **BLOCKED** por alcance remoto y contrato
de medición incompletos. Ángel ha confirmado después ambos puntos. Se concreta
el protocolo reproducible y el criterio de laboratorio en esta versión.
Nueva revisión spec_reviewer: **PASS**, sin bloqueos para aprobación humana.
El login manual, las variantes finales y la medición son
trabajo pendiente de ejecución, no decisiones de alcance sin resolver.
Especificación aprobada expresamente por Ángel en el chat al solicitar el plan
y las tareas. Esta aprobación permite planificar; no autoriza implementación.
El inventario y los candidatos de la fase de definición se prepararon fuera
de la aplicación antes de autorizar implementación.

## Ejecución y evidencias parciales

Ángel aprobó posteriormente el plan y las tareas y solicitó implementar. Plan
approved, tareas in_progress; no cerrar esta spec hasta resolver/verificar los
criterios pendientes.

### Cambios realizados

- Variantes WebP de cajón192/384, globo160/320, caja256/512 y tarjeta125/250,
  con fuentes mayores conservadas. Tarjeta siempre5:4; lomos móviles640×320
  conservan2:1, alfa y recortes porcentuales. Selección de imágenes mediante
  srcset/sizes y CSS para orientación/contexto; sin lazy en la escena visible.
- AVIF en fondos horizontal/vertical, frente de roble y texturas opacas;
  WebP y JPG/PNG de respaldo. Se descartó AVIF con alfa: calidad65 cambiaba
  el canal alfa (hasta24 niveles) y calidad100 resultaba mayor que WebP.
  Las seis imágenes transparentes mayores conservan el WebP existente;
  sus PNG completos son idénticos píxel a píxel al WebP decodificado.
- Fondos con respaldo explícito y image-set dentro de @supports. Textura
  canvas con reintentos acotados AVIF → WebP → JPEG y limpieza de handlers.
- El LCP observado es el fondo vertical del pseudoelemento de la escena,
  asociado a DIV.scene, área202.800px² en390×844. Preload AVIF de prioridad
  alta por orientación, solo en HTML de estantería activa; sin preload en
  acceso, selector de estanterías ni listas. Sin preloads duplicados de formatos.
- TMDB ofrece srcset92/154/185/342/500/780 y sizes por contexto; conserva
  respaldo al tamaño anterior y placeholder tras fallo. Open Library M para
  tarjetas y L en ficha; query conservada. Estado de error reiniciado al
  cambiar recurso, sin reescribir datos guardados.
- MangaUpdates ya utiliza thumb en búsqueda. Comic Vine ofrece variantes,
  pero las páginas existentes reciben solo cover_url: se conserva su URL
  original donde no se conoce una variante concreta. No deducir todas las
  variantes a partir de un único par ni ampliar contratos/persistencia aquí.

### Verificación realizada

- API real TMDB /configuration: HTTP200 y tamaños92,154,185,342,500,780,original.
  MangaUpdates búsqueda: HTTP200, campos original y thumb; muestra284×400/
  188.390B frente a107×150/31.283B. No usar thumb para fichas grandes sin
  acreditar su calidad efectiva.
- Comic Vine: HTTP200, campos de variantes; en una muestra original435×607/
  590.955B, medium435×607/492.817B y small458×640/507.456B. El nombre no
  garantiza menor tamaño. Open Library S/M/L se verificaron con HTTP200;
  categorías de tamaño, no anchos universales.
- IAB autenticado,390×844, DPR1 real, sin throttling ni control de caché:
  captura antes/después conservaba composición y geometría. Cajón visible
 111,94×66,03px; globo40,86×62,02px; caja73,95×50,94px. Variantes pequeñas
  seleccionadas y caja de portada reservada. Lista TMDB:114px CSS selecciona
  w154, loading lazy. Fixture aislado:112×168, ficha TMDB eager/w154 y libro
  eager/L;404 muestra placeholders, volver a obra válida recupera ambas imágenes
  y mantiene112×168. Fixture sin usuarios/datos guardados, fuera de fuentes.
- Fixture de textura: fallos HTTP404 forzados para AVIF y WebP, JPEG HTTP200,
  canvas192×192 llega a opacidad1. Se comprueba fallback por error; no se
  presenta como prueba de un navegador antiguo ni como comparación de calidad.
- `node --test tests/Frontend/*.test.js`:50 pruebas correctas tras corrección
  de la selección de URLs. PHP8.5/PDO SQLite, `vendor/bin/phpunit --filter
  'MvpTest|ReadingsTest|CatalogMetadataTest|DrawerMovementTest|EntryPointsTest'`:
  52 pruebas,1.742 aserciones correctas, incluyendo alcance de preloads.
  `npm.cmd run build` correcto. No consultar CI.

### Peso y límites de las mediciones

| Imágenes propias, sin build/temporales | Antes, bytes | Ahora, bytes |
| --- | ---: | ---: |
| resources/images | 1.742.112 | 11.750.567 |
| public, sin build | 36.849 | 36.849 |
| Total | 1.778.961 | 11.787.416 |

El aumento de10.008.455B incluye todos los respaldos y variantes; no es una
reducción del directorio. En resources/images: WebP2.110.438B, AVIF244.630B,
PNG8.843.226B, JPEG551.637B y SVG636B. El PNG pesa sobre todo por los lomos
transparentes. Se conservan las fuentes mayores para escritorio.

Una observación de red móvil local seleccionó unos242KB de imágenes frente
a1,12MB de la build base7c28c92b. Es transferencia de variantes, no peso de
carpeta ni medida certificada final; verificar de nuevo tras los últimos ajustes.
No contar dos veces la caja usada en frente/dorso: el navegador reutiliza URL.

Se utilizó build base en snapshot temporal de HEAD y build actual con backend
local idéntico. Router/sonda de PerformanceObserver solo en TEMP y assets
ignorados public/build; no hay instrumentación ni endpoints nuevos de producción.
Muestras puntuales sin control: base LCP5.488ms/TTFB105,3ms, primera optimizada
LCP1.736ms/TTFB64,2ms; tras preload LCP484ms/TTFB179,4ms. Son observaciones
aisladas, afectadas por renderizado/estado de IAB: **no una comparación válida
para acreditar el objetivo ni una mediana del protocolo**. El fondo tras preload
se descubrió194,6ms desde navegación, frente a357,9ms en la muestra base;
la latencia de servidor y el ritmo de pintado se separan de los bytes de imagen.

Impedimento concreto: IAB expone viewport pero no emulación DPR, throttling de
red/CPU ni control de caché. Su evaluate es de lectura DOM y no expone
performance; se observó LCP con sonda temporal de la aplicación local. El
perfil acordado DPR3/4G/CPU×4 y cinco cargas frías/cinco calientes **no se ha
podido reproducir**. No certificar LCP<2,5s, p75 real, Supabase ni Render.
Fuentes de sistema sin descarga externa; sin evidencia para un refactor de JS
o cambios de infraestructura. Validación de escritorio, fallback gráfico,
interacciones y revisión final pendientes; CA-01/CA-02/CA-05/CA-07 incompletos.
