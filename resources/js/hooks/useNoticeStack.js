// Ciclo de vida de una pila acotada a su consumidor y contexto.

import { useEffect, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import { createNoticeStack } from "../utils/noticeStack";

export default function useNoticeStack(
  scope,
  { clearOnNavigate = false } = {},
) {
  const [notices, setNotices] = useState([]);
  const context = useRef(0);
  const stack = useRef(null);
  if (!stack.current) {
    stack.current = createNoticeStack({
      now: () => performance.now(),
      schedule: (callback, delay) => setTimeout(callback, delay),
      cancel: (timer) => clearTimeout(timer),
      change: setNotices,
    });
  }

  useEffect(() => {
    const current = stack.current;
    const media = window.matchMedia("(max-width: 767px)");
    const resize = () => current.resize(media.matches);
    const visibility = () => current.setHidden(document.hidden);
    const clear = () => {
      context.current++;
      current.clear();
    };
    resize();
    visibility();
    media.addEventListener("change", resize);
    document.addEventListener("visibilitychange", visibility);
    const remove = router.on("navigate", (event) => {
      if (clearOnNavigate || event.detail.type === "history") clear();
    });
    return () => {
      clear();
      media.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", visibility);
      remove();
    };
  }, [scope, clearOnNavigate]);

  return { notices, stack: stack.current, context };
}
