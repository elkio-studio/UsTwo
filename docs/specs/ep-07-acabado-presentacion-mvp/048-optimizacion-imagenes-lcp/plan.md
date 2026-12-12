---
spec: "048"
status: approved
---

# Plan técnico — 048

## Resumen

Optimizar la entrega de imágenes propias y portadas externas conservando la
interfaz. Identificar primero el LCP de la estantería autenticada y separar
coste de servidor, recursos y renderizado. No atribuir el problema a Render
ni prometer el umbral sin medir. Spec aprobada por Ángel; este plan requiere
su propia aprobación y una solicitud posterior de implementación.

## Componentes afectados

- `resources/images/estanteria/`: imágenes y variantes generadas, conservando
  respaldos y la geometría de cada recurso.
- `resources/js/pages/Dashboard/{Shelf,ShelfSlot,WishBox,ReadingSpines,GlobeSurface}/`:
  selección de fondos, imágenes, recortes y texturas.
- `resources/js/components/CollectionPoster/` y consumidores de Películas y
  Series: variantes TMDB según búsqueda, tarjeta y ficha.
- `resources/js/pages/Readings/{ReadingCover,ReadingSearchResults,ReadingsView,ReadingInformation}/`
  y, solo si hace falta seleccionar campos ya devueltos, `app/Services/ReadingCatalog.php`.
- `resources/js/pages/Credits/` si su imagen necesita completar dimensiones.
- Entrada `resources/js/app.jsx`, importaciones de Dashboard y estilos de carga
  únicamente si el waterfall demuestra que retrasan el primer pintado.
- `resources/views/app.blade.php`: descubrimiento anticipado del fondo LCP
  mediante preload por orientación, limitado a la estantería activa.
- Pruebas existentes `tests/Feature/ReadingsTest.php`, `CatalogMetadataTest.php`,
  `DrawerMovementTest.php` y `tests/Frontend/`, según el código finalmente afectado.

Confirmar rutas existentes antes de editar. No reformar componentes ajenos.

## Contratos, datos e interfaces

- Sin migraciones, cambios de permisos, datos guardados, credenciales ni `.env`.
- TMDB: conservar `path`, título y estado sin portada. Seleccionar tamaños
  documentados con `srcset` y `sizes` ajustados al CSS real, incluyendo DPR y
  expansión visual de tarjetas. No sustituir extensiones para inventar formatos.
- Open Library: S/M/L por contexto; conservar host, identificador y query,
  incluido `default=false`. No usar descriptores de ancho ficticios.
- MangaUpdates/Comic Vine: elegir solo URLs realmente devueltas por API y
  verificadas. No construir variantes mediante sustituciones especulativas.
  Si no hay variante segura, conservar URL actual y documentar el límite.
- Mantener selección de presentación fuera de persistencia. Si un consumidor
  requiere variantes adicionales, añadir solo props internas opcionales con
  comportamiento compatible. No introducir peticiones de catálogo por render.
  Antes de ampliar un contrato de respuesta o persistencia, volver a decisión
  humana; no hacerlo como efecto secundario de esta optimización.
- Respaldo ante variante fallida sin bucles, con reinicio de estado al cambiar
  obra/URL. Conservar placeholders y URLs desconocidas sin reescribirlas.
- Propias: AVIF/WebP y respaldo JPG opaco/PNG con alfa generado desde fuentes
  actuales; no llamarlo original recuperado. Mantener SVG/ICO, PNG Apple y JPEG
  Open Graph. Sin nuevas dependencias, servicio de conversión ni proxy.

## Fases de implementación

Precondición común: revisión previa de diseño/usabilidad sobre este plan y
sus tareas por un subagente de solo lectura, revisión plan_reviewer, aprobación
humana del plan y solicitud expresa de implementación. Registrar los resultados
antes de ejecutar T-04/T-06/T-07/T-08; no sustituir ese contraste previo por la
revisión visual final de T-09.

1. **Baseline y condiciones.** Tras devolución explícita del control del navegador
   por Ángel, medir carga directa autenticada con el perfil exacto de la spec.
   No usar Brave ni copiar cookies. Usar build de producción local y los procesos
   existentes/documentados, sin medir Vite dev como producción. Registrar commit,
   configuración efectiva, caché, datos representativos sin datos personales y
   backend local; no confundirlo con Render/main antiguo o Supabase desplegado.
   Obtener diez muestras, elemento LCP, TTFB, FCP, waterfall y tiempo de ejecución.
   Medir aparte la transición tras login si se necesita explicar esa demora.
2. **Dimensiones y candidatos.** Medir tamaños CSS y DPR en móvil aprobado y en
   escritorio horizontal, incluidos hover, recortes y orientación. Mantener
   la mayor fuente disponible para pantallas grandes; no deducir un máximo
   universal de viewport ni ampliar fuentes artificialmente. Comparar candidatos
   al tamaño visible y documentar selección por bytes, nitidez y decodificación.
3. **Entrega de imágenes propias.** Generar únicamente variantes útiles con
   herramientas ya disponibles. Usar `picture` para imágenes y fallback de CSS
   con `image-set` donde proceda, dejando una declaración de respaldo compatible.
   Añadir dimensiones conocidas o reservar la proporción. Conservar alfa,
   máscaras, encuadres y efectos de lomos/Deseos. Para texturas de canvas,
   conservar lectura de píxeles y respaldo de carga sin contaminar el canvas.
   No diferir imágenes visibles de estantería ni el recurso LCP identificado.
