---
spec: "040"
status: approved
---

# Plan técnico — 040

## Resumen

Sustituir exclusivamente los cuatro window.confirm aprobados de #54 por un
diálogo propio. Conservar las tres operaciones de servidor, permisos, cascadas
y navegación. Reutilizar la presentación de avisos de #53 y añadir un resultado
efímero acotado a estas acciones para comunicarlo después de navegar.
Sin dependencias ni migraciones. Ángel aprueba el plan completo y solicita
implementar exclusivamente #54. El navegador y el CI quedan a su cargo.

## Decisiones técnicas aprobadas

1. Resultado nativo Inertia flash `shelfActionResult` para las tres operaciones,
   consumido por un host específico de #54 en JournalLayout al llegar a la vista
   destino. Usar el canal efímero existente, no props persistentes, storage,
   eventos globales propios ni un layout persistente nuevo.
2. Extraer el render y reloj de avisos existentes al ámbito común mínimo por
   tener consumidores reales en #53 y #54. Mantener el hook/contexto de invitación
   independiente y su descarte actual. Añadir tono visual rojo independiente
   del significado éxito/error y un destino de portal opcional para errores
   del diálogo, sin construir el sistema global de #55.
3. Diálogo compartido específico de operaciones de estantería con `<dialog>` y
   `showModal`, patrón ya existente. Errores se muestran dentro de su capa modal;
   el éxito se muestra en el host de destino tras cerrar/navegar. Ampliar solo
   la respuesta de sesión expirada a los DELETE incluidos para devolver un 401
   legible en Inertia, conservando la autenticación y las demás rutas.

Ángel aprueba expresamente estas tres propuestas y solicita actualizar el plan
y repetir revisión solo para #54, sin implementar. La aprobación técnica no
equivale a aprobar todavía el plan completo ni autoriza ejecución.

## Componentes afectados

- ShelfManagementMenu: borrar/salir, nombre de activeSpace y datos actuales.
- ShelfMembers: retirar acceso, pasando nombre de estantería además de @usuario.
- AccountShelves: salir de la estantería seleccionada, conservando from_account.
- Nuevo ShelfActionDialog con CSS Module en components, compartido por los tres
  consumidores; hook useShelfActionConfirmation en hooks para intent/solicitud.
- Extraer InvitationNotice a components/NoticeStack con CSS asociado y reutilizar
  invitationNotices como utilidad de reloj de ámbito común, con nombres internos
  coherentes. Actualizar imports y pruebas, sin wrappers ni aliases sin consumidor.
- useInvitationNotices/InviteToShelf: solo adaptación a la pieza compartida;
  conservar request/context guard, colores, pila, tiempos y descarte de #53.
- Nuevo ShelfActionNotices: host de resultados de #54, montado en JournalLayout
  privado. JournalLayout conserva su función de composición y exclusión acotada
  de closeOutside para modal/avisos, no coordina peticiones ni formularios.
- Ajuste aprobado durante implementación: NoticeStackProvider local al
  JournalLayout reúne solo la presentación de #53/#54 en una región visual,
  ordenada por llegada de cada aviso. Cada consumidor conserva su propia pila,
  temporizadores, callbacks de cierre y descarte por contexto. React Context
  comunica únicamente registros de presentación; sin bus global, persistencia,
  servicios nuevos ni migración de otros avisos. Los portales dirigidos al
  diálogo no participan en esa región del documento.
- SpaceController: destroy/removeMember/leave y resultados efímeros; bootstrap
  para respuesta de autenticación estrictamente acotada; SharedSpacesTest.
- README y artefactos de 040; global.css solo si falta un token real necesario.

## Contratos, datos e interfaces

### Operaciones conservadas

| Entrada | Petición actual | Destino actual conservado |
|---|---|---|
| Borrar estantería | DELETE /espacios/{id}, confirmed=true | Dashboard |
| Salir desde menú | DELETE /espacios/{id}/pertenencia | Dashboard |
| Salir desde cuenta | Mismo DELETE, from_account=true | Mi cuenta |
| Retirar acceso | DELETE /espacios/{id}/miembros/{member} | Estantería |

No añadir validación confirmed a las operaciones que no la exigen ni modificar
las restricciones de propietario, middleware o claves foráneas. El diálogo no
es una medida de autorización; peticiones manipuladas siguen verificándose en servidor.

### Resultado después de navegar

- Flash aprobado `shelfActionResult` con id único generado en servidor, action
  (`deleted`, `left`, `member_removed`), spaceId/spaceName capturados antes del
  cambio, memberId y username cuando corresponda, y outcome (`completed` o
  `already_absent` para retirada que no cambió filas). No transmitir secretos.
