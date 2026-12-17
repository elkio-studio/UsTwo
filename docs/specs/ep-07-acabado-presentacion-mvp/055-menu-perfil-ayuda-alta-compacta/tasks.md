---
spec: "055"
status: in_progress
---

# Tareas — 055

Plan/tareas aprobados por Ángel e implementación solicitada expresamente,
sin navegador, commits, push ni merge. Principal único escritor; revisores de
solo lectura. Implementación en curso, validación visual reservada a Ángel.
Orden: T-01 → T-02 → T-03 → T-04 → T-05 → T-06.

Revisión de diseño del plan APTO y plan_reviewer PASS, por lectura sin
bloqueos. Posteriormente Ángel aprueba plan/tareas y solicita implementación.
T-02/T-03/T-04 implementadas; sus evidencias de interacción/densidad siguen
pendientes de Ángel. T-01 registra base de código, no medición visual. T-05
en verificación y T-06 documentación actualizada sin cierre funcional.

- [ ] **T-01 — Confirmar base y referencia visual de densidad**
  - Criterios: CA-07, CA-08, CA-09, CA-10.
  - Verificar AccountMenu/AddShelf y sus tres consumidores, estilos heredados y
    pruebas existentes. Registrar con Ángel la altura abierta base sin errores
    a390/1280px, fuente y zoom100%; no manejar navegador ni inventar medición.
  - Evidencia esperada: referencia comparable y límites registrados; contratos
    POST/name/errores/contador y componentes comunes preservados.

- [ ] **T-02 — Reorganizar menú e identidad sin lógica de avatar**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-06, CA-09, CA-10.
  - Cambiar AccountMenu JSX/CSS: identidad neutra común decorativa, usuario real,
    grupos y separadores; Mi perfil a cuenta actual, conservar Invitaciones0/N,
    ayuda a ruta de T-03 y salida roja POST. Preservar popup/refs/errores/feedback.
  - Evidencia esperada: diff sin cambios de datos/cuenta/sesión; revisión por
    lectura y validación humana de0/N, usuario largo, keyboard/Escape/foco y temas.

- [ ] **T-03 — Añadir página provisional privada de ayuda y sus regresiones**
  - Criterios: CA-05, CA-06, CA-09, CA-10.
  - Crear HelpInformation.jsx con JournalLayout, título, mensaje de construcción
    y vuelta aprobados. GET `/ayuda-e-informacion` dentro de auth y pageMeta
    `helpInformation` en catálogo existente, sin controlador/capa nueva.
  - Ampliar EntryPointsTest, SharedSpacesTest y PageMetadataTest: visitante
    redirigido, usuario sin estanterías con componente/metadatos correctos,
    texto de título/descr. Sin contenido legal/contacto ni alteración de Créditos.
  - Evidencia esperada: PHPUnit acotado correcto; validación humana de navegación
    desde menú, mensaje, vuelta y cierre de panel al navegar.

- [ ] **T-04 — Compactar AddShelf con estilos locales y preservar formularios**
  - Criterios: CA-07, CA-08, CA-09, CA-10.
  - Reducir padding inline del botón desde0.9rem mediante clase local y margen
    vertical acumulado del campo bajo .form, conservando44px de objetivo.
    No modificar globalmente Field/ActionButton ni fijar alturas del formulario.
  - Evidencia esperada: ahorro≥8px contra T-01 a390/1280px con mismos factores;
    errores/valores/límite50/procesamiento/feedback intactos. Revisar
    ShelfNavigation, ShelfSwitcher y ShelfPicker, incluido estado sin estanterías.

- [ ] **T-05 — Ejecutar verificaciones y revisión final de diseño y SDD**
  - Criterios: CA-01 a CA-10.
  - Node, PHPUnit acotado, build y diff check según plan; revisión de diseño y
    ustwo-verify/test_reviewer en solo lectura. Impeccable para auditoría/crítica,
    sin instalación ni reparaciones automáticas. Principal repara solo dentro
    del alcance autorizado y repite verificaciones afectadas.
  - Evidencia esperada: matriz CA/evidencia real, resultados/limitaciones,
    confirmaciones humanas diferenciadas de observación del agente; no cerrar
    CA visual solo con Node/build. Sin navegador o consulta de CI del agente.

- [ ] **T-06 — Actualizar documentación existente y registrar estado de cierre**
  - Criterios: CA-10; evidencias de CA-01 a CA-09.
  - Tras implementación/verificación autorizadas, actualizar README, spec/tasks
    y MEMORY con alcance provisional de ayuda, resultados y tramos/pausas reales.
    No cambiar estados históricos de052/053 ni redactar contenido de footer.
  - Evidencia esperada: documentación coherente con resultado, revisión final
    y pendientes explícitos; Git/publicación/CI humano separados, sin ejecutar
    esas operaciones mediante esta tarea.

