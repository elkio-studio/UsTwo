// Popup modal previo a borrar, salir o retirar acceso a una estantería.

import { createPortal } from "react-dom";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import useNoticeStack from "../../hooks/useNoticeStack";
import NoticeStack from "../NoticeStack/NoticeStack";
import styles from "./ShelfActionDialog.module.css";

export default function ShelfActionDialog({
  intent,
  processing,
  failure,
  cancel,
  confirm,
}) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  const [target, setTarget] = useState(null);
  const id = useId();
  const { notices, stack } = useNoticeStack(intent);

  useLayoutEffect(() => {
    if (!intent) return;
    const node = dialog.current;
    node.showModal();
    setTarget(node);
    cancelButton.current.focus();
    return () => {
      node.close();
      setTarget(null);
    };
  }, [intent]);

  useEffect(() => {
    if (failure && intent) stack.push("error", failure.message, "error");
  }, [failure, intent, stack]);

  useLayoutEffect(() => {
    if (!intent) return;
    if (processing) dialog.current?.focus();
    else if (document.activeElement === dialog.current)
      cancelButton.current?.focus();
  }, [processing, intent]);

  if (!intent) return null;
  const deleting = intent.action === "deleted";
  const leaving = intent.action === "left";
  const title = deleting
    ? `¿Borrar «${intent.spaceName}»?`
    : leaving
      ? `¿Salir de «${intent.spaceName}»?`
      : `¿Retirar el acceso a @${intent.username} de «${intent.spaceName}»?`;
  const description = deleting
    ? "Se borrarán definitivamente la estantería, sus películas, series, lecturas y valoraciones, listas de sitios y sitios, listas de deseos y deseos, miembros e invitaciones. Esta acción no se puede deshacer."
    : leaving
      ? "Perderás el acceso a esta estantería. Necesitarás otra invitación para volver. Su contenido se conservará para los demás miembros."
      : "Esta persona perderá el acceso a la estantería. El contenido y las valoraciones se conservarán. Necesitará otra invitación para volver.";

  return createPortal(
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={styles.dialog}
      data-shelf-action-dialog
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-description`}>{description}</p>
      <div className={styles.actions}>
        <button
          ref={cancelButton}
          type="button"
          disabled={processing}
          onClick={cancel}
        >
          Cancelar
        </button>
        <button type="button" disabled={processing} onClick={confirm}>
          {processing
            ? "Procesando…"
            : deleting
              ? "Borrar estantería"
              : leaving
                ? "Salir de la estantería"
                : "Retirar acceso"}
        </button>
      </div>
      <p role="status" aria-live="polite">
        {processing ? "Acción en curso. Espera al resultado." : ""}
      </p>
      {target && (
        <NoticeStack
          {...{ notices, stack }}
          portalTarget={target}
          label="Errores de la acción"
          onClose={(event, noticeId) => {
            if (document.activeElement === event.currentTarget) {
              cancelButton.current?.focus();
              if (document.activeElement !== cancelButton.current)
                dialog.current?.focus();
            }
            stack.close(noticeId);
          }}
        />
      )}
    </dialog>,
    document.body,
  );
}
