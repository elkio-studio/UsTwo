// Aviso posterior al envío de una invitación.

import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./InvitationNotice.module.css";

function NoticeCard({ notice, stack, onClose }) {
  const [announced, setAnnounced] = useState(false);
  const surface = useRef(null);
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
  }, [notice, stack]);

  return (
    <section
      ref={surface}
      data-invitation-id={notice.id}
      className={styles.notice}
      data-kind={notice.kind}
      aria-label="Resultado de la invitación"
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
      <button type="button" onClick={(event) => onClose(event, notice.id)}>
        Cerrar
      </button>
    </section>
  );
}

export default function InvitationNotice({ notices, stack, onClose }) {
  const region = useRef(null);
  const reading = useRef({
    following: true,
    pointer: false,
    focus: false,
    anchor: null,
  });

  function remember() {
    const node = region.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top;
    const cards = [...node.querySelectorAll("[data-invitation-id]")];
    const focused = document.activeElement?.closest("[data-invitation-id]");
    const anchor = cards.includes(focused)
      ? focused
      : cards.find((card) => {
          const rect = card.getBoundingClientRect();
          return rect.bottom > top && rect.top < top + node.clientHeight;
        });
    reading.current.anchor = anchor
      ? {
          id: anchor.dataset.invitationId,
          offset: anchor.getBoundingClientRect().top - top,
        }
      : null;
    reading.current.following =
      node.scrollHeight - node.clientHeight - node.scrollTop < 2;
  }

  useLayoutEffect(() => {
    const node = region.current;
    if (!node) {
      reading.current = {
        following: true,
        pointer: false,
        focus: false,
        anchor: null,
      };
      return;
    }
    const state = reading.current;
    if (state.following && !state.pointer && !state.focus) {
      node.scrollTop = node.scrollHeight;
    } else if (state.anchor) {
      const anchor = [...node.querySelectorAll("[data-invitation-id]")].find(
        (card) => card.dataset.invitationId === state.anchor.id,
      );
      if (anchor)
        node.scrollTop +=
          anchor.getBoundingClientRect().top -
          node.getBoundingClientRect().top -
          state.anchor.offset;
    }
    remember();
  }, [notices]);

  return createPortal(
    notices.length > 0 && (
      <div
        ref={region}
        className={styles.stack}
        data-invitation-notice
        role="region"
        aria-label="Avisos de invitación"
        onScroll={remember}
        onMouseEnter={() => {
          reading.current.pointer = true;
          remember();
        }}
        onMouseLeave={() => {
          reading.current.pointer = false;
          remember();
        }}
        onFocus={() => {
          reading.current.focus = true;
          remember();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            reading.current.focus = false;
          remember();
        }}
      >
        {notices.map((notice) => (
          <NoticeCard key={notice.id} {...{ notice, stack, onClose }} />
        ))}
      </div>
    ),
    document.body,
  );
}
