---
spec: "054"
status: approved
---

# Plan técnico — 054

## Resumen

Implementar exclusivamente el contrato de [spec.md](spec.md), aprobado por
Ángel el 16/12/2026. Ampliar la presentación existente y conservar emisores,
identidades, contexto y relojes. React/JSX y CSS Modules actuales, sin paquetes,
servicios, almacenamiento ni contratos backend nuevos. Este plan propone los
detalles técnicos locales para aprobación; no autoriza escribir código.

## Componentes afectados

- `NoticeStackSurface/NoticeStackSurface.jsx` y su CSS Module: estado local de
  expansión por host, controles, lista, posición, fragmentos, interacción y
  pausas de grupo/cobertura. Mantener el portal y ajuste de cabecera actuales.
- `NoticeCard/NoticeCard.jsx` y su CSS Module: representación cubierta/legible,
  dos capas de fondo, cierre, foco y anuncios independientes de visibilidad.
- `NoticeStack/NoticeStack.jsx`: conservar agregación de fuentes e identidad
  compuesta; adaptar únicamente si la presentación necesita canalizar cierre
  y pausas sin perder el origen.
- `useNoticeReading.js`: ancla por identidad para orden responsive y
  seguimiento del extremo reciente solo cuando no se está leyendo.
- `noticeStack.js`: retirar `discardPreviousMobileNotices` y conservar motor
  de relojes y API `push/close/pause/resize/setHidden/clear`. Ubicar aquí solo
  cálculos puros de presentación que requieran prueba; no crear otro almacén.
- `useActionNotices.js` y `utils/shelfActions.js`: revisar el retorno actual
  de foco al cerrar para que no compita con el nuevo retorno dentro de pila.
- `feedbackMessages.js`: añadir únicamente nombres de controles de grupo al
  catálogo común; conservar mensajes de resultado y error.
- `resources/css/global.css`: definir, si hacen falta, variables específicas
  de notificación consumidas por los módulos, sin sustituir tokens compartidos
  por confirmaciones/acciones. Inspeccionar consumidores antes de modificar.
- `tests/Frontend/invitationNotices.test.js`: sustituir pruebas del descarte
  móvil y ampliar regresiones de presentación/pausas; conservar demás pruebas.

## Contratos, datos e interfaces

Delta final solicitado expresamente por Ángel: eliminar por completo ambos
botones de grupo en todos los dispositivos, incluyendo versión oculta.
Sustituye cualquier referencia previa de este plan a botones/controles de grupo:
la región recibe Tab, nombre accesible con cantidad/estado/instrucciones y foco
visible; Enter/Espacio en la propia región alternan, sin capturar cruces; Escape
pliega y devuelve foco a región. No asignar aria-expanded a role=region ni crear
un botón envolviendo otros botones. Retirar catálogo/CSS/ref/ARIA sin consumidores.
Los retornos a uno/cero conservan foco útil y no reabren por el hover vigente.

Delta aprobado por Ángel durante implementación: en móvil no hay controles
visibles de mostrar/plegar en uso táctil; se revelan solo al enfocar con teclado.
El toque en pila abre, fuera pliega sin interceptar la acción; la apertura táctil
deja correr los cooldowns. Mantener pausa por foco de teclado, cobertura en
plegado y documento oculto. Sustituye las referencias siguientes a pausa de
apertura explícita y control visible únicamente para móvil. Ángel se reserva
pruebas de navegador; el agente no lo abre ni maneja desde esa instrucción.

No cambian `notice.id`, `arrival`, `kind`, `tone` ni `message`, ni el contrato
de resultados. La identidad global sigue incluyendo fuente e ID local.
Ordenar una copia para presentar: escritorio antiguo a reciente, móvil al
revés; nunca alterar la llegada original ni cambiar keys al expandir.

Estado de presentación por `NoticeStackSurface`, separado de los relojes:
apertura explícita, puntero dentro y foco dentro. La expansión visible deriva
de esas causas; al plegar explícitamente se suprime la reapertura por el foco
devuelto al control y por el hover aún presente hasta una nueva entrada o
activación. El control de grupo sigue alcanzable con teclado en plegado.
Escape solo se consume al plegar una pila abierta desde dentro de ella.
Cuando hay uno o cero se retiran los controles de grupo y sus estados sin
retener pausas artificiales; el foco migra según spec antes de ocultar controles.

