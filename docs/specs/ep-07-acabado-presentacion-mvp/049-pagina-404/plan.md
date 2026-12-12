---
spec: "049"
status: approved
---

# Plan técnico — 049

## Resumen

Personalizar los404 de navegación HTML con la página Inertia/React del stack
actual. Conservar HTTP404 y JSON, sin alterar rutas o autenticación. Spec049
aprobada expresamente por Ángel. No implementar hasta aprobar este plan y
recibir solicitud expresa. No continuar ni reparar los cambios de048.

## Componentes afectados

- `resources/js/pages/Errors/NotFound/NotFound.jsx` y CSS Module: no hay una
  página propia de error; nueva pareja siguiendo la estructura existente.
- `resources/js/app.jsx`: registrar resolución de `Errors/NotFound`, manteniendo
  carga diferida y callback de títulos actual.
- `bootstrap/app.php`: integrar renderizado exclusivamente para404 HTML de
  navegación, conservando callbacks existentes y selección JSON.
- `tests/Feature/EntryPointsTest.php`: contratos de error y puntos de entrada.
  Usar pruebas existentes de sesiones/espacios si afecta a su cobertura.
- `tests/TestCase.php`: añadir al mapeo existente el nombre Inertia de la nueva
  página y su archivo anidado, para que assertInertia pueda verificarla.
- Reutilizar `public/favicon.svg`, tokens de `resources/css/global.css` y
  `ActionLink`; no modificar el layout de acceso para hacerlo genérico.

## Contratos, datos e interfaces

- Página `Errors/NotFound`, sin requerir props de usuario, invitaciones o
  estantería. Mensaje genérico; no copiar la URL solicitada ni detalles de error.
