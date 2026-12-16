// Tarjeta estable: anuncio de llegada separado del contenido cubierto.

import { useEffect, useState } from "react";
import { feedbackText } from "../../utils/feedbackMessages";
import styles from "./NoticeCard.module.css";

export default function NoticeCard({
  notice,
  onClose,
  covered,
  style,
  y,
  exiting,
}) {
  const [announced, setAnnounced] = useState(false);
  useEffect(() => {
    if (exiting) return;
    const timer = setTimeout(() => setAnnounced(true), 50);
    return () => clearTimeout(timer);
  }, [notice.id, exiting]);
  return (
    <div
      className={styles.slot}
      style={style}
      data-notice-id={notice.id}
      data-notice-y={y}
      data-covered={covered}
      data-exiting={exiting || undefined}
    >
      <div
        className={styles.announcer}
        role={notice.kind === "error" ? "alert" : "status"}
        aria-atomic="true"
      >
        {announced ? notice.message : ""}
      </div>
      <section
        data-notice-card={notice.id}
        className={styles.notice}
        data-tone={notice.tone}
        aria-label="Resultado de la operación"
        aria-hidden={covered || undefined}
        inert={covered || undefined}
      >
        <p>{notice.message}</p>
        <button
          type="button"
          aria-label={feedbackText.close}
          title={feedbackText.close}
          onClick={(event) => onClose(event, notice.id)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6 6 18 18M18 6 6 18" />
          </svg>
        </button>
      </section>
    </div>
  );
}
