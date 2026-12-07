// Edición de los datos compartidos según la procedencia de cada campo.

import useForm from "../../../hooks/useFeedbackForm";

import MetadataSection from "../../../components/MetadataSection/MetadataSection";
import ActionButton from "../../../components/ActionButton/ActionButton";
import Field from "../../../components/Field/Field";

const fields = [
  { name: "title", label: "Título", required: true, maxLength: 50 },
  {
    name: "release_year",
    label: "Año de estreno (opcional)",
    type: "number",
    min: 1000,
    max: 9999,
  },
  {
    name: "watched_on",
    label: "Fecha de visionado",
    type: "date",
    required: true,
  },
  {
    name: "overview",
    label: "Sinopsis (opcional)",
    multiline: true,
    showCount: true,
    maxLength: 500,
  },
];

export default function MovieMetadataForm({
  movie,
  editableMetadata,
  url,
  className,
  open,
  onToggle,
}) {
  const values = Object.fromEntries(
    fields.map(({ name }) => [name, movie[name] ?? ""]),
  );
  const form = useForm(values, editableMetadata);
  const editableFields = fields.filter(({ name }) =>
    editableMetadata.includes(name),
  );
  const onlyDate =
    editableFields.length === 1 && editableFields[0].name === "watched_on";
  const changes = Object.fromEntries(
    Object.entries(form.data).filter(
      ([name, value]) =>
        editableMetadata.includes(name) &&
        String(value) !== String(values[name]),
    ),
  );

  if (editableFields.length === 0) return null;

  return (
    <MetadataSection
      className={className}
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      summary={onlyDate ? "Cambiar fecha de visionado" : undefined}
      description={onlyDate ? null : undefined}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (Object.keys(changes).length === 0) return;
          form.transform(() => ({
            ...changes,
            metadata_version: movie.metadata_version,
          }));
          form.patch(url, {
            preserveScroll: true,
            onError: () => onToggle(true),
          });
        }}
      >
        {editableFields.map(({ name, ...field }) => (
          <Field
            key={name}
            {...field}
            disabled={form.processing}
            value={form.data[name]}
            onChange={(event) => form.setData(name, event.target.value)}
            error={form.errors[name]}
          />
        ))}
        {form.errors.metadata_version && (
          <p role="alert">Recarga la ficha antes de guardar.</p>
        )}
        <ActionButton
          type="submit"
          tone="primary"
          disabled={form.processing || Object.keys(changes).length === 0}
          aria-busy={form.processing}
        >
          {onlyDate ? "Guardar fecha" : "Guardar datos comunes"}
        </ActionButton>
      </form>
    </MetadataSection>
  );
}
