// Resultado efímero de #54 presentado al montar el destino de Inertia.

import { usePage } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import useNoticeStack from "../../hooks/useNoticeStack";
import { shelfActionMessage } from "../../utils/shelfActions";
import NoticeStack from "../NoticeStack/NoticeStack";

export default function ShelfActionNotices() {
  const { flash } = usePage();
  const seen = useRef(new Set());
  const { notices, stack } = useNoticeStack("shelf-action-results", {
    clearOnNavigate: true,
  });
  useEffect(() => {
    const result = flash?.shelfActionResult;
    const message = shelfActionMessage(result);
    if (!message || seen.current.has(result.id)) return;
    let frame;
    const present = () => {
      // También al conservar estado en la misma página: esperar al cierre real.
      if (document.querySelector("[data-shelf-action-dialog][open]")) {
        frame = requestAnimationFrame(present);
        return;
      }
      if (seen.current.has(result.id)) return;
      seen.current.add(result.id);
      document.querySelector("main h1")?.focus();
      stack.push("success", message, "error");
    };
    frame = requestAnimationFrame(present);
    return () => cancelAnimationFrame(frame);
  }, [flash, stack]);
  return (
    <NoticeStack
      {...{ notices, stack }}
      label="Resultados de estanterías"
      onClose={(event, id) => {
        if (document.activeElement === event.currentTarget)
          document.querySelector("main h1")?.focus();
        stack.close(id);
      }}
    />
  );
}
