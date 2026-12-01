// Búsqueda de sitios por nombre o dirección.

import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import { feedbackText, httpMessage } from "../../../utils/feedbackMessages";

import { useEffect, useId, useRef, useState } from "react";
import Field from "../../../components/Field/Field";
import { readCurrentJson, STALE_RESPONSE } from "../../../utils/feedback";

export default function PlaceSearch({ url, onSelect }) {
  const feedback = useActionFeedback();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  const hintId = useId();

  useEffect(() => () => request.current?.abort(), []);

  async function search(event) {
    event.preventDefault();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setMessage("");
    setFieldError("");
    setResults([]);

    try {
      const response = await fetch(
        url + "?" + new URLSearchParams({ q: query }),
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        },
      );
      const data = await readCurrentJson(response, controller.signal);
      if (data === STALE_RESPONSE) return;
      if (!response.ok) {
        if (data.errors?.q?.[0]) setFieldError(data.errors.q[0]);
        else
          feedback.report(
            response.status === 422
              ? feedbackText.geocoding
              : httpMessage(response.status),
          );
        return;
      }
      setResults(data);
      if (!data.length)
        setMessage(
          "Sin resultados. Prueba con parte del nombre y la ciudad, o elige un punto en el mapa.",
        );
    } catch (error) {
      if (!controller.signal.aborted) {
        feedback.report(feedbackText.geocoding);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <section aria-label="Buscar una ubicación">
      <form onSubmit={search}>
        <Field
          label="Nombre o dirección"
          type="search"
          required
          maxLength={255}
          aria-describedby={hintId}
          error={fieldError}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p id={hintId}>
          Añade la ciudad o el código postal para afinar la búsqueda.
        </p>
        <button disabled={loading}>{loading ? "Buscando…" : "Buscar"}</button>
      </form>
      {message && <p role="status">{message}</p>}
      {results.length > 0 && (
        <ul>
          {results.map((result, index) => (
            <li key={index}>
              <button type="button" onClick={() => onSelect(result)}>
                {result.address}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