- Emitir después de completar la operación. Una excepción no produce resultado
  de éxito. Si no había pertenencia que retirar, describir el estado conocido
  sin afirmar un borrado nuevo. No ampliar permisos para obtener etiquetas:
  consultar miembro dentro de la estantería autorizada; si falta, usar mensaje
  contextual de acceso ya ausente, sin revelar datos de una cuenta ajena.
- ShelfActionNotices lee `usePage().flash`, API existente, y consume cada id una
  vez. Esto evita depender de que un listener se monte antes del callback de
  navegación. El flash nativo queda fuera del historial; comprobar restauración
  y recarga, no confiar solo en el nombre del mecanismo.
- Mostrar éxito solo con resultado autoritativo. Los avisos de #54 tienen su
  host y contexto, no se guardan en la pila del formulario de invitación.
  Ambos hosts publican en una sola región visual local, con identidad por
  origen e id y orden de llegada estable: nuevo abajo, antiguo arriba.
  Secuencia aclarada por Ángel: popup de confirmación → resultado confirmado →
  cerrar popup → notificación independiente abajo/derecha en escritorio,
  arriba en móvil. La navegación legítima no debe perder el aviso posterior.
  Tras navegación ajena o cambio de contexto, limpiar avisos antiguos. El aviso
  nuevo de la operación propia se consume en la vista destino, no antes del
  desmontaje del diálogo. No crear un bus global ni migrar otros consumidores.

### Interacción del diálogo y errores

- Hook conserva intent inmutable por apertura: operación, estantería/miembro,
  nombres y disparador. Generación de operación y referencia de contexto
  invalidan callbacks cancelados o desfasados; nunca recalcular el destino a
  partir de una estantería seleccionada después de confirmar.
- Cancelar/Escape antes de enviar: cerrar sin petición. Fondo: no cierra.
  Submit explícito, guardia síncrona además de processing y sin doble petición.
- Durante envío, Confirmar/Cancelar y Escape quedan bloqueados según spec.
  Al llegar error de validación/HTTP/red, finalizar progreso, conservar intent
  y rehabilitar acciones; no repetir la operación automáticamente.
- Error dentro del diálogo: pila roja con el mismo reloj/semántica de #53,
  renderizada en el propio dialog (portal target opcional), no detrás de la
  top layer. Identificar incertidumbre cuando no se conoce el resultado.
- Éxito usa kind success y tono rojo, 6/4 s y role status; fallo usa kind error
  y rojo, 10/8 s y role alert. El color no decide duración ni semántica.
  Mantener pausas/scroll/cierre independientes y no duplicar el anuncio del error.
- Bootstrap: 401 solo para requests Inertia DELETE de las tres rutas aprobadas;
  mantener el tratamiento de invitaciones y la autenticación del resto intactos.
  Errores SQL/HTTP se comunican sin detalles internos ni éxito falso.
- Sin timeout, cancelación remota garantizada ni política de reintentos nueva:
  una solicitud sin respuesta permanece en progreso, limitación ya registrada
  en la spec. Si se necesitara otra recuperación, volver a decisión humana.

## Fases de implementación

1. Comprobar las decisiones técnicas aprobadas; congelar inventario y regresión.
2. Extraer la pila común conservando #53, tono independiente y destino de portal.
3. Añadir diálogo/hook: nombres y consecuencias fieles, rojo saturado, Cancelar
   enfocado al abrir, labels/descriptions asociados, guardias y errores acotados.
   Integrar las cuatro entradas y retirar únicamente sus window.confirm.
4. Añadir resultado flash tras operaciones y host de destino; mantener rutas,
   from_account, permisos y efectos actuales. Probar éxito/no cambio/errores.
5. Verificar y documentar con revisión de diseño previa/posterior y auditoría final.

## Diseño, foco y compatibilidad

- Diálogo fuera de details para no quedar oculto al cerrar un panel; showModal
  aplica capa modal y recorrido de foco nativos. Sin librerías de overlays.
- Usar tokens rojos ya aprobados, bordes fuertes y texto >=4.5:1. Botones con
  verbo explícito y tamaño accesible; 320 px, área segura y contenido desplazable.
- Retorno al disparador si sigue visible/enfocable; si falla focus, comprobar
  activeElement y recorrer summary ascendentes. Si el elemento desaparece o
  hay navegación, enfocar encabezado principal visible de destino mediante
  referencia acotada a esa operación, no un reenfoque global de todas las visitas.
- No ejecutar por Enter al abrir; foco inicial en Cancelar. En procesamiento
  no cerrar por Escape/fondo; al fallar se puede cancelar y recuperar foco.
- Los avisos dentro de dialog deben poder cerrarse sin activar Cancelar ni
  enviar el form. Si su cierre tenía foco, devolverlo a un control disponible
  del propio diálogo abierto, nunca al formulario que queda detrás de la capa
  modal; no reenfocar controles ocultos ni cerrar la confirmación por ese cierre.
