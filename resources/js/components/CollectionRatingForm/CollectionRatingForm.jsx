// Edición de la valoración personal.

import ActionButton from "../../components/ActionButton/ActionButton";
import useForm from "../../hooks/useFeedbackForm";

import Field from "../Field/Field";

export default function CollectionRatingForm({
  ownRating,
  url,
  className,
  readOnly = false,
  open,
  onToggle,
}) {
  const rating = useForm(
    {
      score: ownRating?.score ?? "",
      note: ownRating?.note ?? "",
    },
    ["score", "note"],
  );

  return (
    <details
      className={className}
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
    >
      <summary>Tu valoración</summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!readOnly)
            rating.put(url + "/valoracion", {
              preserveScroll: "errors",
              onError: () => onToggle(true),
            });
        }}
      >
        <Field
          label="Tu puntuación (0 a 100)"
          type="number"
          min="0"
          max="100"
          step="1"
          disabled={readOnly}
          value={rating.data.score}
          onChange={(event) => rating.setData("score", event.target.value)}
          error={rating.errors.score}
        />
        <Field
          label="Tu nota"
          multiline
          showCount
          disabled={readOnly}
          maxLength={500}
          value={rating.data.note}
          onChange={(event) => rating.setData("note", event.target.value)}
          error={rating.errors.note}
        />
        <ActionButton
          type="submit"
          tone="primary"
          disabled={readOnly || rating.processing}
        >
          Guardar mi valoración
        </ActionButton>
      </form>
    </details>
  );
}
