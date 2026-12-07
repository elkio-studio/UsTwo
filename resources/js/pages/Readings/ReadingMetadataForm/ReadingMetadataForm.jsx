// Edición de campos permitidos de una lectura y validación bajo cada control.

import useForm from "../../../hooks/useFeedbackForm";

import MetadataSection from "../../../components/MetadataSection/MetadataSection";
import ActionButton from "../../../components/ActionButton/ActionButton";
import Field from "../../../components/Field/Field";

const fields = [
  { name: "title", label: "Título", maxLength: 50 },
  { name: "author", label: "Autoría", maxLength: 255 },
  { name: "publication_date", label: "Fecha de publicación", type: "date" },
  {
    name: "description",
    label: "Descripción",
    multiline: true,
    showCount: true,
    maxLength: 500,
  },
];

export default function ReadingMetadataForm({
  reading,
  editableMetadata,
  url,
  className,
  open,
  onToggle,
}) {
  const original = Object.fromEntries(
    fields.map(({ name }) => [name, reading[name] ?? ""]),
  );
  const form = useForm(original, editableMetadata);
  const isEditable = (name) => editableMetadata.includes(name);
  const visibleFields = fields.filter(({ name }) => isEditable(name));
  const changes = Object.fromEntries(
    Object.entries(form.data).filter(
      ([name, value]) => isEditable(name) && value !== original[name],
    ),
  );

  if (visibleFields.length === 0) return null;

  return (
    <MetadataSection
      className={className}
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (Object.keys(changes).length === 0) return;
          form.transform(() => ({
            ...changes,
            metadata_version: reading.metadata_version,
          }));
          form.patch(url, {
            preserveScroll: true,
            onError: () => onToggle(true),
          });
        }}
      >
        {visibleFields.map(({ name, ...field }) => (
          <Field
            key={name}
            {...field}
            name={name}
            required={name === "title"}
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
          Guardar datos comunes
        </ActionButton>
      </form>
    </MetadataSection>
  );
}
