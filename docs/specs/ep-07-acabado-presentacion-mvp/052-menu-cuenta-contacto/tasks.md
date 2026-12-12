---
spec: "052"
status: in_progress
---

# Tareas — 052

- [x] **T-01 — Revisar integración del diálogo y diseño antes de implementar**
  - Criterios: CA-01, CA-03, CA-05, CA-06.
  - Contrastar con revisor de diseño el plan aprobado y leer foco/feedback común.
  - Evidencia: recomendaciones incorporadas sin decisiones nuevas ni backend.

- [x] **T-02 — Actualizar menú compacto y contacto**
  - Criterios: CA-01, CA-02, CA-04, CA-05.
  - Mi cuenta, Invitaciones con número solo si >0, contacto mailto y salida roja
    separada al final. Mantener aviso exterior y POST de salida.
  - Evidencia: JSX/CSS y contraste calculado, sin cambios de permisos.

- [x] **T-03 — Integrar pop-up accesible y respuestas existentes**
  - Criterios: CA-02, CA-03, CA-05, CA-06.
  - Reutilizar FormDialog/InvitationList, controlar apertura/cierre/foco/errores
    y confirmación de rechazo; título único y estado vacío dentro del diálogo.
  - Evidencia: flujos conservados y controles manuales identificados.

- [ ] **T-04 — Verificar y documentar**
  - Criterios: CA-01 a CA-06.
  - Build, regresiones existentes pertinentes, diffcheck, revisión de diseño
    posterior y test_reviewer solo lectura mediante ustwo-verify.
  - Evidencia: resultados reales y comprobaciones humanas pendientes explícitas.
    Sin navegador ni CI; no completar spec mientras falten criterios por verificar.

## Evidencias y pendientes

- Solicitud humana expresa: «empieza la implementacion», después de aprobar
  spec y plan. Diseño previo revisado solo lectura; implementación por root.
- Cambios acotados a AccountMenu JSX/CSS e InvitationList (props opcionales
  showHeading y disabled, conservando valores por defecto de otros consumidores).
- Menú ordenado, contador positivo, mailto exacto y salida POST preservados.
- FormDialog existente fuera del details, título único, Cerrar y Escape,
  retorno a Invitaciones reabriendo menú. Cerrar usa aria-disabled y guard de
  envío para permanecer enfocable como destino tras aceptar.
- El hook común de confirmación cierra padre temporalmente y lo reabre al
  cancelar. Tras éxito, MutationObserver espera retirada de confirmación y
  reabre antes del siguiente frame de entrega de avisos; desconecta al cerrar
  o desmontar. Sin cambios en hooks compartidos.
- `npm.cmd run build`: salida0 después del último ajuste; Vite compila778 módulos.
- PHP85, php.ini local, extension_dir explícito y pdo_sqlite:
  `vendor/bin/phpunit --filter 'ActionFeedbackTest|SharedSpacesTest'`:
  **18 pruebas, 639 aserciones, 0 fallos**, salida0.
- Cálculo de contraste relativo sRGB, rojo #ffb7a8: cota conservadora sobre
  panel claro #5b331ee8 compuesto sobre blanco **5.00:1**; hover de salida
  sobre superficie sólida #3f2518 **8.45:1**. El hover genérico daba4.29:1
  bajo esa cota, por lo que la salida usa superficie sólida del tema.
- Impeccable context ejecutado para AccountMenu y detector estático sobre los
  tres archivos de código: `[]`. No se instalaron hooks ni herramientas.
- `git diff --check` acotado a052 y componentes afectados: salida0. Global
  detectó whitespace en public/robots.txt:19, cambio ajeno al alcance052,
  conservado durante su verificación. Después Ángel autoriza el lote de commits
  con normalización del whitespace en el commit051; pendiente publicación.
- Pendientes humanos: menú móvil/escritorio; estados0/1/N; abrir/cerrar con
  teclado y Escape, aceptar última invitación, rechazar/cancelar, error y
  ubicación de notificación, listas largas y contacto. Sin navegador del agente.
- Revisión final de diseño: sin bloqueos de código en versión actual.
- test_reviewer: cierre BLOCKED por evidencias humanas pendientes CA-01/03/05
  y una nota obsoleta de spec. Corregida documentalmente la nota de aprobación;
  código sin bloqueos adicionales identificados. CA visuales/foco real pendientes:
  no cerrar spec ni marcar T-04 completa hasta recibir esas evidencias.
