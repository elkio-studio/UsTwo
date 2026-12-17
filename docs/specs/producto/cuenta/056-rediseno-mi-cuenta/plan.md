---
spec: "056"
status: approved
---

# Plan técnico — 056

## Resumen

Separar las credenciales de la gestión de estanterías según la [spec aprobada](spec.md).
Reutilizar JournalLayout, CredentialsForm, AccountShelves y las operaciones
vigentes. La rama contiene cambios de 055 y del selector. El diff de 056 se
revisará por separado para preservar esos cambios.

## Componentes y contratos

- **Mi cuenta.** `AccountController::show` conserva la vista `Account/Account`
  y sus metadatos. Retirar de esta respuesta la consulta y la prop `spaces`.
  `AccountSettings` mantiene CredentialsForm visible, el tema cálido y el
  enlace de vuelta. El PATCH a `/mi/cuenta` conserva validación, guardado
  conjunto, regeneración de sesión al cambiar contraseña y avisos.
- **Configuración.** Proponer GET privado `/mi/configuracion` con nombre
  `settings.show` y método `AccountController::settings`. Trasladar a ese
  método la consulta existente de las estanterías del usuario, ordenada
  por nombre y con `id`, `name`, `slug` e `isOwner`. Reutilizarla como
  prop `spaces`. La página `Account/ShelfSettings/ShelfSettings` usa
  JournalLayout con el tema de Mi cuenta y monta AccountShelves.
  Registrar esa clave en el mapa de `resources/js/app.jsx` y añadir
  metadatos propios en PageMetadata. Se usa una página nueva porque
  Configuración tiene navegación y propósito propios.
- **Menú.** Añadir el enlace Configuración debajo de Mi perfil en AccountMenu,
  con icono de línea junto al texto. Reutilizar el cierre del menú al navegar.
  Conservar las entradas de Invitaciones y Ayuda y el POST de salida.
- **Estanterías.** Reutilizar AccountShelves y su presentación de lista.
  Ambos roles pueden entrar. Los propietarios conservan el enlace de
  edición `/{slug}?editar=1` y los miembros la acción de salida con su
  diálogo de confirmación. Mantener el estado vacío y los accesos desde
  la propia estantería.
- **Retorno de salida.** Proponer que AccountShelves envíe `from_settings`
  al usar el DELETE existente. En SpaceController, ese indicador elige la
  ruta fija `settings.show`; conservar los destinos existentes de
  `from_account` y de las llamadas desde la escena. El indicador solo
  determina el retorno. Mantener verificación de pertenencia, protección
  del propietario, avisos y limpieza de la estantería activa.
- **Presentación.** Usar iconos decorativos junto a las etiquetas de las
  acciones, con los estilos modulares y tokens vigentes. Mantener objetivos
  táctiles de 44 × 44 px, foco visible y ajuste de etiquetas largas.

Las rutas, claves y retornos propuestos se someten a la aprobación del
plan. La separación usa las relaciones y permisos actuales, sin migraciones.

## Fases y verificación

1. Separar las respuestas privadas y registrar el nuevo destino en Inertia.
2. Componer las dos páginas y enlazarlas desde el menú.
3. Ajustar el retorno después de salir desde Configuración y cubrir los
   dos roles y el estado vacío.
4. Ejecutar las regresiones automáticas y la revisión de diseño y SDD.
   Ángel conserva la validación en navegador.

| Criterio | Evidencia prevista |
| --- | --- |
| CA-01 | PHPUnit para acceso privado, respuesta de Mi cuenta sin listado y regresiones de credenciales, sesión y avisos. Revisión del enlace Mi perfil y del render. |
| CA-02 | PHPUnit para Configuración autenticada con estanterías propias, compartidas y ninguna. Comprobar que una estantería ajena queda excluida. Revisión de render y orden del menú. |
| CA-03 | PHPUnit para salida desde Configuración, aviso, retorno y rechazo al propietario. Comprobar los retornos anteriores y las acciones por rol. |
| CA-04 | Revisión de diseño y comprobación humana de iconos, etiquetas, foco, móvil, escritorio, nombres largos y errores. |
| CA-05 | Revisar enlaces de vuelta a `/` en ambos componentes y su navegación en la aplicación. |

Ejecutar tras autorización PHPUnit con PHP 8.5 y SQLite en memoria
(`EntryPointsTest`, `SharedSpacesTest`, `PageMetadataTest`), la suite Node
vigente, `npm.cmd run build` y `git diff --check`. Confirmar que el build
incluye el componente de Configuración para verificar el registro en
Inertia. Registrar por separado las pruebas visuales reservadas a Ángel.

## Documentación y entrega

Actualizar README al implementar. Mantener la validación y evidencias de
055 separadas. La entrega usa las rutas y assets habituales. Git,
publicación y CI siguen el proceso SDD y sus autorizaciones.

## Riesgos

- Una entrada de Inertia ausente deja la página vacía aunque la ruta responda.
  Revisar la coincidencia entre el nombre renderizado, el mapa y el módulo
  producido por el build.
- La salida desde Configuración debe regresar a la página de gestión y
  mostrar el aviso de resultado. Probar también el retorno desde la escena.
  Comprobar el foco al salir de la última estantería compartida, cuando
  desaparece la fila que inició la acción.
- Los cambios del menú son contiguos a 055. Revisar su diff por fragmentos
  y conservar la silueta, el contador y el foco del diálogo de Invitaciones.

## Revisión

Diseño APTO y revisión de plan PASS por lectura. Los cinco criterios
están vinculados a las tareas. Ángel aprueba el plan y las tareas y solicita
la implementación. Se reserva la comprobación en navegador.
