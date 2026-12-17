---
id: "055"
title: "Reorganizar el menú de perfil y compactar el alta de estanterías"
status: approved
---

# 055 — Reorganizar el menú de perfil y compactar el alta de estanterías

Inicio: 2026-12-16 18:04:56 CET, Europe/Madrid, UTC+01:00.
Rama activa autorizada: `fix/ajustes-visuales`, desde dev
`a6cea9365de9614d5309b877a62c03f3cd315fb7`. Se conserva el cambio previo
autorizado de MEMORY.md; no hay autorización de commits ni implementación.
Referencias: [052](../052-menu-cuenta-contacto/spec.md),
[053](../../estanterias/053-selector-estanterias-ajustes/spec.md) y
`docs/convenciones-frontend.md`.

## Problema y objetivo

Ángel propone reorganizar el desplegable de cuenta siguiendo la composición
de la primera captura: identidad arriba, acciones agrupadas, ayuda separada
y cierre de sesión rojo al final. Se conserva la estética cálida existente
de UsTwo; no se copia la paleta gris de la referencia ni se implementan avatares.
También quiere reducir la altura y el espaciado del desplegable Añadir
estantería, especialmente el padding del botón Crear estantería.

Ayuda e información centralizará en una spec futura el contenido habitual de
un footer, como legal, términos y contacto. Esta entrega solo propone su
acceso y una página provisional que explique que está en construcción.

## Alcance incluido

- Composición del desplegable de AccountMenu en móvil y escritorio: identidad
  superior, bloque de Mi perfil e Invitaciones, bloque de Ayuda e información
  y bloque final de Cerrar sesión, con separadores discretos.
- Marcador de usuario común y no personalizado para todas las cuentas, sin
  foto elegible ni nueva lógica de avatar.
- Mi perfil enlaza a la página actual de Mi cuenta; no se divide su contenido.
- Invitaciones conserva contador, popup, acciones y tratamiento de errores.
- Sustituir Contacto y ayuda por Ayuda e información, que navega a una página
  provisional con título, mensaje de construcción y vuelta.
- Compactación local de AddShelf: padding del botón y espacios acumulados
  entre summary, etiqueta/campo y acción. Conservar tamaño táctil y errores.
- Accesibilidad, adaptación responsive, foco y compatibilidad de las funciones
  existentes, sin implementar nada durante esta fase de especificación.

## Alcance excluido

- Configuración: se aplaza por decisión de Ángel; no hay entrada deshabilitada
  ni página nueva para una funcionalidad aún no definida.
- Selector/carga/edición de avatar, iniciales calculadas por usuario, imágenes
  personales, campos de perfil, almacenamiento, servicios o dependencias nuevas.
- Rediseñar la página actual de cuenta, separar credenciales y estanterías,
  cambiar permisos o modificar la gestión de sesión/invitaciones/estanterías.
- Contenido legal, términos, políticas, avisos legales, formularios, contacto
  efectivo, footer global y navegación secundaria futura de ayuda.
- Hacer pública la nueva página o ampliar acceso fuera del área privada sin
  una decisión futura; no modificar acceso/registro ni despliegue.
- Cambios globales de ActionButton/Field para compactar un único consumidor.
- Plan, tareas, código, commits, push, merge y navegador en esta entrega.

## Actores

Usuarios autenticados, con cero o varias estanterías, nombres de usuario largos
y cero o varias invitaciones pendientes; propietarios y miembros conservan
sus permisos actuales. Usuarios de teclado, puntero, tacto y lector de pantalla.

## Referencias y base existente

Observadas las dos capturas locales aportadas por Ángel, sin navegador:

- `codex-clipboard-96b4d9c4-860d-4daf-947d-aa0a560186c4.png`: referencia de
  jerarquía, identidad, grupos y salida roja; no autoriza copiar nombre,
  configuración inexistente, selector de cuenta o estilo gris.
- `codex-clipboard-2e9e7c58-2332-4989-94bc-539079bf1b4c.png`: muestra la
  separación que se quiere reducir. El campo rectangular no sustituye la
  convención vigente de formularios limpios de UsTwo.

Inspección de código:

- AccountMenu usa details/summary, `sessionUsername`, indicador exterior y
  formulario modal de invitaciones. Mi cuenta lleva a `/mi/cuenta`, Contacto
  y ayuda invoca mailto y salida mantiene POST `/salir`.
- AccountSettings contiene CredentialsForm y AccountShelves. La identidad
  compartida disponible es `sessionUsername`; no hay que añadir un nombre
  completo a backend para imitar la captura.
- AddShelf reutiliza Field y ActionButton, envía el nombre mediante POST
  `/espacios`, conserva apertura ante errores y límite de50 caracteres.
