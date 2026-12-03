// Consulta inversa cancelable que descarta respuestas de peticiones anteriores.

import { useCallback, useEffect, useRef } from "react";
import { feedbackText } from "../utils/feedbackMessages";

export default function useReverseGeocoding({ url, report }) {
  const request = useRef(null);
  const cancel = useCallback(() => {
    request.current?.abort();
    request.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);
  const lookup = useCallback(
    async (latitude, longitude, isCurrent = () => true) => {
      cancel();
      const controller = new AbortController();
      request.current = controller;
      try {
        const response = await fetch(
          url + "?" + new URLSearchParams({ latitude, longitude }),
          {
            headers: { Accept: "application/json" },
            signal: controller.signal,
          },
        );
        if (!response.ok) throw new Error();
        const [result] = await response.json();
        if (controller.signal.aborted || request.current !== controller)
          return undefined;
        return result ?? null;
      } catch {
        if (
          !controller.signal.aborted &&
          request.current === controller &&
          isCurrent()
        )
          report(feedbackText.geocodingReverse);
        return undefined;
      }
    },
    [url, report, cancel],
  );
  return { lookup, cancel };
}