Con más de uno, pila plegada muestra reciente completo y hasta dos fragmentos
de sus predecesores inmediatos, con contador de todos los activos. Las tarjetas
más antiguas siguen retenidas; no se cierran ni tienen controles enfocables
cubiertos. Mantener una única instancia keyed por aviso y un único anuncio de
llegada; separar el contenido interactivo oculto del anuncio accesible si es
necesario para no silenciar llegadas cubiertas. No duplicar nodos live al abrir.

La superficie sincroniza motivos de pausa con `stack.pause` para cada ID:
lectura de grupo, apertura explícita y cobertura. Una entrada nueva recibe las
causas vigentes antes de permitir consumo significativo del reloj; la retirada
de una causa no libera las otras. Limpiar motivos propios al cambiar host o
desmontar, conservando pausa de documento oculto y limpieza de contexto.
No reiniciar relojes ni cambiar tiempos nominales/proporción de `resize`.
El motor conserva su independencia: las pausas de grupo se aplican desde la
superficie, no convierten una pausa individual en una pausa global del motor.

El cierre usa el callback de origen una sola vez. Coordinar con su retorno
existente: enfocar un cierre visible alternativo/control de grupo antes de
retirar el aviso si procede; usar el retorno contextual existente solo al
quedar vacía la pila. Si ya hay foco útil fuera, no moverlo. No eludir el
confinamiento de `dialog` ni introducir otro gestor global de foco.

## Fases de implementación

1. **Análisis acotado y regresiones:** confirmar hosts/consumidores, cierres y
   tokens usados; reemplazar expectativas del descarte por retención y
   preparar cálculos comprobables dentro de los módulos existentes.
2. **Composición e interacción:** implementar orden, contador, 0/1/2/3/20,
   apertura por hover/toque/teclado, control de plegado y Escape local. Una
   superficie común para documento y diálogo.
3. **Ciclo de lectura:** integrar pausas acumulables/cobertura, foco y ancla,
   nuevas llegadas, cierre arbitrario, expiración y cambios de breakpoint.
4. **Acabado visual:** base marrón opaca con sobrecapa semitransparente mediante
   capa CSS separada no interactiva; texto/controles por encima y opacos.
   Usar tokens existentes y variables específicas, alfa 25–45 %, transición
   reversible 150–250 ms, movimiento reducido inmediato. No usar `!important`.
5. **Verificación y revisión:** pruebas Node existentes, build, recorridos
   reales y evidencias por criterio; revisión de diseño y `ustwo-verify` con
   `test_reviewer` de solo lectura. Reparaciones vuelven al único escritor.

## Estrategia de pruebas y criterios

No hay runner DOM ni biblioteca nueva autorizada. Pruebas Node cubren lógica
pura/relojes; no se usan como prueba de teclado, contraste o lector de pantalla.
Los recorridos interactivos se documentan como pendientes hasta observarlos.

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Orden/retención con IDs intercalados en Node; capturas de pila en 320, 390, 767, 768 y 1280 px, ambos hosts. |
| CA-02 | Hover continuo por tarjetas/huecos/control, salida con/sin foco y apertura explícita; inversión rápida de transición. |
| CA-03 | Toque real o emulado declarado en móvil: desplegar/plegar y cruz sin propagación, orden reciente arriba. |
| CA-04 | Estados 0/1/2/3/20 y contador; geometría distinguible con igual texto/tono; nombres/estado y objetivos 44 × 44 px. |
| CA-05 | Tab/Shift+Tab, Enter/Espacio/Escape, retorno 3→2→1→0 y plegado con foco en antiguo; Escape dentro/fuera de pila modal. |
| CA-06 | Inspección de capas/alfa y contraste compuesto: texto ≥4.5:1 y controles/foco ≥3:1, éxito/error, documento/diálogo. |
| CA-07 | Node para kind/tone/tiempos; lector de pantalla para una llegada/aviso aun cubierto, sin repetición por expansión o resize. |
| CA-08 | Reloj controlado y política pura: motivos simultáneos, nuevas llegadas pausadas, cubiertos, reanudación, documento oculto, resize y desmontaje. Comprobar integración en superficie. |
| CA-09 | 20 mensajes largos, 320 px y zoom 200 %, scroll/plegado alcanzables, llegada/cierre durante lectura sin perder foco/ancla. |
| CA-10 | Error general en diálogo existente: host dentro, sin duplicados/backdrop/fuga de foco. Error de campo continúa inline. |
| CA-11 | Observar duración/reversibilidad de entrada/cierre/expansión/plegado y preferencia reducida sin desplazamiento/escala. |
| CA-12 | Regresiones Node de feedback y limpieza/contexto; recorrido de navegación propia/historial y revisión de diff acotado. |