4. **Portadas externas.** Verificar campos, formatos y dimensiones reales de
   los proveedores sin descargar masivamente ni usar credenciales en evidencias.
   Ajustar variantes por contexto, conservar reserva 2:3/object-fit y errores.
   Carga inmediata en portada visible crítica, lazy fuera de vista; sin marcar
   todas como prioritarias. Mantener el comportamiento vigente si no existe
   una variante segura. No certificar LCP de Dashboard mediante mejoras de fichas.
5. **Camino crítico.** Según baseline, corregir descubrimiento/prioridad del
   recurso LCP, evitando solicitudes duplicadas por formato u orientación.
   Verificar que fuentes actuales de sistema no bloquean texto. Ajustar solo
   importaciones/ejecución local cuya demora esté acreditada. Sin SSR,
   dependencias, cambios de hosting ni refactors estructurales. Si el cuello
   requiere infraestructura, datos o arquitectura, registrar diagnóstico y
   propuesta para decisión humana, sin ampliar este plan.
6. **Verificación y cierre.** Build, pruebas proporcionales, revisión visual y
   repeticiones bajo las mismas condiciones. Publicar evidencias en artefactos
   existentes y solicitar revisión final de solo lectura. No cerrar criterios
   no comprobados ni declarar el objetivo cumplido ante impedimentos.

El login o la falta de capacidad de throttling bloquean la medición dependiente,
no el inventario ni pruebas aisladas de variantes. No realizar cambios de
prioridad del supuesto LCP sin identificarlo. Si el perfil no puede reproducirse,
registrar limitación y mantener pendiente CA-01/CA-07, sin sustituir el ensayo.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Diez muestras autenticadas, perfil exacto de spec, LCP con elemento/URL y estado de caché; resultados individuales y medianas separadas. |
| CA-02 | TTFB/waterfall/CPU y separación de carga directa, navegación Inertia, Vite, SQLite y despliegue antiguo. Anotar hipótesis no demostradas. |
| CA-03 | Decodificar recursos generados y comprobar formato/dimensiones/alfa; forzar selección de JPG/PNG para imágenes y fondos, además del formato moderno. |
| CA-04 | Inspeccionar espacio reservado y recursos solicitados en vistas iniciales y tras scroll; recurso LCP sin lazy, variantes adecuadas por tamaño/DPR. |
| CA-05 | Comparar móvil/escritorio, hover, recortes, canvas/globo, mapa, movimiento de cajones, teclado/foco y movimiento reducido. Comprobar 404, sin portada, URL desconocida y cambio de ficha. |
| CA-06 | Recontar exactamente resources/images y public excluyendo build/dependencias/temporales, con desglose de formatos y respaldos; comparar también transferencia seleccionada. No vender aumento de disco como ahorro. |
| CA-07 | Comparar ambas medianas con <2,5 s conforme a spec; indicar si solo aplica al laboratorio local y cualquier impedimento. Sin afirmar p75 real ni resultado remoto. |

Comandos reales: `npm.cmd run build`; `node --test tests/Frontend/*.test.js`;
PHP8.5 con configuración y extensiones locales documentadas para ejecutar
`vendor/bin/phpunit`. Seleccionar pruebas PHP afectadas; ampliar solo ante
fallos o riesgos nuevos. Usar SQLite de pruebas, nunca datos de despliegue.
Si se extrae lógica de selección no trivial, añadir pruebas de proveedor
desconocido, parámetros, variante ausente y errores; no crear tests que solo
repitan JSX ni instalar un framework de pruebas nuevo.

Revisión de diseño/usabilidad y `test_reviewer` son de solo lectura; el agente
principal conserva todas las escrituras. No ejecutar el CI ni consultarlo.

## Documentación

Actualizar spec048 con medidas, tablas antes/después, decisiones técnicas
locales, límites y evidencias; tasks con resultados reales y MEMORY con estado.
No generar un informe paralelo ni guardar capturas con información privada.
Registrar cierre y tiempo trabajado por tramos, descontando silencios de al
menos quince minutos conforme al proceso; no inventar horas ausentes.

## Despliegue y compatibilidad

Sin despliegue, commit, push ni merge en este plan. Cada autorización Git es
independiente. El CI lo comprueba Ángel. La sincronización documental con
documentation corresponde a una integración posterior autorizada, conservando
branding según el proceso. Las mediciones definitivas de hosting actualizado
se repetirán cuando exista despliegue autorizado; no usar el main antiguo.

## Riesgos y medidas

- Respaldos aumentan disco: contabilizar todos, sin ocultar el coste.
- Compresión borra detalle o alfa: comparación visual en contexto antes de aceptar.
- Tamaños insuficientes en DPR alto/hover: validar la variante elegida y mantener fuente mayor.
- Mayor coste de decodificación: comprobar tiempos, no elegir solo por bytes.
- Latencia externa, permisos o campos ausentes: conservar portada funcional y documentar límites.
- Arranque o BD lentos: medir por separado; no resolver mediante caché pública autenticada.
- Herramientas/perfil o login no disponibles: evidencia de impedimento, sin eludir autenticación.

## Revisiones y estado

- Revisión previa de diseño/usabilidad del plan y las tareas: **PASS**, sin
  bloqueos. Confirma dirección conservadora, fallback verificable, variantes
  seguras y cobertura de teclado/gestos/canvas/movimiento reducido.
- Revisión plan_reviewer: **PASS**, sin bloqueos; CA-01 a CA-07 cubiertos.
- Plan y tareas aprobados expresamente por Ángel al solicitar iniciar la
  implementación. Las tareas mantienen pending hasta comprobar resultados.
