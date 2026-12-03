// Búsqueda en TMDB y estados de carga y error.

import ActionButton from "../../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";
import { feedbackText, httpMessage } from "../../../../utils/feedbackMessages";

import { useState, useRef } from "react";
import useLiveSearch from "../../../../hooks/useLiveSearch";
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
  function invalidate() {
    request.current?.abort();
    request.current = null;
  }
  const live = useLiveSearch({
    query,
    contextKey: moviesUrl,
    enabled: !manual && !processing && !hasMatches,
    onQueryChange: setQuery,
    onSearch: search,
    onInvalidate: invalidate,
    onReset() {
      setResults(null);
      setSearchError("");
      setSearching(false);
    },
  });

  async function search(term) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSearching(true);
    setSearchError("");
    setResults(null);
    onSearch();
    try {
      const response = await fetch(
        `${moviesUrl}/catalogo?` + new URLSearchParams({ q: term }),
        {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        },
      );
      if (controller.signal.aborted || request.current !== controller) return;
      const payload = await response.json();
      if (controller.signal.aborted || request.current !== controller) return;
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
      if (!controller.signal.aborted && request.current === controller)
        feedback.report(feedbackText.catalog);
    } finally {
      if (!controller.signal.aborted && request.current === controller)
        setSearching(false);
    }
  }

  if (manual) return null;

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          live.searchNow();
        }}
      >
        <Field
          label="Buscar un título en TMDB"
          type="search"
          required
          maxLength={255}
          value={query}
          onChange={(event) => live.change(event.target.value)}
          onCompositionStart={live.onCompositionStart}
          onCompositionEnd={live.onCompositionEnd}
          error={searchError}
        />
        <ActionButton
          type="submit"
          tone="primary"
          disabled={searching || processing}
        >
          {searching ? "Buscando…" : "Buscar"}
        </ActionButton>
      </form>
      {!hasMatches && error && <p role="alert">{error}</p>}
      {results && !hasMatches && (
        <CatalogResults
          {...{ results, item, selected, processing }}
          onSelect={(entry) => {
            live.cancel();
            setSearching(false);
            onSelect(entry);
          }}
        />
      )}
      <ActionButton
        type="button"
        className={styles.manual}
        disabled={searching || processing}
        onClick={() => {
          live.cancel();
          setSearching(false);
          onManual();
        }}
      >
        Añadir a mano
      </ActionButton>
    </>
  );
}
