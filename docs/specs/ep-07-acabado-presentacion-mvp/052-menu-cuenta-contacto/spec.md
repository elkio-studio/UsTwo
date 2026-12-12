---
id: "052"
title: "Menú de cuenta compacto y contacto"
status: approved
---

# 052 — Menú de cuenta compacto y contacto

Inicio del artefacto: **12/12/2026 20:44:29 CET**, Europe/Madrid, reloj de
sesión. No representa el inicio anterior de conversación, aún no recuperado.
Rama autorizada de auditoría: `feat/auditoria-web-doce-puntos`.

## Problema y objetivo

AccountMenu muestra permanentemente un bloque grande de invitaciones aunque
esté vacío. Simplificarlo y ofrecer contacto sin ocupar la estantería.

## Alcance incluido

- Orden: Mi cuenta, Invitaciones, Contacto y ayuda; separador y Cerrar sesión.
- Cambiar solo el enlace «Editar cuenta» del menú por «Mi cuenta».
- Cerrar sesión con texto rojo usando la paleta existente, contraste suficiente
  y foco visible; conservar POST y funcionamiento actual.
- Contacto y ayuda abre `mailto:elkiostudio@gmail.com`, sin envío automático,
  formulario, servicio externo nuevo ni datos privados en la URL.
- Fila «Invitaciones» sin texto adicional ni contador cuando no hay pendientes;
  con pendientes muestra solo el número, sin la palabra «pendientes».
- Conservar aceptar/rechazar, confirmación y feedback existentes.

## Alcance excluido

Correo desde dominio propio, SPF/DKIM/DMARC, cambios de autenticación,
permisos o endpoints, rediseño de la estantería, nuevas dependencias y despliegue.
El enlace de contacto en la pantalla de acceso fue una recomendación anterior,
no una decisión confirmada; queda fuera de esta entrega.

## Actores

Usuarios autenticados, con o sin invitaciones pendientes.

## Flujo principal

1. Abrir el menú y encontrar las cuatro opciones en el orden confirmado.
2. Mi cuenta navega a `/mi/cuenta`; Contacto y ayuda invoca el correo indicado.
3. Invitaciones abre un pop-up con las invitaciones actuales y sus acciones.
4. Cerrar sesión ejecuta la acción actual, situada al final y en rojo.

## Interacción confirmada por Ángel

- Cero: «Invitaciones»; con pendientes: «Invitaciones · N».
- Al pulsar Invitaciones se abre un pop-up; no un desplegable en el menú ni
  una página nueva. Reutilizar la presentación de diálogos existente.
- El mensaje vacío aparece solo dentro del pop-up si no hay invitaciones;
  no ocupa espacio permanentemente en el menú.
- Conservar el aviso existente en el disparador exterior del menú. Cambios del
  contador se anuncian con contexto sin duplicar regiones live.
- Ante errores de invitación, mantener el pop-up abierto para mostrar el error;
  al responder conservar foco válido y feedback, incluso al retirar la última.
- Pop-up con título accesible, cierre explícito y Escape, foco contenido mientras
  está abierto y retorno a Invitaciones al cerrar. Conservar la confirmación de
  rechazo sin superponer diálogos con focos activos en conflicto.

## Flujos alternativos y errores

- Sin aplicación de correo configurada: mailto depende del dispositivo; no
  afirmar que se ha enviado un mensaje ni añadir notificación falsa de éxito.
- Nombres largos y móvil: texto adaptable, sin desbordamiento horizontal.
- Cerrar el menú con Escape conserva retorno de foco al disparador.
- Rechazo cancelado o fallo mantiene la invitación conforme al contrato actual.

## Reglas de negocio y casos límite

No nuevas reglas de aceptación o rechazo. Rojo no es el único identificador
de la salida: el texto «Cerrar sesión» permanece explícito. Usar estados hover,
focus-visible y controles de al menos el mínimo existente (44px), sin !important.
No modificar el encabezado «Editar cuenta» del formulario de cuenta.

## Criterios de aceptación

- **CA-01:** orden confirmado y separación de la salida presentes en móvil y escritorio.
- **CA-02:** sin pendientes la fila solo muestra «Invitaciones», sin cero ni
  texto de estado; con N pendientes muestra solo el número real junto al nombre.
- **CA-03:** el pop-up se abre con teclado/puntero, muestra las invitaciones y
  conserva aceptar, rechazar, confirmación y feedback; admite cierre explícito
  y Escape, errores visibles, foco contenido y retorno válido al cerrar.
- **CA-04:** contacto apunta exactamente a `mailto:elkiostudio@gmail.com`.
- **CA-05:** salida roja legible sobre panel, con foco visible y POST conservado;
  navegación por teclado y Escape siguen operativos.
- **CA-06:** no cambiar permisos, servicios, endpoints ni mensajes de envío.

## Decisiones aprobadas

Ángel confirma orden, aviso de invitaciones con/sin pendientes, salida roja
al final y correo elkiostudio@gmail.com en el chat.
Después concreta: sin texto cuando no hay pendientes, solo número cuando hay
y pop-up para ver y gestionar las invitaciones. Sustituye la propuesta previa
de desplegable y textos «Sin pendientes»/«N pendientes».

## Decisiones pendientes

Ninguna de producto identificada. Ángel aprueba expresamente esta versión
tras revisión spec_reviewer PASS, aprueba después el plan y solicita implementar.
Implementación realizada; verificación humana de interfaz y cierre pendientes.

## Referencias de diseño

Conservar identidad cálida y panel actual, tipografía y controles existentes;
reducir jerarquías y espacio vacío sin añadir decoración. Consulta local
ui-ux-pro-max, «live badge count screen reader»: anunciar cambios con contexto
sin mover foco ni duplicar anuncios. frontend-design aplicada en modo de
refinamiento del componente existente. Revisión de diseño realizada solo lectura:
recomienda estados compactos, insignia exterior, rojo claro contrastado, foco
válido tras respuestas y errores que abran el detalle, scroll con muchas
invitaciones y un único anuncio contextual. Las alternativas anteriores de
desplegable o detalle con «Volver» quedan descartadas por la decisión posterior
de Ángel de abrir un pop-up. Revisión de diseño del delta realizada:
reusar FormDialog e InvitationList evitando títulos duplicados; modal fuera
del details con colores del tema explícitos; adaptar restoreFocus actual para
no enfocar el menú exterior mientras siga abierto el pop-up. Cierre del menú
al abrir el modal debe conservar un destino de retorno visible y enfocable.
Al cancelar rechazo, volver a su acción; si la invitación desaparece, mover
foco al título o Cerrar. Feedback visible dentro del diálogo activo y scroll
para listas largas. Estas son restricciones de accesibilidad del contrato,
no autorización de implementación.
