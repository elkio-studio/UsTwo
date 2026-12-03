// Entrega de resultados y errores a los avisos del documento o diálogo activo.
import { useCallback, useEffect, useRef, useState } from "react";
import useNoticeStack from "./useNoticeStack";
import { createResultConsumer } from "../utils/feedback";
import {
  destructiveActions,
  generalErrorMessage,
  resultMessage,
} from "../utils/feedbackMessages";
import { focusNoticeReturn } from "../utils/shelfActions";

export default function useActionNotices(scope, epoch) {
  const documentNotices = useNoticeStack(scope);
  const [target, setTarget] = useState(null);
  const modalNotices = useNoticeStack("modal-feedback");
  const consumer = useRef(createResultConsumer());
  const frames = useRef(new Set());
  const report = useCallback(
    (message) => {
      message = generalErrorMessage(message);
      const modal = [...document.querySelectorAll("dialog[open]")].at(-1);
      if (modal) {
        setTarget(modal);
        modalNotices.stack.push("error", message);
      } else documentNotices.stack.push("error", message);
    },
    [documentNotices.stack, modalNotices.stack],
  );
  const receive = useCallback(
    (result) => {
      const message = resultMessage(result);
      if (!message) return;
      const token = epoch.current;
      const present = () => {
        if (token !== epoch.current) return;
        if (document.querySelector("dialog[data-shelf-action-dialog][open]")) {
          const frame = requestAnimationFrame(() => {
            frames.current.delete(frame);
            present();
          });
          frames.current.add(frame);
          return;
        }
        if (!consumer.current.accept(result.id)) return;
        const modal = [...document.querySelectorAll("dialog[open]")].at(-1);
        const stack = modal ? modalNotices.stack : documentNotices.stack;
        if (modal) setTarget(modal);
        stack.push(
          "success",
          message,
          destructiveActions.has(result.action) ? "error" : "success",
        );
        const active = document.activeElement;
        if (modal && !modal.contains(active)) focusNoticeReturn(modal);
        else if (
          !modal &&
          (active === document.body ||
            !active?.isConnected ||
            !active.getClientRects().length)
        )
          document.querySelector("main h1")?.focus();
      };
      const frame = requestAnimationFrame(() => {
        frames.current.delete(frame);
        present();
      });
      frames.current.add(frame);
    },
    [documentNotices.stack, modalNotices.stack],
  );

  useEffect(() => {
    if (!target) return;
    const close = () => {
      modalNotices.stack.clear();
      setTarget(null);
    };
    target.addEventListener("close", close);
    return () => target.removeEventListener("close", close);
  }, [target, modalNotices.stack]);
  const closeNotice = (stack, modal) => (event, id) => {
    if (document.activeElement === event.currentTarget) {
      focusNoticeReturn(modal);
    }
    stack.close(id);
  };

  const clearNotices = useCallback(() => {
    documentNotices.stack.clear();
    modalNotices.stack.clear();
  }, [documentNotices.stack, modalNotices.stack]);
  const cancelFrames = useCallback(() => {
    for (const frame of frames.current) cancelAnimationFrame(frame);
    frames.current.clear();
  }, []);
  return {
    documentNotices,
    modalNotices,
    target,
    report,
    receive,
    closeNotice,
    clearNotices,
    cancelFrames,
  };
}
