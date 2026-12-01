// Único popup de confirmación; textos y variantes desde el catálogo común.

import { createPortal } from "react-dom";
import { useId, useLayoutEffect, useRef } from "react";
import {
  confirmationMessage,
  feedbackText,
} from "../../utils/feedbackMessages";
import styles from "./ActionConfirmation.module.css";

export default function ActionConfirmation({
  intent,
  processing,
  cancel,
  confirm,
}) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  const id = useId();
  const opened = !!intent;

  useLayoutEffect(() => {
    if (!opened) return;
    const node = dialog.current;
    node.showModal();
    cancelButton.current.focus();
    return () => {
      node.close();
    };
  }, [opened]);

  useLayoutEffect(() => {
    if (!intent) return;
    if (processing) dialog.current?.focus();
    else if (document.activeElement === dialog.current)
      cancelButton.current?.focus();
  }, [processing, opened]);

  if (!intent) return null;
  const message = confirmationMessage({
    ...intent,
    label: intent.label ?? intent.username ?? intent.spaceName,
  });

  return createPortal(
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={styles.dialog}
      data-tone={message.tone}
      data-shelf-action-dialog
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault();
        if (!processing) cancel();
      }}
    >
      <h2 id={`${id}-title`}>{message.title}</h2>
      <p id={`${id}-description`} aria-live="polite" aria-atomic="true">
        {message.description}
      </p>
      <div className={styles.actions}>
        <button
          ref={cancelButton}
          type="button"
          disabled={processing}
          onClick={cancel}
        >
          {feedbackText.cancel}
        </button>
        <button type="button" disabled={processing} onClick={confirm}>
          {processing ? feedbackText.processing : message.confirm}
        </button>
      </div>
      <p role="status" aria-live="polite">
        {processing ? feedbackText.progress : ""}
      </p>
    </dialog>,
    document.body,
  );
}