- ActionButton aporta padding0.55rem/0.9rem y altura mínima44px; Field aporta
  margen vertical0.9rem, además del padding horizontal local del formulario.
  Quitar padding del botón por sí solo puede no reducir su altura por ese
  mínimo: el objetivo debe cubrir también la separación entre los elementos.
- Existe ya una página de créditos; esta spec no la renombra, elimina ni
  cambia sus enlaces por inferencia. La página provisional de ayuda no
  equivale a contenido legal completo ni a una página de créditos nueva.

## Flujo principal

1. Abrir el desplegable mediante el disparador exterior existente. Conservar
   identificación por usuario y aviso de invitaciones; no cambiar su lógica.
2. Encontrar arriba el marcador neutro común y el nombre de usuario.
   Este bloque es informativo, sin selector de
   cuentas ni acción de avatar. No usar el nombre de la referencia como dato.
3. En el primer grupo, Mi perfil abre `/mi/cuenta` con el contenido existente;
   Invitaciones mantiene su contador y abre su popup habitual.
4. En un grupo separado, Ayuda e información abre la página provisional. Se
   propone título Ayuda e información, mensaje «Estamos trabajando en esta
   página.» y enlace Volver a tus estanterías al destino existente `/`.
5. El último grupo conserva Cerrar sesión en rojo y su POST actual, sin otra
   acción o cambio de cuenta implícito.
6. En el selector de estanterías, Añadir estantería conserva apertura y
   formulario. Su contenido se presenta más compacto, con menos padding
   lateral del botón y menos separación hasta el campo, conservando el envío.

## Flujos alternativos y errores

- Invitaciones: cero no muestra contador en la fila; N muestra el número real.
  Conservar aviso exterior y anuncios accesibles, cierre/Escape, retorno de
  foco, confirmación de rechazo, aceptación y errores/feedback del popup.
- Usuario largo, textos a varias líneas, vista estrecha o zoom: el menú admite
  lectura/scroll cuando hace falta, sin cortar acciones ni generar scroll
  horizontal; la jerarquía no depende de anchuras rígidas.
- Ayuda: el mensaje explica que la página no está terminada. No parece un
  error, pantalla rota, carga infinita, enlace mailto o formulario de contacto.
  El enlace de vuelta ofrece una salida sin depender del historial del navegador.
- Alta: error nativo/servidor sigue junto al campo y mantiene datos corregibles;
  el details se abre ante errores. No recortar texto, foco o mensajes al compactar.
- Durante envío se conserva bloqueo de acciones y comunicación actuales.
  Compactar no habilita doble envío, modifica permisos ni afirma un éxito falso.
- Con cero estanterías se sigue pudiendo crear; con varias, la creación sigue
  arriba del selector. No alterar preview, cambio ni orden personal de053.

## Reglas y dirección visual propuesta

Las indicaciones confirmadas se separan de los detalles propuestos de esta
sección; aprobar esta spec ratificará la propuesta concreta, no una implementación.

- **P-01 — Identidad y menú:** placeholder neutro, genérico y decorativo igual
  en todas las cuentas, sin fotografía, iniciales o interacción. Puede usar
  la silueta genérica de la referencia; acabado con tokens de UsTwo. Usuario
  de sesión, luego grupos Mi perfil + Invitaciones /
  Ayuda e información / Cerrar sesión. Separadores finos entre bloques,
  acciones limpias, sin tarjetas individuales ni controles ficticios.
- **P-02 — Página provisional:** misma identidad/layout privado existente,
  título Ayuda e información, mensaje «Estamos trabajando en esta página.» y
  Volver a tus estanterías a `/`. Sin pie legal ni contacto de sustitución por
  ahora. No fija aún ruta nueva, controlador ni estructura técnica: se
  concretarán en el plan usando la arquitectura vigente, antes de implementar.
- **P-03 — Densidad:** ajustar solo AddShelf; reducir el padding inline de Crear
  estantería respecto a0.9rem y alinear su texto con el formulario. Reducir
  espaciado vertical acumulado campo/botón sin bajar la altura táctil44px.
  Propuesta de objetivo: formulario abierto, sin error y con la misma fuente,
  al menos8px más bajo que la base de esta rama a390px y1280px de ancho.
  Comparar en el mismo contexto/zoom100%; no inventar una medición en esta fase.
- Objetivos interactivos de al menos44×44px; focos visibles; texto con contraste
  mínimo4.5:1 y controles/foco3:1. Placeholder decorativo no añade nombre
  redundante al lector ni otra parada de Tab. Mantener semántica nativa actual.
- El menú conserva teclado/Tab/Shift+Tab/Escape y retorno al disparador al
  cerrar. Navegar no deja paneles activos sobre la página destino. No incorporar
  animación nueva; conservar preferencia de movimiento reducido donde aplique.
