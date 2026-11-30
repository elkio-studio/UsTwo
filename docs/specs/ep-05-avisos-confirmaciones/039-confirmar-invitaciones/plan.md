---
spec: "039"
status: approved
---

# Plan técnico — 039

Este plan incorpora el ajuste de pila simultánea aprobado en la spec. La
implementación anterior ya está verificada; conservar sus contratos y trabajar
solo sobre los componentes de avisos de #53. El plan actualizado requiere
aprobación humana y solicitud de implementación propias.

## Resumen

Implementar únicamente #53 sobre el flujo Laravel/Inertia/React actual, sin
dependencias ni migraciones. Resultado autoritativo del servidor y avisos
locales del contexto de invitación; no construir todavía el sistema global
de #55 ni sustituir confirmaciones de #54. Las propuestas técnicas siguientes
se someten a aprobación con este plan; no autorizan implementación.

## Componentes afectados

- SpaceController::invite y tests/Feature/SharedSpacesTest.php.
- InviteToShelf y su consumidor ShelfManagementMenu: formulario y contexto.
- JournalLayout.jsx: exclusión limitada del aviso en closeOutside.
- Componente existente InvitationNotice, junto a InviteToShelf, con su
  CSS Module. No situarlo en componentes globales hasta existir reutilización.
- Hook useInvitationNotices en resources/js/hooks: pila y ciclo de vida.
- resources/css/global.css: variables semánticas verde/rojo; sin hex en módulos,
  sin !important, sin cambiar estilos de otros consumidores.
- Utilidad existente invitationNotices en resources/js/utils y sus pruebas
  tests/Frontend/invitationNotices.test.js: estado de pila y relojes.
- Controlador, bootstrap, Field, ShelfManagementMenu, JournalLayout y tokens
  ya implementados se conservan como base, no como nuevos cambios previstos.

## Contratos, datos e interfaces

- Mantener POST /espacios/{space}/invitaciones, validación, autorización,
  transacción, bloqueo y firstOrCreate. Obtener wasRecentlyCreated dentro de
  la transacción; no inferir creación desde la ausencia de errores.
- Resultado efímero nativo Inertia flash exclusivo de invitaciones, aprobado:
  invitationResult con spaceId, username canónico y outcome created/already_pending.
  Emisión después de completar la transacción; sin texto de éxito en fallos.
  Usar onFlash del envío actual para consumirlo una vez, no efecto sobre props
  restaurables del historial. Confirmar API instalada antes de modificarla.
- No modificar esquema ni otras respuestas. Validación continúa por el canal
  de errores del formulario. Los callbacks HTTP/red del envío de invitación
  traducen fallo conocido/incierto, sin interceptar errores globalmente ni
  presentar detalles internos. Conservar el tratamiento 401 ya implementado
  para sesión expirada en POST Inertia de invitaciones; no introducir otra
  redirección ni cambiar el acceso del resto de la aplicación.
- Cada envío captura usuario, estantería e identificador de operación; ignorar
  respuestas de un contexto cancelado. Guardia de envío además de disabled.
- Pila en memoria del contexto, todos los avisos activos presentes; no límite
  de cantidad, localStorage ni persistencia. El exceso de altura se desplaza.
  Limpiar al cambiar spaceUrl, navegar fuera o desmontar; ignorar respuestas
  tardías. No reproducir por recarga, historial ni efectos de montaje.
- Adaptar la utilidad ya existente para publicar un array de avisos ordenados
  por llegada, con identidad estable. Cada entrada mantiene tiempo restante,
  instante de reanudación, causas de pausa y temporizador propios. El hook
  conserva una sola instancia de ese estado, sin duplicarlo en el componente.
- push añade y arranca el reloj solo del nuevo; close(id) cancela y retira solo
  ese aviso. pause(id, reason, value) gestiona puntero/foco locales; visibilidad
  pausa/reanuda todos, incluidos los que entren con la pestaña oculta. clear
  cancela todos los temporizadores y limpia la pila al cambiar de contexto.
