// Búsqueda de sitios por nombre o dirección.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import { feedbackText, httpMessage } from "../../../utils/feedbackMessages";

import { useId, useRef, useState } from "react";
import useLiveSearch from "../../../hooks/useLiveSearch";
import Field from "../../../components/Field/Field";
import { readCurrentJson, STALE_RESPONSE } from "../../../utils/feedback";
import styles from "./PlaceSearch.module.css";

export default function PlaceSearch({ url, onSelect }) {
  const feedback = useActionFeedback();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  const hintId = useId();

  function invalidate() {
    request.current?.abort();
    request.current = null;
  }
  const live = useLiveSearch({
    query,
    contextKey: url,
    onQueryChange: setQuery,
    onSearch: search,
    onInvalidate: invalidate,
    onReset() {
      setResults([]);
      setMessage("");
      setFieldError("");
      setLoading(false);
    },
  });

  async function search(term) {
    invalidate();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setMessage("");
    setFieldError("");
    setResults([]);

    try {
      const response = await fetch(
        url + "?" + new URLSearchParams({ q: term }),
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        },
      );
      if (controller.signal.aborted || request.current !== controller) return;
      const data = await readCurrentJson(response, controller.signal);
      if (
        data === STALE_RESPONSE ||
        controller.signal.aborted ||
        request.current !== controller
      )
        return;
      if (!response.ok) {
        if (data.errors?.q?.[0]) setFieldError(data.errors.q[0]);
        else
          feedback.report(
            response.status === 422
              ? feedbackText.geocodingSearch
              : httpMessage(response.status),
          );
        return;
      }
      setResults(data);
      if (!data.length)
        setMessage(
          "No hay coincidencias precisas con los datos indicados. Añade ciudad y país, revisa el código postal si lo has incluido o elige un punto en el mapa.",
        );
    } catch (error) {
      if (!controller.signal.aborted && request.current === controller) {
        feedback.report(feedbackText.geocodingSearch);
      }
    } finally {
      if (!controller.signal.aborted && request.current === controller)
        setLoading(false);
    }
  }

  return (
    <section aria-label="Buscar una ubicación">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          live.searchNow();
        }}
      >
        <Field
          label="Nombre o dirección"
          type="search"
          required
          maxLength={255}
          aria-describedby={hintId}
          error={fieldError}
          value={query}
          onChange={(event) => live.change(event.target.value)}
          onCompositionStart={live.onCompositionStart}
          onCompositionEnd={live.onCompositionEnd}
        />
        <p id={hintId}>
          Añade ciudad, código postal y país para distinguir direcciones con
          nombres similares.
        </p>
        <ActionButton type="submit" tone="primary" disabled={loading}>
          {loading ? "Buscando…" : "Buscar"}
        </ActionButton>
      </form>
      {loading && <p role="status">Buscando ubicaciones…</p>}
      {message && <p role="status">{message}</p>}
      {results.length > 0 && (
        <ul className={styles.results}>
          {results.map((result, index) => (
            <li key={index}>
              <ActionButton
                type="button"
                className={styles.result}
                onClick={() => {
                  live.cancel();
                  setLoading(false);
                  onSelect(result);
                }}
              >
                {result.address}
              </ActionButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
