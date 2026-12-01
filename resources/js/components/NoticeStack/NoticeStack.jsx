// Presentación de avisos apilados con pausa y posición de lectura independiente.

import { createPortal } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { updateNoticeSource } from "../../utils/noticeStack";
import styles from "./NoticeStack.module.css";
import { feedbackText } from "../../utils/feedbackMessages";

const NoticeSources = createContext(null);

export function NoticeStackProvider({ children }) {
  const [entries, setEntries] = useState([]);
  const publish = useCallback((source, notices, stack, closeRef) => {
    setEntries((previous) =>
      updateNoticeSource(previous, source, notices, stack, closeRef),
    );
  }, []);
  return (
    <NoticeSources.Provider value={publish}>
      {children}
      <NoticeStackSurface
        notices={entries.map((item) => item.notice)}
        stack={{
          pause(id, reason, paused) {
            const item = entries.find((entry) => entry.notice.id === id);
            item?.stack.pause(item.localId, reason, paused);
          },
        }}
        onClose={(event, id) => {
          const item = entries.find((entry) => entry.notice.id === id);
          item?.closeRef.current(event, item.localId);
        }}
        portalTarget={document.body}
        label="Avisos de UsTwo"
      />
    </NoticeSources.Provider>
  );
}

export default function NoticeStack(props) {
  const { notices, stack, onClose, portalTarget = document.body } = props;
  const publish = useContext(NoticeSources);
  const source = useId();
  const closeRef = useRef(onClose);
  const shared = !!publish && portalTarget === document.body;
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  useLayoutEffect(() => {
    if (shared) publish(source, notices, stack, closeRef);
  }, [shared, publish, source, notices, stack]);
  useLayoutEffect(() => {
    if (!shared) return;
    return () => publish(source, [], null, null);
  }, [shared, publish, source]);
  return shared ? null : <NoticeStackSurface {...props} />;
}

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

function NoticeStackSurface({
  notices,
  stack,
  onClose,
  portalTarget = document.body,
  label = "Avisos de invitación",
}) {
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
    const cards = [...node.querySelectorAll("[data-notice-id]")];
    const focused = document.activeElement?.closest("[data-notice-id]");
    const anchor = cards.includes(focused)
      ? focused
      : cards.find((card) => {
          const rect = card.getBoundingClientRect();
          return rect.bottom > top && rect.top < top + node.clientHeight;
        });
    reading.current.anchor = anchor
      ? {
          id: anchor.dataset.noticeId,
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
      const anchor = [...node.querySelectorAll("[data-notice-id]")].find(
        (card) => card.dataset.noticeId === state.anchor.id,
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
        data-ustwo-notice
        role="region"
        aria-label={label}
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
    portalTarget,
  );
}