- No reiniciar relojes por renders, al cerrar otro aviso ni al añadir entradas.
  Los relojes transcurren desde la aparición, también cuando es necesario
  desplazarse para ver el aviso, salvo sus causas de pausa aprobadas.
- matchMedia con umbral 768 px determina posición/duración al mostrar cada
  aviso. Si cambia viewport, conservar en cada aviso su fracción de tiempo
  restante al aplicar la nueva duración, también durante pausas simultáneas.
  Esta regla técnica/UX está aprobada expresamente por Ángel.

## Fases de implementación

1. Adaptar utilidad/hook y pruebas con reloj controlado para múltiples entradas;
   mantener contrato flash, permisos y guardias de operación/contexto existentes.
2. InviteToShelf consume notices en lugar de notice y pasa id al cierre. Si el
   cierre tenía foco, conservar recuperación existente hacia input o summary
   comprobando activeElement; no robar foco al entrar otros avisos.
3. Verde/rojo con bordes fuertes y fondos claros, texto 16 px, ancho escritorio
   hasta 420 px (mínimo adaptable), margen 24 px; móvil márgenes 16 px y área
   segura. El contenedor de pila es fijo fuera de details; las tarjetas dentro
   participan en flujo normal, con key=id y antiguas antes que nuevas en DOM.
   Escritorio ancla abajo/derecha, móvil arriba con crecimiento descendente.
   Separación entre tarjetas y max-height según viewport/áreas seguras con
   overflow-y:auto; sin recorte horizontal, descarte ni límite de avisos.
   montaje propiedad del contexto de invitación, sin cambiar JournalLayout
   a gestor global. Portal nativo React a document.body con marcador
   exclusivo del aviso; closeOutside ignora interacciones en ese marcador.
   Integración aprobada expresamente por Ángel. No cerrar el menú
   al usar el aviso. Sin bloquear controles ajenos con una capa invisible.
4. Cierre 44 × 44 px, foco visible, anuncio éxito role=status y fallo role=alert;
   evitar doble anuncio automático del error de Field. Conservar asociación
   del error al campo sin cambiar semántica de los demás formularios. Si el
   cierre tenía foco, devolverlo al campo de invitación disponible antes de
   retirar el aviso; si está oculto, usar el summary visible del mismo contexto,
   sin abrir paneles automáticamente. Si el cierre no tenía foco, no moverlo.
   Avisos nuevos no roban foco. Regiones estables de anuncio: emitir solo cada
   resultado nuevo, incluido texto idéntico, sin releer la pila al retirar un
   aviso ni perder resultados si llegan varios en una actualización.
   Mantener separada la identidad del anuncio de la colección renderizada.
   No desplazar automáticamente al final si hay foco/puntero o si la persona
   ha desplazado la región para leer otro aviso. Conservar el aviso enfocado
   visible al añadir/retirar hermanos, sin reenfocarlo. Cuando ya se sigue el
   extremo inferior sin interacción, mantener visible el nuevo aviso al crecer.
   No se exige animación nueva: el flujo de la pila desplaza las tarjetas;
   si se incorpora transición breve, respetar movimiento reducido.
5. Pruebas, revisión visual y funcional, documentación y verificación final.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
|---|---|
| CA-01 | PHPUnit: resultado created, destinatario canónico, fila persistida; navegador éxito y bandeja. |
| CA-02 | PHPUnit validación/403/sesión sin flash de éxito; navegador fallo de red, sesión y entrada conservada. |
| CA-03 | PHPUnit solicitudes repetidas con una fila y outcome already_pending; doble activación real sin duplicar. |
| CA-04 | Capturas verde/rojo, contraste texto >=4.5:1 en temas existentes, texto explícito sin depender del color. |
| CA-05 | 320, 767, 768 y escritorio: pila corta y con exceso de altura, acceso por scroll a textos/cierres, área segura sin desbordar. |
| CA-06 | Enter/Tab/cierre individual, foco conservado al añadir/retirar hermanos, anuncios solo de nuevos e idénticos; movimiento reducido. |
| CA-07 | Node: relojes simultáneos 6/4 y 10/8, pausas locales/globales, restante proporcional por aviso y limpieza; navegador hover/foco. |
| CA-08 | Respuesta tardía, cambio de estantería, navegación/atrás/recarga sin avisos obsoletos ni pérdidas de permisos. |
| CA-09 | Node: todos activos desde push, orden estable y cierre por id; navegador nuevos abajo/antiguos arriba, scroll y descarte al salir. |

