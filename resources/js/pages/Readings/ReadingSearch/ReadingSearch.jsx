// Búsqueda de lecturas y selección de colección o ficha del catálogo.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import { feedbackText, httpMessage } from "../../../utils/feedbackMessages";
import { useId, useRef, useState } from "react";
import useLiveSearch from "../../../hooks/useLiveSearch";
import Field from "../../../components/Field/Field";
import { readCurrentJson, STALE_RESPONSE } from "../../../utils/feedback";
import ReadingSearchResults from "../ReadingSearchResults/ReadingSearchResults";
import styles from "./ReadingSearch.module.css";

export default function ReadingSearch({
  category,
  url,
  onSelect,
  onManual,
  saving = false,
}) {
  const feedback = useActionFeedback();
  const [query, setQuery] = useState("");
  const [volume, setVolume] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(null);
  const selecting = useRef(false);
  const [selectionPending, setSelectionPending] = useState(false);
  const locked = saving || selectionPending;
  const field = useRef(null);
  const searchHint = useId();
  const minimum = category === "books" ? 3 : 1;
  const comics = category === "comics";
  const choosingVolume = comics && !volume;

  function invalidate() {
    request.current?.abort();
    request.current = null;
  }
  const live = useLiveSearch({
    query,
    enabled: Boolean(volume) || query.trim().length >= minimum,
    contextKey: JSON.stringify([url, category, volume?.id]),
    allowEmpty: Boolean(volume),
    onQueryChange: setQuery,
    onSearch: search,
    onInvalidate: invalidate,
    onReset() {
      setResults(null);
      setError("");
      setBusy(false);
    },
  });

  async function load(path, params, onSuccess) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        `${url}/catalogo${path}?${new URLSearchParams({ category, ...params })}`,
        {
          headers: { Accept: "application/json" },
          signal: controller.signal,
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
        if (data.errors?.q?.[0]) setError(data.errors.q[0]);
        else
          feedback.report(
            response.status === 422
              ? feedbackText.catalog
              : httpMessage(response.status),
          );
        return;
      }
      if (!controller.signal.aborted && request.current === controller)
        await onSuccess(data);
    } catch (error) {
      if (!controller.signal.aborted && request.current === controller)
        feedback.report(feedbackText.catalog);
    } finally {
      if (!controller.signal.aborted && request.current === controller)
        setBusy(false);
    }
  }

  function search(term, page = 1, selectedVolume = volume) {
    if (selecting.current || saving) return;
    if (page === 1) setResults(null);
    return load(
      "",
      {
        q: term,
        page,
        ...(selectedVolume ? { volume: selectedVolume.id } : {}),
      },
      (data) => {
        setResults({ ...data, term, page });
      },
    );
  }

  async function choose(item) {
    if (selecting.current || saving) return;
    live.cancel();
    setBusy(false);
    if (choosingVolume) {
      setVolume(item);
      setQuery("");
      field.current?.focus();
      return;
    }
    selecting.current = true;
    setSelectionPending(true);
    try {
      await load("/ficha", { id: item.id }, onSelect);
    } finally {
      selecting.current = false;
      setSelectionPending(false);
    }
  }

  return (
    <div className={styles.search}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!locked) live.searchNow();
        }}
      >
        {volume && (
          <p>
            <strong>{volume.title}</strong> {volume.context}{" "}
            <ActionButton
              type="button"
              disabled={busy || locked}
              onClick={() => {
                live.cancel();
                setBusy(false);
                setVolume(null);
                setQuery("");
                setResults(null);
                setError("");
                field.current?.focus();
              }}
            >
              Cambiar colección
            </ActionButton>
          </p>
        )}
        <Field
          ref={field}
          autoFocus
          label={
            volume
              ? "Número (opcional)"
              : choosingVolume
                ? "Nombre de la colección"
                : "Título"
          }
          error={error}
          aria-describedby={category === "books" ? searchHint : undefined}
          disabled={locked}
          value={query}
          maxLength={volume ? 24 : 120}
          onChange={(event) => live.change(event.target.value)}
          onCompositionStart={live.onCompositionStart}
          onCompositionEnd={live.onCompositionEnd}
        />
        {category === "books" && (
          <p id={searchHint}>Escribe al menos 3 letras para buscar libros.</p>
        )}
        <ActionButton
          type="submit"
          tone="primary"
          disabled={
            busy || locked || (!volume && query.trim().length < minimum)
          }
        >
          Buscar
        </ActionButton>
      </form>
      {comics && (
        <a data-link-kind="external" href="https://comicvine.gamespot.com/">
          Comic Vine
        </a>
      )}
      {category === "manga" && (
        <a data-link-kind="external" href="https://www.mangaupdates.com/">
          MangaUpdates
        </a>
      )}
      {(busy || saving) && (
        <p role="status">
          {saving ? "Guardando lectura…" : "Consultando el catálogo…"}
        </p>
      )}
      {results && (
        <ReadingSearchResults
          results={results}
          busy={busy || locked}
          onChoose={choose}
          onPage={(page) => {
            live.cancel();
            search(results.term, page);
          }}
        />
      )}
      <div>
        <ActionButton
          type="button"
          disabled={busy || locked}
          onClick={() => {
            if (selecting.current || saving) return;
            live.cancel();
            setBusy(false);
            onManual();
          }}
        >
          Añadir a mano
        </ActionButton>
      </div>
    </div>
  );
}
