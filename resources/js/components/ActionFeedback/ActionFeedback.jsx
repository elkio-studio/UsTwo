// Coordinación de visitas, contexto y presentación del feedback de acciones.

import { createContext, useContext, useEffect, useRef } from "react";
import { router, usePage } from "@inertiajs/react";
import NoticeStack from "../NoticeStack/NoticeStack";
import ActionConfirmation from "../ActionConfirmation/ActionConfirmation";
import useActionNotices from "../../hooks/useActionNotices";
import useActionConfirmation from "../../hooks/useActionConfirmation";
import { callIfCurrent } from "../../utils/feedback";
import {
  feedbackText,
  httpMessage,
  generalErrorMessage,
  resultMessage,
} from "../../utils/feedbackMessages";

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
  const epoch = useRef(0);
  const ownVisit = useRef(null);
  const visitSequence = useRef(0);
  const mounted = useRef(true);
  const {
    documentNotices,
    modalNotices,
    target,
    report,
    receive,
    closeNotice,
    clearNotices,
    cancelFrames,
  } = useActionNotices(scope, epoch);
  const {
    confirmation,
    processing,
    ask,
    cancel: cancelConfirmation,
    execute,
    reset: resetConfirmation,
    invalidate: invalidateConfirmation,
  } = useActionConfirmation({ epoch, report });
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
    resetConfirmation();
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

  useEffect(() => {
    mounted.current = true;
    const remove = router.on("navigate", (event) => {
      epoch.current++;
      if (event.detail.visitId !== ownVisit.current) {
        visitSequence.current++;
        resetConfirmation();
      }
      clearNotices();
      // La navegación limpia el contexto anterior antes de entregar su resultado.
      if (event.detail.type !== "history")
        receive(event.detail.page.flash?.actionResult);
    });
    return () => {
      mounted.current = false;
      visitSequence.current++;
      invalidateConfirmation();
      remove();
      epoch.current++;
      cancelFrames();
    };
  }, [
    clearNotices,
    receive,
    resetConfirmation,
    invalidateConfirmation,
    cancelFrames,
  ]);
  useEffect(() => {
    epoch.current++;
    visitSequence.current++;
    resetConfirmation();
  }, [scope, resetConfirmation]);
  useEffect(() => {
    receive(flash?.actionResult);
  }, [flash, receive]);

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
