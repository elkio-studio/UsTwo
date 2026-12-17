---
spec: "055"
status: approved
---

# Plan técnico — 055

## Resumen

Aplicar la [especificación aprobada](spec.md), incluidas P-01 a P-03. Reutilizar
AccountMenu, su popup de invitaciones, JournalLayout y AddShelf. Añadir solo
la página provisional solicitada y su ruta privada según el patrón de Créditos.
Sin lógica de avatar/configuración, footer legal, cambios de datos o paquetes.
Este plan somete los detalles técnicos siguientes a aprobación humana; no se
implementa ni ejecutan servicios durante su preparación.

## Componentes afectados

- `resources/js/components/AccountMenu/AccountMenu.jsx` y su CSS Module:
  identidad superior informativa, marcador común decorativo, grupos/separadores,
  Mi perfil hacia `/mi/cuenta`, Invitaciones sin variación funcional, nuevo
  destino de ayuda y salida POST roja. Conservar disparador y avisos exteriores.
- `resources/js/pages/Dashboard/ShelfList/AddShelf/AddShelf.jsx` y su CSS Module:
  clase local de botón y selectores acotados para separación del Field. No
  modificar globalmente Field, ActionButton o los estilos de formularios.
- Nueva página `resources/js/pages/HelpInformation/HelpInformation.jsx`: es
  una página con responsabilidad propia; no convertir Créditos o Cuenta en
  un contenedor de páginas ajenas. Usar JournalLayout y estilos heredados; no
  crear CSS Module si no requiere reglas propias.
- `routes/web.php`: una ruta GET nueva en el grupo `auth`, sin endpoint de
  escritura ni controlador nuevo para una página estática.
- `app/Support/PageMetadata.php`: entrada de ayuda para el catálogo central,
  como las páginas actuales. Mantener el mecanismo `pageMeta` y PageHead.
- Pruebas existentes `tests/Feature/EntryPointsTest.php`,
  `tests/Feature/SharedSpacesTest.php` y `tests/Feature/PageMetadataTest.php`:
  acceso privado, respuesta Inertia y metadatos de la nueva página.
- README, spec/tasks y MEMORY: reflejar alcance y evidencia reales al verificar.

## Contratos, datos e interfaces

### Menú y cuenta

Mantener `sessionUsername`, invitaciones y errores compartidos de Inertia;
no ampliar el payload de usuario. Silueta genérica SVG inline, igual para todos,
decorativa (`aria-hidden`, no foco), sin fotos, solicitudes, iniciales calculadas
ni campo avatar. El marcador y el nombre de usuario forman un bloque no
interactivo: sin flechas que sugieran cambio de cuenta no implementado.

Mantener details/summary y escape/retorno existentes. Bloques en orden:
identidad, Mi perfil + Invitaciones, Ayuda e información, Cerrar sesión. Usar
Link para navegación y botón nativo para abrir el popup. Conservar refs,
FormDialog, busy, procesamiento, confirmación y restoreFocus de invitaciones;
no mover el diálogo dentro de un details que pueda ocultarlo al abrirse.
Conservar aviso exterior y fila0/N. No añadir regiones live por decoración.

Mi perfil solo cambia el texto de acceso: conserva `/mi/cuenta`, sus datos,
formularios, título y metadatos actuales. Configuración no se añade. Ayuda
sustituye el mailto únicamente en esa entrada, sin tocar otros créditos/enlaces.
Al navegar desde el menú, cerrarlo explícitamente mediante su ref sin impedir
la navegación nativa de Link ni reimplementar Inertia. No convertir salida en GET.

### Página provisional

Propuesta concreta del plan: GET `/ayuda-e-informacion` dentro de `auth`,
render `HelpInformation/HelpInformation` mediante una closure como `/creditos`.
No modifica permisos existentes ni añade otra política. Sin sesión redirige
a `/acceso`; con sesión renderiza incluso sin estanterías.