- Conservar posiciones/umbral/tiempos/pila saturada aprobados. No introducir
  animaciones obligatorias; respetar movimiento reducido en las existentes.

## Estrategia de pruebas y criterios

| Criterio | Evidencia prevista |
|---|---|
| CA-01 | Inventario de las cuatro entradas y textos con nombre/@usuario; consecuencias de cascada, salida y retirada diferenciadas. |
| CA-02 | Pruebas de coordinación: abrir/cancelar sin solicitud, confirmación única, bloqueo/recuperación, callbacks desfasados; checklist humano de Escape/fondo. |
| CA-03 | PHPUnit: flash correcto solo después de cambio confirmado, error/no cambio/sesión; host de destino, recarga e historial sin repetición; rojo con semántica y tiempos correctos. |
| CA-04 | Revisión DOM/código y checklist de Ángel: Tab, foco inicial/retorno, disparador desaparecido/details cerrado, error en top layer, móvil 320/767/768 y escritorio. |
| CA-05 | SharedSpacesTest: permisos de propietario/miembro/ajeno, confirmed en borrado, from_account, aislamiento, cascadas y no cambios en cancelación. |
| CA-06 | rg de window.confirm, Node/build y regresión de invitaciones; confirmaciones propias y retirada de invitaciones sin alteraciones. |

Controles derivados del proyecto: node --test tests/Frontend/*.test.js;
npm.cmd run build; PHP 8.5 independiente con extension_dir real y pdo_sqlite,
vendor/bin/phpunit --filter SharedSpacesTest --testdox y suite completa si
hay cambios backend o fallos que lo justifiquen; Prettier instalado y diff --check.
Antes de PHPUnit comprobar testing, SQLite :memory:, DB_URL vacía y ausencia
de caché de configuración; no datos locales/Supabase ni instalaciones nuevas.
No detener ni reconfigurar servidores del usuario. Si el build requiere parar
Vite según README, coordinarlo antes; Node/build no acreditan teclado ni visual.

No abrir navegador ni consultar CI. Entregar a Ángel un checklist de los cuatro
flujos y sus casos de error/foco/móvil y registrar solo resultados que confirme.
Sin runner DOM nuevo. Las pruebas Node deben ejercitar reglas reales de
coordinación/presentación extraídas, no duplicar constantes o inspeccionar JSX.

## Documentación y cierre

Actualizar README de estanterías/cuenta al verificar y mantener evidencias en
tasks.md, fechas/horas y valor GitHub Projects en spec.md, pendientes en MEMORY.
Sin informes paralelos. Al cerrar, trasladar y publicar automáticamente los
artefactos cerrados en documentation según autorización permanente documentada
en UsTwo-docs/docs/proceso-sdd.md. No atribuir permiso de commit de código, push
a dev, integración, despliegue ni borrado de ramas a la aprobación de este plan.

## Riesgos y medidas

- Flash/host y extracción común están aprobados; verificar su integración y
  regresión de #53 sin ampliar a un sistema global de #55.
- top layer de dialog puede ocultar avisos en body: target dentro del modal en fallos.
- Nombre/contenido pueden cambiar entre apertura y envío: destino fijo por id,
  resultado del servidor y no cambiar reglas de negocio sin otra aprobación.
- Pérdida de permisos o cuenta/miembro ya ausente: no éxito ficticio ni datos ajenos.
- Foco y avisos tras navegación: pruebas específicas y validación humana, sin
  confiar solo en revisión estática. Preservar descarte del contexto de #53.
- Solicitud sin respuesta bloquea botones por decisión aprobada; informar esta
  limitación, no añadir timeout ni prometer cancelación remota sin autorización.

## Estado de revisión

Spec aprobada. Diseño: APTO para presentar,
condicionado a decisiones técnicas, sin bloqueos adicionales. Incorporada la
precisión de conservar foco dentro del diálogo al cerrar un aviso de error.
Primera revisión plan_reviewer: BLOCKED por aprobación pendiente de las tres propuestas:
shelfActionResult/host de destino, extracción NoticeStack/reloj y diálogo con
errores en capa modal/401 acotado. Riesgos de integración: consumo único del
flash, miembro ya ausente sin revelar datos ajenos y recuperación de foco.
Ángel aprueba después las tres propuestas técnicas. Segunda revisión
plan_reviewer: PASS, sin bloqueos. Diseño/usabilidad: APTO por lectura.
Riesgos de verificación: consumo único del flash tras navegación/historial,
descarte de #53, foco dentro del modal al cerrar avisos y validación manual
de Ángel para móvil/teclado/capa modal. Ángel aprueba el plan completo y solicita
implementar exclusivamente #54; tareas en curso.
