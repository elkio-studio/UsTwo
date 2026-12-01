---
id: "041"
title: "Crear avisos reutilizables y unificar los mensajes de UsTwo"
status: completed
---

# 041 — Crear avisos reutilizables y unificar los mensajes de UsTwo

**GitHub Projects: `20` h estimadas.**

Inicio: 30/11/2026, 18:18 CET.
Fin: 01/12/2026, 14:09 CET.

US [#55](https://github.com/elkio-studio/UsTwo/issues/55),
épica [EP-05 #27](https://github.com/elkio-studio/UsTwo/issues/27).
Rama: feat/avisos-reutilizables, desde dev 824e97d.
Sprint 3 es una previsión de cierre; no implica asignación ni estimación técnica.
Referencias: [039](../039-confirmar-invitaciones/spec.md) y
[040](../040-confirmaciones-eliminacion/spec.md).

## Problema y objetivo

Las entregas #53/#54 ya comparten NoticeStack, NoticeStackProvider, relojes y
presentación, pero su comunicación de resultados sigue acotada a invitaciones
y acciones de pertenencia. Otros dominios conservan mensajes locales o no
comunican el éxito. La retirada de invitaciones pendientes no muestra resultado.

Ángel amplía expresamente #55 a todos los dominios actuales de la aplicación,
excluyendo después acceso, registro y cierre de sesión:
acabado coherente de éxito, fallo y errores de campo, y confirmación roja en
cada acción de borrado con aviso posterior rojo. Crear, enviar, guardar y
actualizar deben mostrar éxito verde. No basta con extraer un componente que
ya existe ni con migrar solo estanterías.

## Alcance incluido y matriz funcional

Inventario derivado de routes/web.php, controladores y consumidores actuales.
El plan deberá vincular cada entrada con sus componentes, ruta y evidencia;
ninguna familia incluida puede quedar como migración futura implícita.

| Familia | Operaciones que deben comunicar resultado | Confirmación roja previa |
|---|---|---|
| Estanterías | Crear, renombrar, borrar, salir desde menú/cuenta y retirar acceso | Borrar, salir y retirar acceso; conservar #54 |
| Cajones | Colocar y mover/intercambiar Películas, Series, Lecturas, Sitios y Deseos | No se añade borrado de cajones inexistente |
| Invitaciones enviadas | Enviar y retirar invitación pendiente | Retirar invitación; se incorpora ahora a #55 |
| Invitaciones recibidas | Aceptar y rechazar; errores y estado ya procesado | Rechazar: confirmación roja y resultado rojo, aprobados por Ángel |
| Cuenta | Guardar usuario/contraseña y sus errores de campo | No se incorpora eliminación de cuenta inexistente |
| Películas y series | Añadir manual/catálogo, guardar metadatos permitidos, guardar valoración y borrar ficha | Borrar ficha con sus consecuencias actuales |
| Lecturas | Añadir por categoría/manual/catálogo, guardar metadatos permitidos, valoración y borrar | Borrar lectura; conservar reglas de duplicados y metadatos |
| Sitios | Crear/actualizar/borrar sitio; crear/renombrar/borrar lista | Borrar sitio/lista, conservando conteo y cascada actual |
| Deseos | Crear/actualizar/borrar deseo; crear/renombrar/borrar lista | Borrar deseo/lista, conservando conteo y cascada actual |
| Consultas externas | Errores de catálogo/búsqueda/preview/geocodificación directa o inversa y validación asociada | Sin confirmación para buscar o consultar |

Crear/enviar/guardar/actualizar de la matriz: un resultado confirmado verde.
Operaciones destructivas: confirmación roja antes y resultado confirmado rojo
después. En todos los casos, el fallo es rojo y nunca afirma éxito.
Color y semántica permanecen separados: borrar correctamente es un éxito,
no una alerta de error, aunque sea rojo.

La matriz excluye expresamente iniciar sesión, crear cuenta y cerrar sesión.
Los estados sin coincidencias conservan su presentación contextual actual;
no se convierten en fallo de proveedor ni en un éxito de guardado.

## Alcance excluido

- Migrar mensajes o añadir confirmaciones de acceso, registro y cierre de sesión.
- Rediseñar páginas, navegación, formularios, mapas, bandejas o colecciones
  ajenos al acabado de mensajes y confirmaciones requerido.
- Añadir operaciones de negocio inexistentes, nuevos permisos, borrados,
  servicios, dependencias o cambios de esquema por iniciativa del agente.
- Cambiar reglas de duplicados, conteos de borrado, cascadas, propiedad,
  pertenencia, campos protegidos, concurrencia o acceso entre estanterías.
- Sustituir textos estructurales de ayuda/carga por avisos de éxito. Una GET,
  abrir/cerrar un panel, filtrar o escribir no constituye un guardado.
- Notificaciones del sistema operativo, historial persistente de avisos,
  correos nuevos, ejecución en segundo plano o reintentos automáticos.
- Modificar o vaciar valores existentes de .env, datos reales o despliegue.

## Actores

- Usuario autenticado: conserva las acciones permitidas en cada estantería.
- Propietario/miembro: mismas diferencias de autorización que antes de #55.
- Usuario sin acceso o con sesión caducada: recibe explicación segura del fallo,
  sin conocer datos de otra estantería ni adquirir permisos por abrir un popup.

## Flujo principal de creación y actualización

1. El usuario ejecuta explícitamente una acción de la matriz.
2. Durante envío, se conserva progreso y se evitan peticiones repetidas conforme
   al flujo; no se anuncia éxito al pulsar ni por un simple HTTP 2xx sin comprobar
   el resultado de negocio.
3. Resultado fiable: actualizar/navegar/cerrar el formulario según su flujo
   actual y mostrar un único aviso verde que identifique la acción y el destino.
4. El aviso sobrevive a la navegación legítima de esa operación. No se repite
   por render, callback duplicado, recarga, Atrás/Adelante o remonte.
5. El cierre del aviso no ejecuta acciones de negocio y conserva un foco útil.

## Flujo de borrado y acciones destructivas

1. Cada entrada de borrado de la matriz abre una confirmación propia roja,
   con elemento identificado y consecuencias reales, incluidas listas/cascadas.
   No se usan alert/confirm nativos ni dos confirmaciones superpuestas.
2. Popup accesible, foco inicial en Cancelar. Abrir, Cancelar y Escape antes
   del envío no modifican datos ni hacen petición destructiva; fondo no cierra.
3. Confirmar envía una sola operación al destino mostrado. Durante envío,
   confirmar, Cancelar y Escape quedan bloqueados según el patrón de #54.
4. Resultado confirmado: cerrar el popup y mostrar el aviso rojo independiente
   en la vista destino, conservando la navegación y actualización actuales.
5. Fallo: no afirmar borrado ni cancelación remota, conservar contexto, permitir
   recuperación tras finalizar y mostrar errores generales dentro de la capa
   modal si sigue abierta. Los errores de campo se muestran debajo de su control.
   Cerrar un aviso general mantiene el foco dentro del diálogo.
6. Mantener confirmed, confirmed_count y comprobaciones actuales. Si cambió
   el conteo o el destino, no saltar la revisión y confirmación requerida.

## Errores de campo y ausencia de duplicados

Decisión vigente de Ángel, que sustituye su elección inicial: si el error
corresponde a un campo de formulario, se muestra únicamente debajo de ese campo.
No aparece en la pila ni se repite en un aviso genérico del mismo envío.
Conservar aria-invalid, aria-describedby y comunicación accesible del error
en el formulario, sin anuncios duplicados por render.

- Cada campo inválido presenta debajo su mensaje seguro y comprensible;
  no claves internas ni contraseñas/valores sensibles. Si fallan varios campos,
  cada uno conserva su propio mensaje y asociación accesible.
- La regla también se aplica a formularios ya migrados en #53/#54: no conservar
  una notificación de error de campo como excepción por su implementación anterior.
- Fallos generales sin campo corregible (red, permisos, sesión o servidor)
  sí usan la pila roja; no asignarlos artificialmente a un campo para ocultarlos.
- Cada resultado/error general se publica una vez por intento y origen. Un
  nuevo envío explícito puede volver a informar; un render no.
- No añadir un aviso genérico que repita los errores de campo ya presentados,
  ni emitir desde callback y resultado del servidor para la misma operación.
- No fusionar por igualdad de texto avisos de operaciones distintas ni
  descartar avisos activos para esconder duplicaciones de implementación.
- Mantener valores corregibles y foco lógico en el formulario al fallar; no
  borrar datos ni cerrar el formulario por un error de validación.

## Flujos alternativos, errores y casos límite

- Fallos de red/servidor, permisos, sesión/CSRF, límites de uso y validación:
  mensajes explícitos, contextualizados y seguros, conservando datos corregibles.
- Respuesta incierta: indicar que no se pudo confirmar y revisar el estado
  antes de repetir. No afirmar que la operación no ocurrió ni reintentar sola.
- Resultado sin cambio: describir el estado conocido (invitación ya pendiente,
  acceso ya ausente, conflicto/conteo modificado) sin inventar una mutación.
- Búsqueda/preview/geocodificación cancelados o superados por otra consulta:
  no emitir error por cancelación prevista ni publicar respuestas obsoletas.
- Sin coincidencias no equivale a fallo de proveedor. Conservar el
  estado vacío contextual, sin anunciar «creado/guardado» ni éxito artificial.
- Cambio de cuenta, estantería, elemento o navegación ajena invalida los avisos
  y callbacks de su contexto; el resultado nuevo de navegación propia se conserva.
- Limpiar efectos/relojes al desmontar; no filtrar información de una sesión
  anterior a la siguiente. No persistir mensajes ni datos de formularios.
- Una petición sin respuesta mantiene el progreso sin prometer cancelación
  remota. #55 no introduce por sí sola timeout ni política de reintentos.

## Dirección visual y accesibilidad

Se conserva el acabado aprobado en #53/#54 y la instrucción actual de Ángel:

- Verde saturado: crear/enviar/guardar/actualizar correctamente; borde verde
  fuerte, fondo verde claro y texto verde oscuro contrastado.
- Rojo saturado: confirmación destructiva, resultado de borrado y fallos;
  borde rojo fuerte, fondo rojo claro y texto rojo oscuro contrastado.
- Una pila visible, antiguos arriba y nuevos abajo, orden real de llegada
  incluso entre dominios y actualizaciones agrupadas; sin superposiciones.
- Escritorio abajo/derecha. Móvil menor de 768 px arriba, área segura y ancho
  adaptable desde 320 px; scroll para todos los avisos, sin descartarlos.
- Éxito visible 6 s escritorio/4 s móvil; fallo 10 s/8 s. Cada aviso tiene reloj
  independiente, pausas por puntero/foco y global al ocultar la pestaña.
- Cruz de cierre sin texto visible, botón de al menos 44 × 44 px, nombre
  accesible «Cerrar notificación» y foco visible.
- Éxito role=status no interruptivo; fallo role=alert. No derivar anuncio o
  duración del color rojo. Mensajes completos en texto, contraste >=4.5:1.
- Foco inicial seguro en popup; Tab/Shift+Tab contenidos; retorno real a
  disparador visible o alternativa lógica si desaparece/se oculta.
- Avisos en la propia capa modal cuando corresponda; no detrás del backdrop
  ni con salto de foco a un control inerte. Respetar movimiento reducido.

## Base existente y límites técnicos de esta fase

Durante la planificación, Ángel concreta la estructura visual: todas las
confirmaciones se muestran con un único componente popup y todas las
notificaciones con otro único componente. Los textos de ambos se definen en
un catálogo JavaScript común, parametrizado con nombres/conteos; su variante
CSS cambia según el tipo de confirmación o notificación. No crear componentes
visuales independientes para cada acción o dominio. Los errores de campo
siguen debajo del control, fuera de las notificaciones.

Esta estructura también se aplica al presentar confirmaciones de negocio
existentes, conservando sus pasos y protecciones, no solo a borrados. No añade
operaciones nuevas ni elimina conteos, confirmación de duplicados o revisiones.

NoticeStack/NoticeStackProvider, useNoticeStack, noticeStack y el tratamiento
de resultados de #53/#54 son punto de partida real; reutilizar antes de duplicar.
La extracción ya hecha no equivale al cierre de #55. Hoy no se encuentran
llamadas nativas alert/window.confirm en resources/js: el criterio exige también
que los flujos migrados y ampliados mantengan esa ausencia.

La especificación define comportamiento y la estructura visual indicada por
Ángel. API común, contratos Inertia/JSON,
ubicación de hosts, identidad de operación, transporte de errores y migración
de confirmaciones propias se decidirán en planificación con aprobación técnica.
No imponer un bus global, almacén persistente, librería ni reescritura del
layout como consecuencia automática del alcance.

## Criterios de aceptación

- **CA-01:** Todos los dominios de la matriz ratificada usan presentación y
  comportamiento reutilizables para éxito/error; no crean pilas paralelas ni
  mantienen emisores duplicados de un mismo resultado.
- **CA-02:** Cada borrado incluido muestra confirmación roja con destino y
  consecuencias. Cancelar/Escape previos no mutan; confirmar envía una vez,
  conserva protecciones y comunica resultado rojo después de cerrar el popup.
- **CA-03:** Cada crear/enviar/guardar/actualizar incluido comunica éxito verde
  solo con resultado fiable. Fallo/incertidumbre nunca produce éxito falso.
- **CA-04:** Cada error de campo de un formulario aparece solo debajo de su
  control y asociado accesiblemente a él, sin aviso en la pila ni resumen que
  lo repita. Se conservan datos corregibles; errores generales sin campo usan
  la pila una vez por intento, sin duplicarse por render o callbacks.
- **CA-05:** Todos los flujos migrados carecen de alert/confirm nativos. No se
  añaden confirmaciones dobles ni se eliminan las protecciones de negocio.
- **CA-06:** Pila única, orden de llegada, cruz, relojes/pausas, móvil y contraste
  cumplen el patrón anterior. Teclado, foco y lectura se conservan al añadir,
  cerrar o retirar avisos y dentro de popups, sin contenido tapado.
- **CA-07:** Resultado tras navegación propia visible una vez; navegación ajena,
  recarga, historial, contexto cambiado o respuesta tardía no lo reproducen ni
  notifican datos de otra cuenta/estantería.
- **CA-08:** Autorización, persistencia, cascadas, conteos, metadatos protegidos
  y reglas de duplicados no cambian; mensajes no revelan secretos ni datos ajenos.

## Decisiones aprobadas y pendientes

Confirmado por Ángel: rama y preparación sin implementar; todos los dominios de
la matriz con acceso/registro/cierre de sesión excluidos; cada borrado con
confirmación roja y aviso rojo; crear/enviar/guardar/actualizar con éxito verde.
Rechazar una invitación también requiere confirmación roja y aviso rojo.
Decisión final de errores de formulario: solo debajo del campo correspondiente,
sin repetirlos en la pila. Sustituye la propuesta inicial de avisos por campo.
Se mantienen estilo, posición adaptable, tiempos, pila y cruz anteriores.

No quedan decisiones funcionales pendientes identificadas. Ángel aprueba la
especificación completa. Las decisiones
técnicas significativas se presentarán en planificación antes de depender de ellas.

## Validación y estado

Pruebas por matriz de operaciones: éxito, validación por campo, permisos,
persistencia, no cambio, error/incertidumbre, navegación, doble envío y respuesta
tardía. Migraciones/pruebas aisladas en SQLite de prueba, sin tocar datos reales.
No basta con build o existencia del componente. Revisión de diseño y
spec_reviewer de solo lectura; Ángel valida navegador, móvil, teclado y CI.

Ángel aprueba expresamente esta versión completa de la spec 041 y solicita
preparar plan/tareas y pasarlos por revisión, sin implementar todavía.
Estado approved. La aprobación no autoriza implementación, commits,
publicación, integración ni despliegue.

Primera revisión de diseño/spec_reviewer: BLOCKED por las tres decisiones
entonces pendientes. Ángel las resuelve: excluye acceso/registro/salida,
aprueba confirmación/aviso rojos al rechazar y fija errores solo bajo su campo.
Segunda revisión spec_reviewer: PASS, sin bloqueos. Diseño/usabilidad: APTO
por lectura, sin bloqueos. Mantener como riesgos de validación el scroll/foco
de pila, anuncios accesibles sin duplicación, errores generales en top layer
y conteos/pasos de confirmación conservados. En planificación, distinguir
errores por su significado y control real, no solo por claves como save,
selection o confirmed_count; trazar aceptación de invitaciones y movimiento
de cajones además de crear/guardar/actualizar.
No se acredita observación de navegador por los revisores.

## Cierre

Ángel confirma el 01/12/2026 que el aviso tras borrar estantería ya aparece y
que todo funciona bien en local, móvil y teclado. Validación humana global,
sin atribuir ejecuciones individuales del checklist. Auditoría final PASS y
revisión de diseño APTO por lectura. Node 34/34, PHP 108 pruebas/3145 aserciones
(dos omisiones PostgreSQL), build y diff correctos. Sin navegador ni CI del agente.

Tiempo transcurrido: 19 h 51 min desde el inicio. No hay tiempo efectivo ni
pausas cuantificadas; estimación por tiempo transcurrido redondeada según el
proceso SDD. No representa horas efectivas de trabajo.

Cierre funcional y documental autorizado. Pendientes independientes: commit de
código, publicación de la rama, integración en dev, CI y limpieza de rama,
que requieren sus autorizaciones respectivas. La solicitud de cierre autoriza
la copia, commit y push de estos artefactos en documentation.
