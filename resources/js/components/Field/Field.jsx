// Campo de formulario reutilizable con etiqueta y mensaje de error.

import { useId, useState } from "react";
import styles from "./Field.module.css";
import { useActionFeedback } from "../ActionFeedback/ActionFeedback";

export default function Field({
  label,
  error: serverError,
  multiline,
  action,
  announceError = true,
  ...props
}) {
  const id = useId();
  const feedback = useActionFeedback();
  const [nativeError, setNativeError] = useState("");
  const error = serverError || nativeError;
  const Input = multiline ? "textarea" : "input";
  const control = (
    <Input
      id={id}
      {...props}
      aria-invalid={!!error}
      aria-describedby={
        [props["aria-describedby"], error ? id + "-error" : null]
          .filter(Boolean)
          .join(" ") || undefined
      }
      onInvalid={(event) => {
        if (!feedback) {
          props.onInvalid?.(event);
          return;
        }
        event.preventDefault();
        setNativeError(event.currentTarget.validationMessage);
        event.currentTarget.form?.querySelector(":invalid")?.focus();
        props.onInvalid?.(event);
      }}
      onChange={(event) => {
        if (event.currentTarget.validity.valid) setNativeError("");
        props.onChange?.(event);
      }}
    />
  );

  return (
    <div className={styles.field} data-field>
      <label htmlFor={id}>{label}</label>
      {action ? (
        <div className={styles.withAction}>
          {control}
          {action}
        </div>
      ) : (
        control
      )}
      {error && (
        <span
          id={id + "-error"}
          role={announceError ? "alert" : undefined}
          className={styles.error}
        >
          {error}
        </span>
      )}
    </div>
  );
}
