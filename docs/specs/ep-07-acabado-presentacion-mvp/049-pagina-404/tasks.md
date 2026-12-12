---
spec: "049"
status: in_progress
---

# Tareas — 049

Plan/tareas aprobados por Ángel e implementación solicitada expresamente.
Revisión previa de diseño/usabilidad y plan_reviewer deben quedar registradas
en plan.md antes de implementar. Único escritor: agente principal.

- [x] **T-01 — Crear la página propia y registrar su resolución**
  - Criterios: CA-01, CA-04, CA-05.
  - Evidencia esperada: componente/CSS Module, logo local con reserva de espacio,
    un h1, textos/título y tres destinos aprobados; responsive, foco y carga
    diferida de página; mapeo de nueva página en el finder de pruebas existente.
    Sin modificar layouts compartidos ni048.
- [x] **T-02 — Integrar respuesta404 conservando los contratos existentes**
  - Dependencia: T-01.
  - Criterios: CA-02, CA-03, CA-04.
  - Evidencia esperada: HTML e Inertia con404 real, HEAD vacío, JSON conservado,
    versiones coherentes y sin redirección automática a inicio. Otros errores,
    métodos y rutas protegidas mantienen su tratamiento.
- [x] **T-03 — Probar HTTP, navegación y regresiones; compilar**
  - Dependencia: T-02.
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-06.
  - Evidencia esperada: EntryPointsTest ampliado y correcto, comprobación GET/HEAD
    con curl y build correcto. Ruta pública /pagina-inexistente/404 y visita
    Inertia comprobadas, sin credenciales ni datos de producción.
- [ ] **T-04 — Verificar diseño, accesibilidad y salida del error**
  - Dependencia: T-03.
  - Criterios: CA-01, CA-03, CA-04, CA-05.
  - Evidencia esperada: móvil390×844/escritorio1440×900, teclado, foco, contraste,
    logo y enlaces; sin overflow. Navegación posterior operativa, sin modal de
    respuesta no Inertia. Revisión final de diseño de solo lectura.
- [ ] **T-05 — Documentar y realizar verificación final**
  - Dependencia: T-03/T-04.
  - Criterios: CA-01 a CA-06.
  - Evidencia esperada: ustwo-verify y test_reviewer de solo lectura, diff limpio,
    trazabilidad criterio/prueba/evidencia y artefactos actualizados. Entregar
    URL/comando de status. Registrar cierre y tramos solo si procede; sin
    commits/publicación/CI y sin cerrar048.

## Evidencias y pendientes

T-01/T-02 implementadas en NotFound, app.jsx y bootstrap/app.php. T-03 tiene
7 pruebas/58 aserciones EntryPointsTest y32 pruebas/954aserciones de regresión
correctas, build y diff check correctos. T-04 solo parcial:
escritorio/teclado observados, comprobación visual móvil pendiente. Ángel
reserva expresamente la verificación visual y prohíbe abrir/controlar navegador
para comprobar. No volver a usarlo ni cerrar esta tarea sin su resultado.
Test_reviewer no encuentra bloqueos de código y deja cierre BLOCKED por la
validación visual humana de T-04/CA-05. T-05 depende de ese resultado; no
marcar spec/tasks completed ni solicitar navegador para sustituir a Ángel.
