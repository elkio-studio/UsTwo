---
spec: "052"
status: approved
---

# Plan técnico — 052

Ángel aprueba expresamente plan y tareas tras revisión técnica PASS y revisión
de diseño sin bloqueos. Después solicita expresamente empezar la implementación.

## Resumen

Modificar AccountMenu y reutilizar FormDialog e InvitationList. Sin nuevas rutas,
servicios, dependencias ni cambios de datos. Spec aprobada; implementar solo
tras aprobación del plan y solicitud expresa.

## Componentes afectados

- AccountMenu.jsx y su CSS Module: orden, contador, contacto y botón de salida;
  ciclo de modal y retorno del foco.
- InvitationList.jsx: permitir omitir el encabezado repetido en este contexto
  mediante prop opcional conservando el comportamiento actual por defecto.
- FormDialog y ActionFeedback/ActionConfirmation se reutilizan sin alterar su
  contrato global. Evitar cambios compartidos si basta el consumidor.
- Artefactos052 y MEMORY: evidencias, estado y pendientes.

## Contratos, datos e interfaces

- Mantener props `invitations`, `errors.invitation`, `sessionUsername` y endpoints.
- Fila como botón nativo: «Invitaciones» más insignia solo si length > 0;
  sin cero ni texto vacío. Mantener el aviso exterior existente y un único
  anuncio contextual accesible de cambios, sin duplicar regiones live.
- Contacto: enlace literal `mailto:elkiostudio@gmail.com`; Mi cuenta a
  `/mi/cuenta`; salida POST `/salir` al final, tras separador.
- Modal FormDialog fuera del details, título único «Invitaciones», botón
  Cerrar, Escape, showModal y foco inicial dentro. No modificar navegación.
- Cerrar details al abrir modal; al cerrar modal reabrir el menú y enfocar el
  botón Invitaciones, para que el destino no quede oculto. Escape dentro del
  modal no debe propagarse y cerrar también el menú restaurado.
- Mantener el flujo común de rechazo: confirmación modal toma el foco y vuelve
  a la invitación al cancelar. El hook existente cierra temporalmente el diálogo
  padre y lo reabre al cancelar; no interpretar ese cierre técnico como cierre
  del usuario ni ejecutar restoreFocus exterior. Tras éxito esperar cierre de
  confirmación, reabrir el padre y enfocar Cerrar o título.
- Errores dejan pop-up abierto y feedback visible en el diálogo activo. Revisar
  cómo ActionFeedback ubica avisos antes de adaptar el consumidor. Mantener
  bloqueo durante envío según contrato actual, sin doble envío.
- Estilo cálido existente, controles mínimos44px, alto máximo y scroll interno;
  texto rojo de salida con token existente contrastado, foco y hover visibles.
  Explicitar tokens del modal si no hereda los del panel. Sin !important.

## Fases de implementación

1. Revisión de diseño previa y análisis del flujo común de feedback/foco.
2. Menú compacto y diálogo de invitaciones con acciones actuales.
3. Pruebas y compilación; revisión de diseño del resultado y ustwo-verify.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
|---|---|
| CA-01 | Orden literal, separador, revisión de JSX/CSS y comprobación humana móvil/escritorio. |
| CA-02 | Estados0/1/N en JSX; contador oculto al llegar a cero y botón aún disponible. |
| CA-03 | Regresiones existentes de invitaciones y feedback; comprobación humana modal, Escape, foco, aceptar, rechazar, cancelar, error y última invitación. |
| CA-04 | Revisar href literal y enlace visible; no enviar correo de prueba. |
| CA-05 | POST y texto preservados; calcular contraste del token rojo/superficie; foco y targets en CSS; comprobar teclado con usuario. |
| CA-06 | Diff sin backend/permisos/endpoints; pruebas PHP existentes pertinentes. |

Derivar pruebas PHP de métodos reales con invitaciones en MvpTest antes de
ejecutar su filtro; no crear snapshots que solo repliquen el JSX. Ejecutar
`npm.cmd run build` y `git diff --check`. Si se extrae lógica compleja que
requiera pruebas, usar infraestructura Node existente sin nuevas dependencias.
No añadir abstracciones solo para probar condiciones triviales del contador.

No abrir navegador ni consultar CI. El usuario verifica render y teclado;
registrar esos controles como pendientes hasta su confirmación. Una compilación
no acredita modalidad ni gestión real de foco en navegador.

## Documentación

Mantener evidencias en tasks y estado inmediato en MEMORY. No crear guía de
correo: mailto no incorpora un remitente propio ni configuración DNS. Registrar
horas recuperables y descontar pausas sin inventar el inicio anterior.

## Despliegue y compatibilidad

Entrega en rama de auditoría ya autorizada. Sin modificaciones de .env,
instalaciones, commit, integración ni despliegue implícitos. Los demás cambios
pendientes de la rama se conservan; verificación final acotada a052.

## Riesgos y medidas

- restoreFocus actual siempre vuelve al summary: adaptarlo solo al contexto
  del modal para evitar pérdida de foco al responder.
- Confirmación encima del pop-up: comprobar orden modal y notificaciones con
  los componentes comunes, incluyendo cancelación y fallo.
- Móvil y nombres largos: limitar altura, permitir scroll y ajuste de texto.
- mailto depende del dispositivo; no afirmar éxito de envío.