- CSS Modules y tokens existentes; no usar !important ni copiar colores de
  las imágenes como paleta nueva. La compactación no afecta otros formularios.

## Sustituciones de contratos anteriores

| Documento | Sustitución si se aprueba055 |
| --- | --- |
| 052 alcance/flujo/CA-01: orden Mi cuenta, Invitaciones, Contacto y ayuda, salida | Identidad superior y grupos Mi perfil + Invitaciones / Ayuda e información / salida. Mi perfil apunta al mismo destino de Mi cuenta. Configuración aplazada. |
| 052 Contacto y ayuda y CA-04: mailto exacto | La entrada se sustituye por Ayuda e información y navegación a página provisional. El contacto futuro se define en otra spec; no hay envío ni enlace mailto en esa entrada. |
| 052 CA-02/03/05/06 | Se conservan contador, popup/acciones de invitaciones, foco y POST de salida. Se permite solo el nuevo destino de ayuda definido en055, sin ampliar permisos/servicios. |
| 053 alta arriba, acceso sin estanterías, selector y permisos | No se sustituyen reglas funcionales: únicamente densidad visual local de AddShelf. |

No alterar estados históricos de052/053 ni completar sus verificaciones ajenas
a este alcance. Esta spec no equivale a implementar la futura página de footer.

## Criterios de aceptación

- **CA-01:** Menú abierto muestra el marcador y el nombre de usuario arriba,
  y grupos en el orden P-01, con ayuda y salida separadas.
  Mantiene paleta/tipografía de UsTwo, sin tarjetas por fila ni estilo gris copiado.
- **CA-02:** Todas las cuentas muestran el mismo marcador neutro no editable;
  no se solicitan imágenes personales ni existen carga/selector/avatar por usuario,
  nuevos campos o servicio de avatar. El marcador no recibe foco ni anuncio redundante.
- **CA-03:** Mi perfil navega a `/mi/cuenta` y conserva credenciales y estanterías
  actuales. No aparece Configuración ni se divide la página por esta entrega.
- **CA-04:** Invitaciones conserva contador0/N, aviso exterior, popup y acciones
  de aceptar/rechazar, confirmación, errores, foco y feedback actuales sin duplicados.
- **CA-05:** Ayuda e información navega a página real del área privada con
  título, mensaje de construcción y vuelta de P-02; no abre correo. Se conserva
  el acceso privado existente, sin texto legal/contacto/servicios nuevos ni
  presentación de página rota o eternamente cargando.
- **CA-06:** Cerrar sesión sigue al final en rojo legible, foco visible y POST
  actual. Tab/Shift+Tab/Escape y retorno de menú/popup siguen operativos.
- **CA-07:** AddShelf reduce padding inline del botón desde la base0.9rem;
  la altura abierta sin errores disminuye al menos8px a390/1280px en iguales
  condiciones de fuente/zoom. Controles mantienen44×44px, foco y errores sin recorte.
- **CA-08:** Alta conserva campo obligatorio de50 caracteres, etiqueta,
  apertura ante errores, bloqueo durante envío, POST `/espacios`, permisos
  y feedback existentes; funciona con cero estanterías y arriba del selector.
- **CA-09:** En320px y zoom200%, menú y alta admiten usuario/textos largos y
  errores sin scroll horizontal o acciones inaccesibles. Contraste de texto
  ≥4.5:1 y controles/foco≥3:1, verificando contexto real de los temas utilizados.
- **CA-10:** Diff y recorridos de regresión confirman compactación solo local,
  ausencia de lógica avatar/configuración/footer legal y preservación de cuenta,
  invitaciones, salida y selector053. Sin nuevos paquetes ni cambios de datos.

## Decisiones confirmadas por Ángel

- Tomar la composición de la imagen conservando estética de UsTwo, sin lógica
  avatar ni personalización por usuario.
- Mi perfil usa la página actual de cuenta; Configuración se deja para después.
- Conservar Invitaciones y contador.
- Ayuda e información navega a una página provisional con título y vuelta;
  aclaración posterior: incluir un mensaje de pendiente/en construcción.
- Contenido de footer/legal/contacto en otra spec futura; no implementarlo ahora.
- Compactar alta, especialmente padding de Crear estantería.

## Decisiones pendientes

- Ninguna decisión funcional pendiente: Ángel aprueba expresamente spec055
  con P-01/P-02/P-03 y solicita plan/tareas revisados, sin implementar todavía.
- Las decisiones técnicas significativas de la página provisional se llevarán
  al plan para aprobación; no se introduce una nueva política de acceso.

Posteriormente Ángel aprueba plan/tareas y solicita implementar con pruebas y
revisiones, sin navegador, commits, push ni merge. Implementación realizada;
validación visual y medición comparativa de densidad reservadas a Ángel.

