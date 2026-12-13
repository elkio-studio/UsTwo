import { useEffect, useRef, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { useActionFeedback } from "../components/ActionFeedback/ActionFeedback";
import { createShelfNavigator } from "../utils/shelfNavigation";
import { shelfPreference } from "../utils/shelfPreference";

export default function useShelfNavigation(activeSpace) {
  const { sessionUserId } = usePage().props;
  const feedback = useActionFeedback();
  const latest = useRef({ activeSpace, feedback });
  latest.current = { activeSpace, feedback };
  const ownVisit = useRef(false);
  const [state, setState] = useState(null);
  const navigator = useRef(null);
  if (!navigator.current) {
    navigator.current = createShelfNavigator({
      currentId: () => latest.current.activeSpace?.id,
      onState: setState,
      request: (space, handlers) => {
        let token;
        const fail = () => {
          if (!handlers.current()) return;
          handlers.error();
          latest.current.feedback.report("No se pudo abrir la estantería. Inténtalo de nuevo.");
        };
        ownVisit.current = true;
        router.get(`/${space.slug}`, {}, {
          preserveState: true,
          preserveScroll: true,
          onCancelToken: (value) => { token = value; if (!handlers.current()) token.cancel(); },
          onBeforeUpdate: () => { if (!handlers.current()) token?.cancel(); },
          onSuccess: handlers.success,
          onError: fail,
          onHttpException: () => { fail(); return false; },
          onNetworkError: () => { fail(); return false; },
        });
        ownVisit.current = false;
        return () => token?.cancel();
      },
    });
  }
  useEffect(() => {
    const off = router.on("before", () => { if (!ownVisit.current) navigator.current.cancel(); });
    const history = router.on("navigate", ({ detail }) => {
      if (detail.type === "history") navigator.current.cancel();
    });
    return () => { off(); history(); navigator.current.cancel(); };
  }, []);
  useEffect(() => {
    shelfPreference.account(sessionUserId);
    if (activeSpace) shelfPreference.remember(sessionUserId, activeSpace.id,
      () => latest.current.feedback.report("La estantería está abierta, pero no se pudo recordar para el próximo acceso."));
  }, [sessionUserId, activeSpace?.id]);

  function activate(event, space) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigator.current.choose(space);
  }
  return { state, activate, cancel: () => navigator.current.cancel() };
}
