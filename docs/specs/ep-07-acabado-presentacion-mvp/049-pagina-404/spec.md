---
id: "049"
title: "Página 404 propia de UsTwo"
status: approved
---

# 049 — Página 404 propia de UsTwo

Rama de auditoría activa y autorizada: `feat/auditoria-web-doce-puntos`.
Inicio de especificación: **2026-12-11 18:51:15 CET**, Europe/Madrid,
UTC+01:00, lectura del reloj. Cierre/tramos pendientes; descontar pausas
de al menos quince minutos conforme al proceso. Spec048 queda sin continuar
por indicación de Ángel, con cambios conservados y verificación incompleta.

## Problema y objetivo

La respuesta HTML404 debe tener identidad de UsTwo y ofrecer una salida clara,
manteniendo **HTTP404 real**. Ángel solicita logo, mensaje en español, botón
de inicio y dos o tres destinos principales; explicar cómo comprobar el código.

## Alcance incluido

- Página de error coherente con la luna existente de `public/favicon.svg`,
  nombre UsTwo, colores cálidos y tipografía/tokens del proyecto.
- Propuesta de textos: «404», «No encontramos esta página» y «Puede que el
  enlace haya cambiado o que la dirección no sea correcta».
- Acción principal «Volver al inicio» a `/`; navegación secundaria «Mi cuenta»
  a `/mi/cuenta` y «Créditos» a `/creditos`. Tres destinos existentes en total,
  sin IDs de estanterías ni enlaces a colecciones dependientes de contexto.
- Integración con la navegación Inertia/React y respuesta de error del stack
  actual, sin una ruta que simule error devolviendo200.
- Comprobación automática y manual del status HTTP y contenido.

## Alcance excluido

Otras páginas de error, nuevos endpoints de negocio, dependencias, cambios
de datos, sesión/permisos, despliegue, consultas del CI y continuación de048.
No convertir errores401/403/500 o redirecciones de acceso en404.

## Actores

Visitantes y usuarios autenticados que solicitan una página HTML inexistente.
Ángel aprueba las fases; un único agente escritor y revisores de solo lectura.

## Flujo principal

1. Una petición HTML termina en error404 del servidor.
2. Se devuelve la página propia con status404, título «Página no encontrada ·
   UsTwo», logo y mensaje, sin detalles técnicos o datos del recurso solicitado.
3. La persona puede volver al inicio o seguir los enlaces principales usando
   ratón, táctil o teclado. La navegación posterior funciona normalmente.

## Flujos alternativos y errores

- La navegación Inertia que encuentra un404 muestra la página propia, evitando
  el modal de respuesta no Inertia. Las peticiones que esperan JSON conservan
  su status y formatoJSON; no reciben HTML.
- Se conserva la protección de rutas privadas. Sin sesión, rutas protegidas
  pueden redirigir a acceso como hoy; los destinos cuenta/créditos hacen lo mismo.
  No revelar si existe una estantería privada para cambiar esta regla.
- `/{shelf}` es una ruta protegida existente: para probar públicamente una
  ruta inequívocamente no registrada usar `/pagina-inexistente/404` (dos
  segmentos). No considerar una redirección de login como respuesta404.
- Página usable sin metadatos de usuario/estantería ni consultas adicionales
  al catálogo. Logo local, dimensiones/reserva de espacio y sin fuentes externas.

## Reglas de negocio y casos límite

No redirigir los404 al inicio ni cambiar el código a200. Inicio es un enlace
voluntario. GET/HEAD de ruta inequívocamente no registrada conservan404;
HEAD no devuelve cuerpo. Contenido genérico, sin trazas ni información privada.
No modificar el tratamiento de métodos/errores ajenos al alcance.

## Criterios de aceptación

- **CA-01:** HTML404 muestra luna/logo UsTwo, mensaje en español, título propio,
  acción principal y los destinos descritos; no usa una pantalla genérica.
- **CA-02:** GET y HEAD de `/pagina-inexistente/404` responden404 real, sin
  redirección a inicio; HEAD sin cuerpo. Petición JSON conserva404 y JSON.
- **CA-03:** navegación Inertia con404 mantiene el contrato Inertia y presenta
  página propia; respuesta HTTP404. No modifica401/403/500 ni autenticación.
- **CA-04:** enlaces correctos y operativos según permisos vigentes; no dependen
  de IDs fijos, sesión activa o una estantería específica para renderizar error.
- **CA-05:** móvil390×844 y escritorio1440×900 sin scroll horizontal, texto
  legible, foco visible en controles interactivos, teclado y logo con espacio reservado. Sin animación
  nueva, dependencia o refactor general. Revisión de diseño de solo lectura.