## Revisión y validación

Skills aplicadas en definición: ustwo-spec, ustwo-git-flow, frontend-design
y ui-ux-pro-max. Consulta local touch target size: se distingue guía web de
medidas nativas; se mantiene el estándar44px de UsTwo, no se presenta como
un mínimo WCAG universal. Sin instalaciones ni documentación paralela.

Subagente `diseno`, encargo explícito de solo lectura y sin navegador:
revisión de indicaciones, capturas y código APTO como dirección draft. Recomienda
placeholder decorativo común, datos existentes, grupos/separadores, preservar
Invitaciones y compactar solo consumidor sin reducir44px. Decisiones de
navegación inicialmente pendientes resueltas por Ángel como consta arriba;
revisión del delta final APTO por lectura: confirma contrato de navegación,
mensaje provisional claro y comparación de altura homogénea con crecimiento
natural por texto/errores. Sin bloqueos de diseño identificados; no sustituye
aprobación humana de la spec completa. Primer spec_reviewer: BLOCKED únicamente por
aprobación humana pendiente de P-01/P-02/P-03, que concretan composición,
texto/vuelta y objetivo de densidad. Confirma draft preparado para entregar
a Ángel; no identifica otro bloqueo documental ni exige implementar o
resolver detalles técnicos ahora. Tras aprobar Ángel spec055 y P-01/P-02/P-03,
segunda revisión spec_reviewer: PASS, sin bloqueos. No autoriza implementación
ni sustituye aprobación humana del plan posterior.

Verificación futura prevista: menú en0/N invitaciones, usuario largo y
teclado; navegación perfil/ayuda/vuelta/salida; alta vacía/error/envío/éxito,
antes/después de densidad y control de estilos locales. No se han ejecutado
pruebas ni observado la aplicación en navegador para055. Ángel conserva las
pruebas visuales; no abrir ni controlar el navegador.

## Cierre y tramos

Registro histórico del primer draft: tramo de definición iniciado a la hora registrada
arriba mediante reloj local; fin de este tramo documental2026-12-16
18:08:52 CET, Europe/Madrid, UTC+01:00, intervalo3min56s, sin pausa
comunicada. No acredita tiempo efectivo medido. Sin cierre funcional,
estimación final, plan/tareas o implementación autorizados por aquella entrega.

Ángel aprueba posteriormente spec055 completa y sus propuestas y solicita
preparar y revisar plan/tareas, sin implementar. Planificación iniciada el
2026-12-16 18:19:16 CET, Europe/Madrid, UTC+01:00, mediante reloj local.
Plan draft y tareas pending preparados; diseño del plan APTO y plan_reviewer
PASS por lectura, sin bloqueos. Pendiente aprobación humana del plan.
No se modificaron código ni configuración de aplicación ni se ejecutó navegador.
Fin de este tramo documental2026-12-16 18:21:58 CET, Europe/Madrid,
UTC+01:00, intervalo2min42s por reloj local; sin pausa comunicada y sin atribuir
tiempo efectivo medido. No es cierre funcional de la spec.

## Implementación y verificación parcial

Ángel solicita mostrar en el disparador exterior el marcador genérico del
panel y el nombre de usuario visible sin el prefijo `@`. Se conservan el
icono de menú, el contador de invitaciones y el nombre accesible de cuenta.

Inicio de implementación2026-12-16 18:24:14 CET, Europe/Madrid, UTC+01:00.
Único escritor principal. Menú, página privada /ayuda-e-informacion con
metadatos y ajustes locales AddShelf implementados. Sin lógica de avatar,
configuración ni contenido legal/contacto. Plan approved; tareas in_progress.

Node60/60, PHPUnit acotado48pruebas/1153aserciones, build y diff check
correctos. Diseño final APTO por lectura y detector Impeccable sin hallazgos.
No se ejecutó navegador ni se midió el render; evidencia por CA y pendientes
humanos en tasks.md. No se declaran completos densidad8px, táctil, foco,
contraste, zoom o navegación por la sola inspección de código.
Auditoría test_reviewer (17/12/2026): BLOCKED por validación humana pendiente
en móvil y escritorio y medición comparativa de CA-07. Sin fallos deterministas
nuevos identificados. Sin commits, staging, push, merge ni consulta de CI.

Tramo anterior documentado: 2026-12-16 18:24:14–18:27:43 CET,
Europe/Madrid, UTC+01:00 (3 min 29 s entre marcas). La primera auditoría no
produjo dictamen por límite de uso del subagente. Se retoma el 17/12/2026 a
las 00:52:53 CET con la indicación «sigue» de Ángel. No se computa el intervalo
nocturno entre marcas; no se atribuye trabajo efectivo medido.
