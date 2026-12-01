// Entrega local de resultados independiente de la vida de cada formulario.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { router, usePage } from "@inertiajs/react";
import NoticeStack from "../NoticeStack/NoticeStack";
import useNoticeStack from "../../hooks/useNoticeStack";
import { createResultConsumer, callIfCurrent } from "../../utils/feedback";
import {
  destructiveActions,
  resultMessage,
} from "../../utils/feedbackMessages";
import {
  feedbackText,
  httpMessage,
  generalErrorMessage,
} from "../../utils/feedbackMessages";
import ActionConfirmation from "../ActionConfirmation/ActionConfirmation";
import {
  createShelfActionGate,
  focusShelfOrigin,
  focusNoticeReturn,
} from "../../utils/shelfActions";

const Feedback = createContext(null);
export function useActionFeedback() {
  return useContext(Feedback);
}
export default function ActionFeedback({ children }) {
  const { flash, props } = usePage();
  const account = props.sessionUserId ?? props.sessionUsername;
  const scope = `${account}:${props.spaceId ?? props.activeSpace?.id ?? "account"}`;
  const scopeRef = useRef(scope);
  scopeRef.current = scope;
  const documentNotices = useNoticeStack(scope);
  const [target, setTarget] = useState(null);
  const modalNotices = useNoticeStack("modal-feedback");
  const consumer = useRef(createResultConsumer());
  const frames = useRef(new Set());
  const epoch = useRef(0);
  const [confirmation, setConfirmation] = useState(null);
  const [processing, setProcessing] = useState(false);
  const execution = useRef(null);
  const busy = useRef(false);
  const parentDialog = useRef(null);
  const origin = useRef(null);
  const ownVisit = useRef(null);
  const visitSequence = useRef(0);
  const mounted = useRef(true);
  const gate = useRef(createShelfActionGate());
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
  const visit = (method, url, data = {}, options = {}) =>
    new Promise((resolve) => {
      const token = ++visitSequence.current;
      const context = scopeRef.current;
      const current = () =>
        mounted.current &&
        token === visitSequence.current &&
        context === scopeRef.current;
      let success = false;
      const handlers = {
        ...options,
        onCancel: (...args) =>
          callIfCurrent(current, options.onCancel, ...args),
        onStart: (visit) => {
          ownVisit.current = visit.id;
          options.onStart?.(visit);
        },
        onSuccess: (page) => {
          if (!current()) return;
          success = !!resultMessage(page.flash?.actionResult);
          if (success) options.onSuccess?.(page);
          else report(feedbackText.uncertain);
        },
        onError: (errors) => {
          if (!current()) return;
          const handled = options.onError?.(errors);
          if (handled !== true && current())
            report(generalErrorMessage(Object.values(errors).flat().join(" ")));
        },
        onHttpException: ({ status }) => {
          if (current()) report(httpMessage(status));
          return false;
        },
        onNetworkError: () => {
          if (current()) report(feedbackText.uncertain);
          return false;
        },
        onFinish: () => {
          if (current()) options.onFinish?.();
          resolve(success && current());
        },
      };
      if (method === "delete") router.delete(url, { ...handlers, data });
      else router[method](url, data, handlers);
    });
  const review = ({ only = ["lists", "selectedListId"], onFinish } = {}) => {
    const token = ++visitSequence.current;
    const context = scopeRef.current;
    gate.current.invalidate();
    execution.current = null;
    busy.current = false;
    setProcessing(false);
    setConfirmation(null);
    router.reload({
      only,
      onStart: (visit) => {
        ownVisit.current = visit.id;
      },
      onFinish: () => {
        if (
          mounted.current &&
          token === visitSequence.current &&
          context === scopeRef.current
        ) {
          report(feedbackText.conflict);
          onFinish?.();
        }
      },
    });
  };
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
  useEffect(() => {
    mounted.current = true;
    const remove = router.on("navigate", (event) => {
      epoch.current++;
      if (event.detail.visitId !== ownVisit.current) {
        visitSequence.current++;
        gate.current.invalidate();
        execution.current = null;
        busy.current = false;
        setConfirmation(null);
        setProcessing(false);
      }
      documentNotices.stack.clear();
      modalNotices.stack.clear();
      // La navegación limpia el contexto anterior antes de entregar su resultado.
      if (event.detail.type !== "history")
        receive(event.detail.page.flash?.actionResult);
    });
    return () => {
      mounted.current = false;
      visitSequence.current++;
      gate.current.invalidate();
      remove();
      epoch.current++;
      for (const frame of frames.current) cancelAnimationFrame(frame);
      frames.current.clear();
    };
  }, [documentNotices.stack, modalNotices.stack, receive]);
  useEffect(() => {
    epoch.current++;
    visitSequence.current++;
    gate.current.invalidate();
    execution.current = null;
    setConfirmation(null);
    setProcessing(false);
    busy.current = false;
  }, [scope]);
  useEffect(() => {
    receive(flash?.actionResult);
  }, [flash, receive]);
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
  return (
    <Feedback.Provider
      value={{
        report,
        receive,
        epoch,
        scope: scopeRef,
        beginVisit: (id) => {
          ownVisit.current = id;
          visitSequence.current++;
        },
        confirm: ask,
        visit,
        review,
      }}
    >
      {children}
      <ActionConfirmation
        intent={confirmation}
        processing={processing}
        cancel={cancelConfirmation}
        confirm={execute}
      />
      <NoticeStack
        {...documentNotices}
        label="Avisos de UsTwo"
        onClose={closeNotice(documentNotices.stack)}
      />
      {target?.isConnected && (
        <NoticeStack
          {...modalNotices}
          portalTarget={target}
          label="Avisos de la acción"
          onClose={closeNotice(modalNotices.stack, target)}
        />
      )}
    </Feedback.Provider>
  );
}
