// Aviso individual con anuncio accesible y pausas por lectura.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { feedbackText } from "../../utils/feedbackMessages";
import styles from "./NoticeCard.module.css";

export default function NoticeCard({ notice, stack, onClose, replacementFocus }) {
  const [announced, setAnnounced] = useState(false);
  const surface = useRef(null);
  useLayoutEffect(() => {
    const node = surface.current;
    if (replacementFocus?.current) {
      replacementFocus.current = false;
      node?.querySelector("button")?.focus();
    }
    return () => {
      if (replacementFocus && node?.contains(document.activeElement))
        replacementFocus.current = true;
    };
  }, [notice.id, replacementFocus]);
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(true), 50);
    return () => clearTimeout(timer);
  }, [notice.id]);
  useLayoutEffect(() => {
    stack.pause(notice.id, "pointer", !!surface.current?.matches(":hover"));
    stack.pause(
      notice.id,
      "focus",
      !!surface.current?.contains(document.activeElement),
    );
    return () => {
      stack.pause(notice.id, "pointer", false);
      stack.pause(notice.id, "focus", false);
    };
  }, [notice, stack]);

  return (
    <section
      ref={surface}
      data-notice-id={notice.id}
      className={styles.notice}
      data-tone={notice.tone}
      aria-label="Resultado de la operación"
      onMouseEnter={() => stack.pause(notice.id, "pointer", true)}
      onMouseLeave={() => stack.pause(notice.id, "pointer", false)}
      onFocus={() => stack.pause(notice.id, "focus", true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          stack.pause(notice.id, "focus", false);
      }}
    >
      <div
        className={styles.announcer}
        role={notice.kind === "error" ? "alert" : "status"}
        aria-atomic="true"
      >
        {announced ? notice.message : ""}
      </div>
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
  );
}
