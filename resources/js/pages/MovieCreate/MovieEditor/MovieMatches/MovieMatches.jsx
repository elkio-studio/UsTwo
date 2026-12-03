// Confirmación de coincidencias antes de guardar o vincular.

import ActionButton from "../../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";

import styles from "./MovieMatches.module.css";

export default function MovieMatches({
  matches,
  item,
  manual,
  processing,
  onSave,
  onBack,
}) {
  const feedback = useActionFeedback();
  return (
    <fieldset className={styles.candidates}>
      <legend>¿Es la misma {item}?</legend>
      {matches.map((movie) => (
        <ActionButton
          key={movie.id}
          type="button"
          disabled={processing}
          onClick={() =>
            feedback.confirm(
              {
                action: "duplicate",
                type: item === "serie" ? "series" : "movie",
                label: movie.title,
              },
              () => onSave({ candidate_id: movie.id }),
            )
          }
        >
          {manual ? "Abrir" : "Vincular con"} {movie.title} ·{" "}
          {movie.release_year ?? "Año desconocido"} · vista el{" "}
          {movie.watched_on}
        </ActionButton>
      ))}
      <ActionButton
        disabled={processing}
        type="button"
        onClick={() =>
          feedback.confirm(
            {
              action: "duplicate",
              type: item === "serie" ? "series" : "movie",
              label: "otra ficha",
            },
            () =>
              onSave({
                distinct: true,
                candidate_ids: matches.map((movie) => movie.id),
              }),
          )
        }
      >
        Ninguna corresponde, guardar otra
      </ActionButton>
      {!manual && (
        <ActionButton disabled={processing} type="button" onClick={onBack}>
          Volver a los resultados
        </ActionButton>
      )}
    </fieldset>
  );
}
