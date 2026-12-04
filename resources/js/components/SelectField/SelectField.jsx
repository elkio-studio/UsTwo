// Selector de formulario con opciones de botón y presentación cálida.

import { useEffect, useId, useRef } from "react";
import styles from "./SelectField.module.css";

export default function SelectField({
  label,
  value,
  options,
  onChange,
  error,
  placeholder = "Elige una opción",
  controlRef,
  compactChoices = false,
}) {
  const id = useId();
  const menu = useRef(null);
  useEffect(() => {
    function closeOutside(event) {
      if (menu.current && !menu.current.contains(event.target))
        menu.current.open = false;
    }
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  const selected = options.find(
    (option) => String(option.value) === String(value),
  );
  function close() {
    menu.current.open = false;
    menu.current.querySelector("summary")?.focus();
  }
  return (
    <div className={styles.field}>
      <span id={id + "-label"}>{label}</span>
      <details
        ref={menu}
        className={`${styles.selector} ${compactChoices ? styles.compact : ""}`}
        onToggle={(event) => {
          if (!compactChoices || !event.currentTarget.open) return;
          const option =
            event.currentTarget.querySelector('[aria-pressed="true"]') ??
            event.currentTarget.querySelector("fieldset button");
          option?.focus();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close();
          }
        }}
      >
        <summary
          ref={controlRef}
          aria-labelledby={id + "-label " + id + "-value"}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
        >
          <span id={id + "-value"}>{selected?.label ?? placeholder}</span>
          <span aria-hidden="true">▾</span>
        </summary>
        <fieldset className={styles.options}>
          <legend className={styles.hidden}>{label}</legend>
          {options.map((option) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={String(value) === String(option.value)}
              onClick={() => {
                onChange(String(option.value));
                close();
              }}
            >
              <span>{option.label}</span>
              {String(value) === String(option.value) && <small>Actual</small>}
            </button>
          ))}
          {!options.length && <p>No hay opciones disponibles.</p>}
        </fieldset>
      </details>
      {error && (
        <span id={id + "-error"} role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
}