JournalLayout conserva menú/cabecera, h1 Ayuda e información y vuelta a `/`
con texto Volver a tus estanterías. Contenido: «Estamos trabajando en esta
página.»; no prometer fechas, inventar texto legal ni añadir mailto/formulario.
Importar global.css desde esta página, respetando la convención existente.

Entrada `helpInformation` en PageMetadata: título «Ayuda e información · UsTwo»
y descripción propuesta «Página de ayuda e información de UsTwo, actualmente
en preparación.». Ruta entrega `Inertia::always(PageMetadata::make(...))`
para mantener Blade/Head y navegación coherentes sin duplicar metadatos en JSX.
Son decisiones locales del plan sujetas a su aprobación, no código ya añadido.

### Compactación de AddShelf

Conservar Field, ActionButton, useFeedbackForm y contrato POST `/espacios` con
`name` obligatorio de50 caracteres. Aplicar clase local al botón para reducir
padding inline desde0.9rem, con altura mínima44px intacta. Ajustar el margen
de `[data-field]` solo bajo `.form` y el padding local para ahorrar al menos8px
respecto a la base, manteniendo texto alineado y errores de altura natural.
Resolver especificidad dentro del módulo, sin !important ni selectores globales.

Antes de cambiar, registrar la altura abierta sin errores a390/1280px con
misma fuente y zoom100%. Ángel conserva esta medición visual; si no está
disponible, contrastar valores de espaciado contra la revisión base y dejar
pendiente la medición real, sin presentarlo como CA-07 cumplido. El código
no debe imponer altura fija ni recortar mensajes para alcanzar el objetivo.

AddShelf tiene tres consumidores: ShelfNavigation, ShelfSwitcher y ShelfPicker.
Verificar todos, incluidos cero estanterías y móvil, sin alterar sus funciones,
anclaje de selector, preview, orden personal o permisos de053.

## Fases de implementación

1. **Base y regresiones:** revisar consumidores reales y capturar la referencia
   de densidad con Ángel; conservar estados/error/procesamiento/contador.
2. **Menú:** modificar solo presentación y enlaces confirmados, conservando
   semántica y lógica de invitaciones/salida. Ajustar estilos locales cálidos,
   separadores, usuario largo y foco visible en móvil/escritorio.
3. **Ayuda provisional:** crear página y ruta privada, integrar metadatos y
   ampliar pruebas HTTP/Inertia existentes. No implementar el footer futuro.
4. **Alta compacta:** aplicar ajustes locales de padding/separación; verificar
   reducción comparativa, táctil44px y crecimiento por errores en consumidores.
5. **Verificación:** pruebas automatizadas y comprobación humana; revisión de
   diseño final y ustwo-verify/test_reviewer de solo lectura. Actualizar los
   documentos existentes y registrar limitaciones sin declarar cierre prematuro.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Lectura JSX/CSS y comprobación humana de identidad/grupos/separadores, colores UsTwo y orden móvil/escritorio. |
| CA-02 | Diff sin modelo/payload/selector/avatar; SVG decorativo sin foco ni requests. Comprobación de idéntico marcador en dos cuentas. |
| CA-03 | Enlace perfil a `/mi/cuenta`, sin cambios de AccountSettings; regresión de cuenta en SharedSpacesTest y navegación humana. |
| CA-04 | Regresiones existentes de invitaciones y feedback; prueba humana0/N, apertura/cierre/Escape, rechazo/aceptación y error con foco. |
| CA-05 | EntryPointsTest: visitante redirigido. SharedSpacesTest: autenticado recibe Inertia HelpInformation con pageMeta incluso sin estanterías. PageMetadataTest: título/descr. Navegación humana mensaje/vuelta sin mailto. |
| CA-06 | Diff conserva POST y rojo; prueba humana Tab/Shift+Tab/Escape, foco visible y salida real. |
| CA-07 | Comparación de altura antes/después a390/1280px, zoom100%, misma fuente/estado sin errores; verificar ahorro≥8px, padding menor y controles44px. |
| CA-08 | Regresiones SharedSpacesTest de alta; comprobación humana vacío/error/procesamiento/éxito y cero estanterías en los tres consumidores. |
| CA-09 | Validación humana320px/zoom200%, usuario largo, errores, scroll, objetivos y contraste de texto4.5:1/foco3:1 por tema utilizado. |
| CA-10 | Revisión del diff, pruebas de cuenta/invitaciones/alta y Node existentes de feedback/navegación; controles comunes sin cambios globales. |

