// Búsqueda en TMDB y estados de carga y error.

import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";
import { feedbackText, httpMessage } from "../../../../utils/feedbackMessages";

import { useState, useRef, useEffect } from "react";
import Field from "../../../../components/Field/Field";
import CatalogResults from "../CatalogResults/CatalogResults";
import styles from "./CatalogSearchForm.module.css";

export default function CatalogSearchForm({
  manual,
  moviesUrl,
  item,
  selected,
  hasMatches,
  error,
  processing,
  onSearch,
  onSelect,
  onManual,
}) {
  const feedback = useActionFeedback();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function search(event) {
    event.preventDefault();
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSearching(true);
    setSearchError("");
    setResults(null);
    onSearch();
    try {
      const response = await fetch(
        `${moviesUrl}/catalogo?` + new URLSearchParams({ q: query }),
        {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        },
      );
      const payload = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        if (payload.errors?.q?.[0]) {
          setSearchError(payload.errors.q[0]);
          return;
        }
        feedback.report(
          response.status === 422
            ? feedbackText.catalog
            : httpMessage(response.status),
        );
        return;
      }
      setResults(payload.movies);
    } catch (error) {
      if (!controller.signal.aborted) feedback.report(feedbackText.catalog);
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }

  if (manual) return null;

  return (
    <>
      <form onSubmit={search}>
        <Field
          label="Buscar un título en TMDB"
          type="search"
          required
          maxLength={255}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          error={searchError}
        />
        <button disabled={searching || processing}>
          {searching ? "Buscando…" : "Buscar"}
        </button>
      </form>
      {!hasMatches && error && <p role="alert">{error}</p>}
      {results && !hasMatches && (
        <CatalogResults
          {...{ results, item, selected, processing, onSelect }}
        />
      )}
      <button
        type="button"
        className={styles.manual}
        disabled={searching || processing}
        onClick={onManual}
      >
        Añadir a mano
      </button>
    </>
  );
}
