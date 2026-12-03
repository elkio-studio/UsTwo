// Coordina búsqueda automática, envío explícito y composición de texto.
import { useEffect, useRef, useState } from "react";
import createSearchDebouncer from "../utils/createSearchDebouncer";

export default function useLiveSearch(options) {
  const { query, contextKey, enabled = true, allowEmpty = false } = options;
  const callbacks = useRef(options);
  callbacks.current = options;
  const value = useRef(query);
  const composing = useRef(false);
  const [composition, setComposition] = useState(false);
  const debouncer = useRef(null);
  if (!debouncer.current) debouncer.current = createSearchDebouncer();
  const pending = useRef(null);
  const generation = useRef(0);

  function cancel() {
    debouncer.current.cancel();
    generation.current += 1;
    pending.current = null;
    callbacks.current.onInvalidate();
  }
  function run(term) {
    const current = callbacks.current;
    if (!current.enabled && current.enabled !== undefined) return;
    if (composing.current || (!term && !current.allowEmpty)) return;
    const key = JSON.stringify([current.contextKey, term]);
    if (pending.current === key) return;
    const version = ++generation.current;
    pending.current = key;
    Promise.resolve(current.onSearch(term)).finally(() => {
      if (generation.current === version) pending.current = null;
    });
  }
  function change(next) {
    if (value.current === next) return;
    value.current = next;
    cancel();
    callbacks.current.onReset();
    callbacks.current.onQueryChange(next);
  }
  useEffect(() => {
    value.current = query;
    cancel();
    callbacks.current.onReset();
    const term = query.trim();
    if (enabled && !composition && (term || allowEmpty))
      debouncer.current.schedule(() => run(term));
    return cancel;
  }, [query, contextKey, enabled, allowEmpty, composition]);

  return {
    change,
    cancel,
    searchNow() {
      debouncer.current.flush(() => run(value.current.trim()));
    },
    onCompositionStart() {
      composing.current = true;
      cancel();
      setComposition(true);
    },
    onCompositionEnd(event) {
      composing.current = false;
      change(event.currentTarget.value);
      setComposition(false);
    },
  };
}
