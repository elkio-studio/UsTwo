// Campo de formulario reutilizable con etiqueta y mensaje de error.

import { useId, useState } from "react";
import { textLength, acceptsText } from "../../utils/textLimit";
import styles from "./Field.module.css";
import { useActionFeedback } from "../ActionFeedback/ActionFeedback";

export default function Field({
  label,
  error: serverError,
  multiline,
  showCount = false,
  action,
  announceError = true,
  ...props
}) {
  const id = useId();
  const feedback = useActionFeedback();
  const [nativeError, setNativeError] = useState("");
  const error = serverError || nativeError;
  const Input = multiline ? "textarea" : "input";
  const limited = showCount || props.maxLength === 50;
  const counting = showCount && !props.disabled && !props.readOnly;
  const control = (
    <Input
      id={id}
      rows={multiline ? 1 : undefined}
      {...props}
      maxLength={limited ? undefined : props.maxLength}
      aria-invalid={!!error}
      aria-describedby={
        [
          props["aria-describedby"],
          error ? id + "-error" : null,
          counting ? id + "-count" : null,
        ]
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
        Array.from(event.currentTarget.form?.elements ?? [])
          .find((field) => field.willValidate && !field.validity.valid)
          ?.focus();
        props.onInvalid?.(event);
      }}
      onChange={(event) => {
        if (
          limited &&
          !acceptsText(event.currentTarget.value, props.value, props.maxLength)
        ) {
          setNativeError(`El máximo es de ${props.maxLength} caracteres.`);
          return;
        }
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
      {counting && (
        <small id={id + "-count"} className={styles.counter}>
          {textLength(props.value)} / {props.maxLength}
        </small>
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