- **CA-06:** build/pruebas aplicables correctos; entregar comando de comprobación
  de status y URL local inequívoca. No dar por comprobado Render desactualizado.

## Decisiones aprobadas

Petición de Ángel:404 propia con logo, español, regreso a inicio, enlaces a
páginas principales y HTTP404 real. La rama común de auditoría está autorizada.

## Decisiones pendientes

Ninguna de alcance. Ángel aprueba expresamente esta especificación, incluidos
textos, destinos y dirección visual, al solicitar plan y tareas. Posteriormente
aprueba el plan y solicita implementación; su resultado se registra más abajo.

## Revisiones

Revisión spec_reviewer: **PASS**, sin bloqueos. Revisión previa de diseño:
**PASS**, sin bloqueos; mantener un h1, acción principal reconocible, enlaces
secundarios, logo con espacio reservado y foco comprensible en navegación.
Ambas revisiones son de solo lectura y no sustituyen aprobación humana.

Baseline local: GET y HEAD de `/pagina-inexistente/404` ya responden HTTP404
con la pantalla genérica actual; esto no acredita la página propia pendiente.
Comprobación reproducible: `curl.exe -I http://localhost:8000/pagina-inexistente/404`.

## Implementación y verificación

Ajuste posterior aprobado expresamente por Ángel: quitar el contorno amarillo
solo del h1, conservando su foco programático accesible y los indicadores de
botones/enlaces al navegar con teclado. Se añade únicamente `.title:focus`
en el CSS Module; no cambia tabindex, focus, CSS global ni controles. Revisión
previa de diseño de solo lectura: PASS. Verificación visual reservada a Ángel.
Build y `git diff --check` correctos después del ajuste, sin abrir navegador.

Plan/tareas aprobados por Ángel e implementación solicitada expresamente.
Registro de inicio de implementación: **2026-12-11 19:00:54 CET**,
Europe/Madrid, UTC+01:00, lectura del reloj durante la preparación inicial.
No se declara cierre mientras falte validación.

- Componente `resources/js/pages/Errors/NotFound/NotFound.jsx` y CSS Module,
  resolución diferida en app.jsx y handler404 de GET/HEAD en bootstrap/app.php.
  Reutiliza luna64×64, tokens, Head y ActionLink existentes, sin migraciones
  ni cambios de rutas/autenticación. JSON/api/* y otros errores se conservan.
- `phpunit --filter EntryPointsTest`: **7 pruebas,58 aserciones correctas**;
  HTML404, HEAD sin cuerpo, JSON404, Inertia404 con versión coherente, salida a
  acceso, rutas protegidas y otros errores/métodos. Build de producción correcto.
- Terminal: GET y HEAD de la URL pública responden404. No se ha desplegado
  ni consultado CI. La respuesta genérica anterior ha sido sustituida.
- Antes de la nueva instrucción de Ángel se observaron escritorio1440×900 y
  1280×720, título propio, logo64×64, foco en h1, enlaces con áreas44px o más,
  Tab a «Volver al inicio» y Enter hasta acceso sin modal Inertia.
  Lectura DOM móvil390px indicó scrollWidth390; la captura tras resize no fue
  fiable y **no acredita validación visual móvil**.
- Ángel indica después: «no abras tu el navegador verificar algo, lo hago yo».
  Se detiene la automatización del navegador y la comprobación visual queda
  reservada a él, también para futuras tareas. No pedir login ni abrir nuevas
  pestañas para verificar. Las pruebas por terminal y revisión estática continúan.

CA-01/CA-02/CA-03/CA-04 cuentan con implementación y evidencias indicadas;
CA-05 queda pendiente de la validación visual de Ángel. Regresión adicional:
`phpunit --filter 'EntryPointsTest|SharedSpacesTest|MvpTest'`: **32 pruebas,
954 aserciones correctas**. `git diff --check` correcto. CA-06 cubierto por
build, pruebas y comandoHTTP. Revisión final estática de diseño: **PASS**, sin
hallazgos de código, sin sustituir el control visual reservado a Ángel.
Auditoría final test_reviewer: **BLOCKED únicamente para el cierre**, pendiente
de la comprobación visual humana CA-05/T-04 y cierre T-05. No se detectan
bloqueos de código en el delta049; pruebas y build acreditados. Mantener
spec approved y tareas in_progress hasta el resultado visual de Ángel.

Tramo registrado hasta quedar a la espera de validación humana:
**2026-12-11 18:51:15–19:07:29 CET**, **16 min14 s (≈0,27h)**, desde el
inicio documentado de definición; sin huecos registrados de al menos quince
minutos en ese tramo. No contar la espera posterior como trabajo. Hora de
cierre de la spec todavía pendiente, independiente del fin de este tramo.