Comandos derivados de README/manifiestos/pruebas existentes, a ejecutar solo
durante la implementación autorizada: `node --test tests/Frontend/*.test.js`,
`npm.cmd run build`, `git diff --check` y PHPUnit con PHP8.5 local:

```powershell
& $php85Exe -c "$php85Dir/php.ini" -d "extension_dir=$php85Dir/ext" -d extension=pdo_sqlite vendor/bin/phpunit tests/Feature/EntryPointsTest.php tests/Feature/SharedSpacesTest.php tests/Feature/PageMetadataTest.php
```

Resolver/comprobar PHP8.5 por las rutas de README sin cambiar instalación,
PATH ni php.ini. PHPUnit usa SQLite en memoria según phpunit.xml: no tocar
.env ni datos locales. Sin migraciones, no hay migrate en esta entrega.
No instalar runner DOM ni herramientas; Node no certifica el render de JSX.

Ángel se reserva navegador y pruebas visuales. El agente no lo abre/maneja
ni solicita login. Registrar lo que Ángel observe, con tamaños/estado si los
proporciona; no inventar mediciones, contraste, lector o pruebas individuales
por una confirmación genérica. Si falta evidencia, mantenerla pendiente.

## Documentación

Actualizar README al reflejar el menú y la página provisionales. Mantener
el contrato en spec055, tareas con evidencias y MEMORY operativo; no crear
PRODUCT/DESIGN ni informes duplicados. Conservar estados históricos de052/053.

## Despliegue y compatibilidad

Sin datos, esquema, dependencias, avatar, servicios o infraestructura nuevos.
Solo una ruta privada de lectura y recursos frontend del build existente.
No publicar ni modificar main desde estas tareas. Commits/push/merge y copia
documental seguirán autorización específica. CI siempre a cargo de Ángel,
sin consulta del agente. Una eventual reversión exige su autorización propia.

## Riesgos y medidas

- Usuario largo y marcador: permitir wrapping sin inventar datos del usuario;
  decoración oculta al lector, sin botón de avatar ni selector de cuenta.
- Invitaciones dentro del menú: mantener popup fuera de details y lógica
  de restauración de foco; no confundir cierre de menú con cierre del diálogo.
- CSS compartido: clase/alcance local para evitar compactar todos los botones
  o alterar formularios de alta/edición ajenos; nunca reducir objetivos44px.
- Medición: usar la base de rama para comparar con mismos factores, incluyendo
  estado sin errores; no demostrar8px recortando texto o cambiando tipografía.
- Página futura: el placeholder no es footer terminado ni contenido legal;
  conservar créditos y área privada. Su ampliación requiere otra spec.
- Capturas locales de referencia no son capturas del resultado: validación
  real y aprobación humana de fases posteriores siguen siendo necesarias.

## Revisiones y estado

Plan draft y tareas pending. Revisión de diseño/usabilidad del plan: APTO por
lectura, sin bloqueos. plan_reviewer: PASS, sin bloqueos; confirma cobertura
CA-01 a CA-10 y alcance sin arquitectura/dependencias/contratos de datos nuevos.
Riesgos: medición humana de densidad, retorno de foco/diálogo y validación real
de contraste/zoom/táctil. Las referencias históricas de estado en la spec
quedaron aclaradas. No se ejecutaron pruebas, navegador ni aplicación.
Ángel aprueba expresamente plan y tareas y solicita implementar, con pruebas
automáticas y revisiones por lectura. Se reserva la validación visual y
prohíbe navegador, commits, push y merge. Implementación iniciada18:24:14
CET, Europe/Madrid, UTC+01:00, el16/12/2026.
