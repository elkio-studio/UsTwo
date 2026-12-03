// Campos de alta manual de una lectura.

import Field from "../../../components/Field/Field";

export default function ReadingManualFields({ data, errors, onChange }) {
  return (
    <>
      {" "}
      <Field
        label="Título"
        name="title"
        required
        autoFocus
        maxLength={50}
        value={data.title}
        onChange={onChange}
        error={errors.title}
      />
      <Field
        label="Autoría (opcional)"
        name="author"
        maxLength={255}
        value={data.author}
        onChange={onChange}
        error={errors.author}
      />
      <Field
        label="Fecha de publicación (opcional)"
        name="publication_date"
        type="date"
        value={data.publication_date}
        onChange={onChange}
        error={errors.publication_date}
      />
      <Field
        label="Descripción (opcional)"
        name="description"
        multiline
        showCount
        maxLength={500}
        value={data.description}
        onChange={onChange}
        error={errors.description}
      />
    </>
  );
}
