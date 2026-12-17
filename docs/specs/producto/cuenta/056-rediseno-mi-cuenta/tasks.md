---
spec: "056"
status: completed
---

# Tareas — 056

Orden propuesto. T-01 → T-02 → T-03 → T-04 → T-05.

- [x] **T-01 — Separar las respuestas de cuenta y configuración** (CA-01, CA-02)
  - Trasladar la consulta de estanterías a Configuración, registrar la ruta
    privada, los metadatos y la clave de Inertia. Mantener el PATCH de cuenta.
  - Evidencia esperada. Visitante redirigido, cuenta autenticada con sus
    credenciales, Configuración con propias y compartidas, estado vacío y
    exclusión de estanterías ajenas.
- [x] **T-02 — Componer las páginas y el acceso desde el menú** (CA-01, CA-02, CA-04, CA-05)
  - Dejar el formulario visible en Mi cuenta. Montar la lista en Configuración
    y añadir su enlace debajo de Mi perfil. Aplicar los iconos y estilos
    existentes y dar a ambas páginas vuelta a Tus estanterías.
  - Evidencia esperada. Revisión del diff, build con el módulo de Configuración
    y recorridos humanos de navegación, foco y anchuras.
- [x] **T-03 — Conservar acciones por rol y retorno de salida** (CA-03, CA-04)
  - Reutilizar los enlaces y el diálogo de AccountShelves. Enrutar la vuelta
    de una salida desde Configuración a su lista mediante un destino fijo.
  - Evidencia esperada. Propietario entra y edita. Miembro entra y puede
    confirmar su salida y recibir el aviso en Configuración. Regresiones
    para permisos y retornos de los demás orígenes.
- [x] **T-04 — Verificar y pasar revisión final** (CA-01 a CA-05)
  - Ejecutar PHPUnit acotado, Node, build y diff check. Pasar revisión de
    diseño y auditoría SDD de solo lectura y registrar las pruebas de Ángel.
  - Evidencia esperada. Matriz de criterios con resultados y limitaciones.
- [x] **T-05 — Actualizar documentación y estado de cierre** (CA-01 a CA-05)
  - Actualizar README, spec, tareas y MEMORY según los resultados y el
    dictamen de revisión. Mantener el registro de 055 aparte.

Ángel aprobó el plan y las tareas y solicitó implementar. La comprobación
visual queda a su cargo.

## Evidencias de implementación

- T-01 a T-03 implementadas. Mi cuenta conserva el formulario y Configuración
  reúne las estanterías por rol. La salida desde Configuración devuelve al
  listado y conserva el aviso. PHPUnit cubre también los retornos anteriores.
- PHPUnit acotado: 50 pruebas y 1.230 aserciones. Node: 60 pruebas. Build
  correcto con el módulo ShelfSettings, registro y componente servidos por
  Vite y diff check correcto. Detector Impeccable sin hallazgos.
- Diseño revisó la separación por lectura. Los símbolos iniciales de las
  acciones se sustituyeron por iconos de línea como los del menú.
- Queda pendiente comprobar las dos páginas en móvil y escritorio, incluida
  la vuelta, los objetivos táctiles, el foco tras salir, los nombres largos
  y los errores de credenciales. La validación corresponde a Ángel.
- Auditoría final BLOCKED por la validación visual pendiente. La revisión
  no encontró un fallo determinista nuevo en la implementación de 056.
  Los ajustes de los huecos derechos de la estantería se verifican aparte.

## Validación final

Ángel confirma que la spec 056 funciona bien en móvil y escritorio.
La auditoría final da PASS y resuelve el bloqueo anterior. La confirmación
es global y conserva los límites de evidencia consignados en la spec.
Las cinco tareas quedan completadas.
