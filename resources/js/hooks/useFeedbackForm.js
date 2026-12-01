// Adaptador de formularios: validación bajo el control y fallos generales en pila.

import { useForm, router } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import { useActionFeedback } from "../components/ActionFeedback/ActionFeedback";
import {
  splitErrors,
  createRequestGate,
  callIfCurrent,
} from "../utils/feedback";
import {
  feedbackText,
  httpMessage,
  generalErrorMessage,
  resultMessage,
} from "../utils/feedbackMessages";

export default function useFeedbackForm(data, editableFields = []) {
  const form = useForm(data);
  const feedback = useActionFeedback();
  const pending = useRef(false);
  const requestGate = useRef(createRequestGate());
  useEffect(() => {
    requestGate.current.mount();
    const remove = router.on("navigate", (event) => {
      if (requestGate.current.navigate(event.detail.visitId)) {
        pending.current = false;
      }
    });
    return () => {
      requestGate.current.dispose();
      remove();
    };
  }, []);
  const fields = editableFields;
  const visible = splitErrors(form.errors, fields).inline;
  const result = {
    ...form,
    errors: visible,
    businessErrors: form.errors,
    hasErrors: Object.keys(visible).length > 0,
  };
  for (const method of ["post", "patch", "put", "delete"])
    result[method] = (url, options = {}) => {
      if (pending.current) return Promise.resolve(false);
      pending.current = true;
      const context = feedback?.scope.current;
      const token = requestGate.current.begin(context);
      const current = () =>
        requestGate.current.current(token, feedback?.scope.current);
      let reported = false;
      const fail = (message) => {
        if (!reported && current()) {
          reported = true;
          feedback?.report(message);
        }
      };
      return new Promise((resolve) => {
        let succeeded = false;
        form[method](url, {
          ...options,
          onCancel: (...args) =>
            callIfCurrent(current, options.onCancel, ...args),
          onStart: (visit) => {
            requestGate.current.started(visit.id);
            feedback?.beginVisit(visit.id);
            options.onStart?.(visit);
          },
          onSuccess: (page) => {
            succeeded = !!resultMessage(page.flash?.actionResult);
            if (!succeeded) fail(feedbackText.uncertain);
            if (current() && succeeded) options.onSuccess?.(page);
          },
          onError: (errors) => {
            if (!current()) return;
            const { general } = splitErrors(errors, fields);
            if (errors.confirmed_count) feedback?.review();
            else if (general.length)
              fail(generalErrorMessage(general.join(" ")));
            options.onError?.(errors);
          },
          onHttpException: (response) => {
            if (current()) {
              fail(httpMessage(response.status));
              options.onHttpException?.(response);
            }
            return false;
          },
          onNetworkError: () => {
            if (current()) {
              fail(feedbackText.uncertain);
              options.onNetworkError?.();
            }
            return false;
          },
          onFinish: (...args) => {
            if (current()) {
              pending.current = false;
              options.onFinish?.(...args);
            }
            resolve(succeeded && current());
          },
        });
      });
    };
  return result;
}