Comandos derivados del repositorio: `node --test tests/Frontend/*.test.js`,
`npm.cmd run build` y `git diff --check`. No instalar herramientas ni inventar
lint/runner. En esta fase solo se revisan documentos; los comandos de aplicación
se ejecutarán tras autorización de implementación. No hay migraciones ni
necesidad de tocar `.env` o bases de datos reales.

Para recorridos posteriores usar entorno local ya autorizado o validación
humana de Ángel; no iniciar servicios ni abrir navegador sin autorización
aplicable. Registrar navegador, tamaño, zoom, tipo de entrada, lector y
preferencia de movimiento realmente comprobados. Si faltan medios, no cerrar
los criterios con build o lectura estática; registrar la limitación.

## Documentación

Actualizar estos artefactos y MEMORY con evidencias reales. Al completar la
implementación, actualizar la descripción vigente de notificaciones en README,
evitando duplicar contratos. Conservar 041 como histórico completed; 054 ya
identifica sus sustituciones. No generar informes paralelos por defecto.

## Despliegue y compatibilidad

Cambio frontend en los recursos compilados existentes. Sin backend, migración,
persistencia, fuentes ni servicios nuevos. No ejecutar publicación desde esta
tarea; commits y demás operaciones Git siguen sus autorizaciones separadas.
Ángel verifica CI; no consultarlo. Una reversión futura de código requiere
autorización y debe conservar datos/contratos, sin reparación Git automática.

## Riesgos y medidas

- Pausa cubierta y llegada nueva: aplicar política por identidad/origen antes
  del consumo y probar liberación correcta; jamás descartar por cantidad.
- Retorno de foco actual en `useActionNotices`: coordinarlo con la superficie
  para evitar doble enfoque y salida del diálogo.
- Reapertura al devolver foco/hover: distinguir interacción nueva de la que
  acaba de plegar; probar clic/Escape con ratón aún sobre la pila.
- Medidas/scroll/animación: mantener ancla, contenido completo y controles
  dentro del área utilizable. Verificar cambios rápidos y zoom, no solo alto fijo.
- Tokens de aviso usados fuera de pila: introducir solo variables específicas
  donde sea necesario y verificar confirmaciones sin cambiar su acabado.
- Vídeo no accesible: se verifica contrato escrito aprobado, sin atribuir
  fidelidad audiovisual. Ninguna decisión pendiente depende de ese archivo.

## Revisiones y estado

Plan draft y tareas pending. Revisión de diseño/usabilidad del plan: APTO por
lectura, sin bloqueos. `plan_reviewer`: PASS, sin bloqueos; confirma cobertura
CA-01 a CA-12 y ausencia de arquitectura/dependencias/contratos nuevos.
Revisores de solo lectura, sin ejecución ni observación de interfaz. Sus riesgos
de foco, anuncios cubiertos, pausas, ancla y contraste se mantienen en las tareas;
se aclara el estado histórico de aprobación en la spec. Vídeo inaccesible.
Ángel aprueba expresamente plan y tareas y solicita implementar el 16/12/2026.
No autoriza commits, push ni merge. Implementación iniciada por único escritor.