- Handler de404 de Laravel en el punto de extensión de excepciones existente.
  Solo GET/HEAD HTML, incluida navegación Inertia. Si espera JSON o es api/*,
  dejar el tratamientoJSON existente. No capturar todos los errores ni
  reemplazar401/403/405/500, formularios o redirecciones de acceso.
- Devolver respuesta Inertia con status404 explícito, sin redirección al inicio
  ni ruta artificial con200. Mantener cabecera/protocolo Inertia para sus visitas
  y HTML para carga directa; comprobar HEAD sin cuerpo.
- Reutilizar resolución de versión de assets del middleware Inertia existente
  si el error se produce antes del middleware de ruta; no crear un segundo
  cálculo de versiones. Verificar navegación posterior sin modal ni bucle.
- Sin migraciones, consultas de catálogo, cambios de sesión, .env, permisos,
  dependencias o endpoints de negocio. La página puede renderizar sin usuario.

## Fases de implementación

Precondiciones: revisión previa de diseño/usabilidad del plan y tareas y
plan_reviewer de solo lectura; aprobación humana del plan y solicitud expresa
de implementación. El agente principal conserva todas las escrituras.

1. **Página y registro.** Crear componente y CSS Module y registrar resolución
   de página. Usar `Head` con «Página no encontrada», que el callback existente
   completa con UsTwo. Importar global.css desde la página conforme a convención.
   Reutilizar lunaSVG con64×64 o caja proporcional reservada; alt vacío si el
   nombre UsTwo ya está junto a ella. Un h1 «No encontramos esta página»,404
   visible y explicación aprobada. Acción «Volver al inicio» a `/`; navegación
   secundaria «Mi cuenta» y «Créditos» con sus rutas aprobadas. Columna compacta,
   paleta cálida y fuentes locales existentes; acción principal claramente
   diferenciada y enlaces secundarios sin tarjetas/recuadros decorativos.
   Adaptar márgenes y controles táctiles; foco visible y foco al encabezado al
   entrar, sin animación nueva ni atrapar el teclado. No usar !important.
2. **Respuesta y contratos.** Integrar el handler404 conservando los de
   autenticación, QueryException y JSON. Tener en cuenta404 de ruta y de modelo
   ya convertido por Laravel. No cambiar `/{shelf}` ni acceso a recursos privados.
   Comprobar carga HTML, visita Inertia y posterior salida a una ruta válida.
3. **Pruebas y revisión.** Ampliar EntryPointsTest para GET/HEAD/JSON/Inertia,
   status, componente y ausencia de consultas de catálogo/datos innecesarias.
   Comprobar versiones de assets y regresiones de errores/rutas protegidas.
   Las rutas auxiliares que necesiten abort403/500 solo se registran dentro de
   pruebas, nunca en producción. Build y controles de interfaz a390×844 y
   1440×900, teclado y logo. No requiere login para verificar el404 público.
4. **Evidencias y cierre.** Actualizar artefactos existentes, obtener revisión
   final de diseño y ustwo-verify/test_reviewer de solo lectura. Registrar
   comandos, resultados y límites. No marcar completado con criterios pendientes.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Navegador muestra logo, nombre, mensajes y título aprobados; componente Inertia correcto, no pantalla genérica. |
| CA-02 | GET/HEAD de /pagina-inexistente/404 dan404 sin Location; HEAD vacío. Accept application/json conserva JSON404. |
| CA-03 | X-Inertia recibe JSON de página Errors/NotFound con X-Inertia y404; comprobar versión y salida a acceso/inicio. Errores403/500 y métodos ajenos conservados. |
| CA-04 | Destinos /, /mi/cuenta y /creditos correctos; rutas privadas sin sesión siguen redirigiendo al acceso, sin IDs fijos ni exposición de información. |
| CA-05 | Capturas/observación móvil y escritorio, sin overflow horizontal, logo reservado, contraste, Tab/Enter, foco inicial y enlaces; revisión de diseño de solo lectura. |
| CA-06 | Build y pruebas PHP afectadas correctos, diff sin errores y comando curl documentado; no validar un despliegue antiguo como si incluyera estos cambios. |

Comandos del repositorio: `npm.cmd run build`; PHP8.5 con configuración y
PDO SQLite locales documentados para ejecutar `vendor/bin/phpunit --filter
EntryPointsTest`, ampliando solo a sesiones/espacios afectados si procede;
`git diff --check`. PHPUnit usa SQLite aislado en memoria. No instalar nuevas
herramientas ni generar tests de snapshots que solo repitan el marcado.

Validación HTTP local: `curl.exe -I http://localhost:8000/pagina-inexistente/404`
debe mostrar404 Not Found. Confirmar GET con
`curl.exe -s -o NUL -w "%{http_code}" http://localhost:8000/pagina-inexistente/404`.
Estos comandos prueban el status; el contenido/diseño se comprueba por separado.

## Documentación

Actualizar spec049/tasks y MEMORY con evidencias y estado, sin informe paralelo.
Registrar hora exacta de cierre y tiempo por tramos descontando pausas de al
menos quince minutos; no inventar tramos que no consten. Conservar el estado
incompleto de048 y todos sus cambios.

## Despliegue y compatibilidad

Sin commit, push, merge o despliegue en este plan. Sin consultar CI: lo comprueba
Ángel. Sincronizar documentation solo en una integración posterior autorizada,
conservando branding y el flujo vigente. Mantener localhost/Vite para vista
previa y comprobar también build de producción; no editar .env para hacerlo.

## Riesgos y medidas

- Request Inertia confundido con JSON de API: pruebas de ambos contratos.
- Error anterior al middleware: página independiente de datos privados y versión
  de assets coherente; verificar salida posterior a una ruta válida.
- Slug privado confundido con ruta desconocida: mantener autenticación y usar
  URL pública de dos segmentos para la comprobación404.
- Estilos/providers globales: página pequeña, sin refactor de layouts ni tocar
  errores ajenos. Separar visualmente y en el diff los cambios049 de048.

## Revisiones y estado

Revisión previa de diseño/usabilidad: **PASS**, sin bloqueos. Revisión
plan_reviewer: **PASS**, sin bloqueos; CA-01 a CA-06 cubiertos.
Ángel aprueba expresamente plan y tareas y solicita implementar. Aprobación
registrada antes de modificar código404. Las revisiones no sustituyen ese permiso.