Comandos derivados del repositorio: npm.cmd run build; node --test tests/Frontend/*.test.js;
PHP 8.5 independiente con vendor/bin/phpunit --testdox según README. Antes de PHP,
comprobar APP_ENV=testing, SQLite :memory:, DB_URL vacía y ausencia de caché de
configuración que desvíe conexión. No tocar SQLite local ni Supabase. Usar
Prettier disponible y git diff --check, sin instalar herramientas.
Node no prueba DOM ni anuncios: registrar por separado verificaciones reales
de navegador/lector, y declarar lo no comprobado. No añadir runner de DOM.

## Documentación

Actualizar README en la descripción de invitaciones cuando esté verificado.
Mantener evidencias en tasks.md y cierre en spec.md; MEMORY.md solo para el
estado pendiente real. Sin documentos de diseño paralelos.

## Despliegue y compatibilidad

Sin despliegue en esta fase. Cambios compatibles con rutas/datos existentes,
sin migración ni dependencia. Commit, push e integración fuera de autorización.
Revisar APIs de flash/callbacks en paquetes instalados antes de ejecutar; si
exigen cambiar contrato o arquitectura respecto al plan, volver a decisión.

## Riesgos y medidas

- Respuestas tardías o restauradas: consumir evento del envío, identidad/contexto
  y limpieza; probar historial y solicitudes canceladas.
- Permiso/sesión: no tratar redirección como éxito; solo flash autoritativo.
- Foco, details y capas: revisión de diseño previa/posterior y pruebas reales.
- Errores repetidos: entradas con identidades propias, sin anunciar dos veces
  ni omitir resultados simultáneos por reemplazar el estado de anuncio.
- La pila y los relojes deben tener una sola fuente de verdad; no crear un
  bus global para anticipar #55. Revisar y aprobar antes de implementar.

## Revisión histórica de la primera versión

Revisión de diseño: APTO por lectura, sin validación visual. Incorporadas
precisiones de foco hacia summary visible y anuncio de mensajes idénticos.
Primera revisión plan_reviewer: BLOCKED por aprobación del contrato flash,
comportamiento al cruzar el umbral e integración fuera de details.
Ángel aprueba expresamente las tres propuestas: invitationResult mediante
flash de Inertia, ajuste proporcional del tiempo restante al cruzar 768 px
y portal nativo React con exclusión limitada en closeOutside.
Solicita actualizar y repetir revisión exclusivamente para #53. Segunda revisión:
PASS, sin bloqueos. Riesgos: ajuste proporcional durante pausas simultáneas,
foco hacia destino visible, anuncio de mensajes idénticos y evidencia real de
sesión expirada/respuestas tardías. Se añade JournalLayout al listado de
componentes afectados para reflejar la intervención ya aprobada.
Ángel aprueba después el plan completo y solicita implementar y verificar
exclusivamente #53. Revisión de diseño previa: APTO, sin bloqueos.
No autoriza commits ni publicación, ni ejecutar #54/#55.

## Revisión del plan actualizado de pila

Ángel aprueba el ajuste de la spec y solicita actualizar/revisar plan y tareas
solo para #53. Diseño: APTO por lectura. plan_reviewer: PASS, sin bloqueos.
Riesgos a verificar: conservar pausa global tras clear/contexto si la pestaña
sigue oculta, foco/lectura durante scroll y expiración de hermanos, acceso a
avisos fuera de vista con relojes activos y anuncios simultáneos o idénticos.
Ángel aprueba el plan actualizado y solicita implementar/verificar T-06–T-10
solo para #53. Revisión de diseño previa APTO. Sin autorización de commit,
publicación o trabajo en #54/#55.