## Evidencias de implementación y verificación parcial

- Ángel confirmó que el selector izquierdo recuperó su aspecto al recargar.
  Esa confirmación corresponde al selector de la spec 053.
- Ángel detectó la página de ayuda vacía. Faltaba registrar el componente en
  el mapa de Inertia en app.jsx. Se añadió el registro y se comprobó por HTTP
  que Vite sirve el componente con el título, el mensaje y el enlace de vuelta.
  El build genera el módulo de Ayuda. Queda pendiente su comprobación visual.
- Tras ver la página con la paleta clara por defecto, Ángel pidió corregir
  el estilo. Ayuda selecciona ahora el mismo tema de JournalLayout que Mi cuenta.

- Ajuste del disparador solicitado por Ángel. La silueta común acompaña al
  nombre de usuario visible, sin el prefijo `@`. Pendiente comprobar
  el disparador en la aplicación.
- Ángel retira «Mi cuenta» de la cabecera del desplegable. La identidad
  se compone de silueta y nombre. Build y diff check correctos.

- Base comparativa: dev a6cea936; AddShelf usa originalmente Field con
  margen vertical0.9rem por lado y botón con padding0.55rem/0.9rem. Ahora se
  limita el margen del campo bajo .form a0.35rem/0.25rem y padding del botón
  a0, manteniendo min-height44px heredado y min-width44px local. Diferencia
  nominal de márgenes1.2rem (19.2px si la raíz es16px), no una medida de altura
  renderizada ni prueba del CA-07; comparar visualmente a390/1280px sigue pendiente.
- `node --test tests/Frontend/*.test.js`:60/60 PASS,0 fallos.
- PHPUnit con PHP8.5.12 local, extension_dir local y pdo_sqlite, ejecutando
  EntryPointsTest.php, SharedSpacesTest.php y PageMetadataTest.php:48 pruebas,
  1153 aserciones, correctas. SQLite de prueba en memoria según phpunit.xml.
  Nuevas regresiones: visitante no accede a ayuda, autenticado sin estanterías
  recibe página/metadatos, cuenta/créditos siguen disponibles y no se crean datos.
- `npm.cmd run build`: correcto. `git diff --check`: correcto. Prettier de
  extensión VS Code aplicado a JSX/CSS modificados, sin instalar dependencias.
- Impeccable detector de JSX/CSS de AccountMenu, AddShelf y nueva página:
  `[]`, sin hallazgos mecánicos. Contexto de UsTwo y referencias de auditoría
  usados en solo lectura, sin activar hooks ni generar documentación paralela.
- Diseño/usabilidad del resultado: APTO por lectura, sin fallos deterministas.
  Confirma jerarquía, identidad común, invitaciones conservadas, ayuda privada
  y densidad local que permite crecer errores. No es validación visual.
- Revisado diff rastreado y archivos nuevos: sin campos/avatar/configuración,
  servicios, paquetes, migraciones o cambios de .env. Ningún código común de
  Field/ActionButton ni lógica de cuenta/invitaciones/selector modificado.

| Criterio | Evidencia actual | Pendiente humano |
| --- | --- | --- |
| CA-01/CA-02 | AccountMenu con identidad común decorativa y grupos, usuario real, sin lógica avatar. | Composición en ambos tamaños y comparación de marcador entre cuentas. |
| CA-03 | Enlace Mi perfil a /mi/cuenta; prueba de cuenta existente correcta. | Navegación real desde el menú. |
| CA-04/CA-06 | Lógica de invitaciones, contador0/N, diálogo y POST de salida conservados; regresiones existentes correctas. | Foco/Escape, popup, contador, contraste y salida mediante interfaz. |
| CA-05 | GET privado, redirección de visitante y render/metadatos autenticado correctos. JSX con título/mensaje/vuelta. | Mensaje y navegación ayuda/vuelta en pantalla. |
| CA-07 | Clases y cambios de espacio locales, altura mínima conservada. | Medición comparable ahorro≥8px a390/1280px y objetivos táctiles reales. |
| CA-08 | Contrato de alta conservado y regresiones SharedSpaces correctas. | Cero estanterías, error/procesamiento/éxito en los tres consumidores. |
| CA-09 | Wrapping, límites y tokens por código, sin recortes fijos añadidos. |320px, zoom200%, usuario largo, errores, contraste y foco. |
| CA-10 | Diff acotado y controles automáticos anteriores correctos. | Recorridos de regresión visual en los contextos anteriores. |

Ángel prohíbe navegador y se reserva pruebas visuales. No se ha abierto ni
controlado navegador ni consultado CI. Auditoría test_reviewer: BLOCKED sin
fallos deterministas nuevos; faltan la comprobación humana en móvil y escritorio
y la medición comparativa de CA-07 a 390 y 1280 px. La spec sigue approved y las
tareas in_progress hasta resolver esas evidencias.
