// Coordinación acotada de las confirmaciones destructivas de estanterías.

import { router } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import {
  matchesShelfAction,
  focusShelfOrigin,
  createShelfActionGate,
} from "../utils/shelfActions";

export default function useShelfActionConfirmation(scope) {
  const [intent, setIntent] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [failure, setFailure] = useState(null);
  const gate = useRef(null);
  if (!gate.current) gate.current = createShelfActionGate();

  useEffect(() => {
    setIntent(null);
    setProcessing(false);
    setFailure(null);
    const remove = router.on("navigate", (event) => {
      if (event.detail.type !== "history") return;
      gate.current.invalidate();
      setIntent(null);
      setProcessing(false);
      setFailure(null);
    });
    return () => {
      gate.current.invalidate();
      remove();
    };
  }, [scope]);

  function open(event, next) {
    const selected = { ...next, trigger: event.currentTarget };
    if (!gate.current.open(selected)) return;
    setFailure(null);
    setIntent(selected);
  }

  function cancel() {
    const trigger = gate.current.intent?.trigger;
    if (!gate.current.cancel()) return;
    setIntent(null);
    setFailure(null);
    // Después de desmontar el diálogo y restaurar la interacción del documento.
    requestAnimationFrame(() => focusShelfOrigin(trigger));
  }

  function confirm() {
    const token = gate.current.start();
    if (token === null) return;
    setProcessing(true);
    const selected = gate.current.intent;
    let received = false;
    const current = () => gate.current.current(token);
    const fail = (message) => {
      if (current()) setFailure({ id: token, message });
    };
    const uncertain =
      "No se ha podido confirmar el resultado. Comprueba el estado de la estantería antes de volver a intentarlo.";
    const url =
      `/espacios/${selected.spaceId}` +
      (selected.action === "left"
        ? "/pertenencia"
        : selected.action === "member_removed"
          ? `/miembros/${selected.memberId}`
          : "");
    router.delete(url, {
      data:
        selected.action === "deleted"
          ? { confirmed: true }
          : selected.fromAccount
            ? { from_account: true }
            : {},
      preserveScroll:
        selected.action === "member_removed" || !!selected.fromAccount,
      onFlash: ({ shelfActionResult }) => {
        if (!current() || !matchesShelfAction(shelfActionResult, selected))
          return;
        received = true;
        gate.current.complete(token);
        setIntent(null);
      },
      onError: (errors) => {
        received = true;
        fail(
          Object.values(errors)[0] ||
            "No se ha podido realizar la acción. Revisa los datos.",
        );
      },
      onSuccess: (page) => {
        if (!received && !page.url.startsWith("/acceso")) fail(uncertain);
      },
      onHttpException: ({ status }) => {
        received = true;
        fail(
          status === 401 || status === 419
            ? "Tu sesión ha caducado. Vuelve a iniciar sesión antes de continuar."
            : status === 403 || status === 404
              ? "La estantería ya no está disponible o no tienes permiso para realizar esta acción."
              : uncertain,
        );
        return false;
      },
      onNetworkError: () => {
        received = true;
        fail(uncertain);
        return false;
      },
      onCancel: () => {
        fail(uncertain);
      },
      onFinish: () => {
        if (!gate.current.finish(token)) return;
        setProcessing(false);
      },
    });
  }

  return { open, dialog: { intent, processing, failure, cancel, confirm } };
}
