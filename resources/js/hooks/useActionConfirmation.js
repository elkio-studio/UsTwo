// Estado y ciclo de la confirmación, separados de visitas y avisos.
import { useCallback, useRef, useState } from "react";
import { feedbackText } from "../utils/feedbackMessages";
import { createShelfActionGate, focusShelfOrigin } from "../utils/shelfActions";

export default function useActionConfirmation({ epoch, report }) {
  const [confirmation, setConfirmation] = useState(null);
  const [processing, setProcessing] = useState(false);
  const execution = useRef(null);
  const busy = useRef(false);
  const parentDialog = useRef(null);
  const origin = useRef(null);
  const gate = useRef(createShelfActionGate());

  const invalidate = useCallback(() => gate.current.invalidate(), []);
  const reset = useCallback(() => {
    gate.current.invalidate();
    execution.current = null;
    busy.current = false;
    setProcessing(false);
    setConfirmation(null);
  }, []);
  const ask = (intent, action) => {
    if (execution.current || busy.current || !gate.current.open(intent)) return;
    origin.current = document.activeElement;
    parentDialog.current =
      [...document.querySelectorAll("dialog[open]")].at(-1) ?? null;
    parentDialog.current?.close();
    execution.current = action;
    setConfirmation({ ...intent, step: 1 });
  };
  const cancelConfirmation = () => {
    if (busy.current || !gate.current.cancel()) return;
    execution.current = null;
    setConfirmation(null);
    const parent = parentDialog.current;
    const trigger = origin.current;
    const token = epoch.current;
    requestAnimationFrame(() => {
      if (token !== epoch.current || execution.current) return;
      if (parent?.isConnected && !parent.open) parent.showModal();
      if (parent?.open) {
        trigger?.focus();
        if (!parent.contains(document.activeElement))
          (
            parent.querySelector(
              "button:not(:disabled), input:not(:disabled)",
            ) ?? parent
          ).focus();
      } else focusShelfOrigin(trigger);
    });
  };
  const execute = async () => {
    if (busy.current || !execution.current) return;
    if (confirmation.count > 0 && confirmation.step === 1) {
      setConfirmation({ ...confirmation, step: 2 });
      return;
    }
    const token = gate.current.start();
    if (token === null) return;
    busy.current = true;
    setProcessing(true);
    try {
      const success = await execution.current();
      if (gate.current.current(token) && success !== false) {
        gate.current.complete(token);
        execution.current = null;
        setConfirmation(null);
      }
    } catch {
      if (gate.current.current(token)) report(feedbackText.uncertain);
    } finally {
      if (gate.current.finish(token)) {
        busy.current = false;
        setProcessing(false);
      }
    }
  };

  return {
    confirmation,
    processing,
    ask,
    cancel: cancelConfirmation,
    execute,
    reset,
    invalidate,
  };
}
