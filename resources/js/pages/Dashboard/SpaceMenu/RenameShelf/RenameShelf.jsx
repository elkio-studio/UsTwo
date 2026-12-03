// Formulario de nombre de la estantería.

import ActionButton from "../../../../components/ActionButton/ActionButton";
import Field from "../../../../components/Field/Field";

export default function RenameShelf({ spaceUrl, rename }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        rename.patch(spaceUrl, { preserveScroll: true });
      }}
    >
      <Field
        label="Nombre"
        required
        maxLength={50}
        value={rename.data.name}
        onChange={(event) => rename.setData("name", event.target.value)}
        error={rename.errors.name}
      />
      <ActionButton type="submit" tone="primary" disabled={rename.processing}>
        Guardar nombre
      </ActionButton>
    </form>
  );
}
