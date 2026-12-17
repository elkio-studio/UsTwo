// Formulario para crear una estantería.

import ActionButton from "../../../../components/ActionButton/ActionButton";
import useForm from "../../../../hooks/useFeedbackForm";

import Field from "../../../../components/Field/Field";
import styles from "./AddShelf.module.css";

export default function AddShelf() {
  const create = useForm({ name: "" }, ["name"]);

  return (
    <details open={create.hasErrors || undefined}>
      <summary className={styles.summary}>
        <span className={styles.collapsed} aria-hidden="true">
          +
        </span>
        <span className={styles.expanded} aria-hidden="true">
          −
        </span>
        {" Añadir estantería"}
      </summary>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          create.post("/espacios");
        }}
      >
        <Field
          label="Nombre de la estantería"
          required
          maxLength={50}
          value={create.data.name}
          onChange={(event) => create.setData("name", event.target.value)}
          error={create.errors.name}
        />
        <ActionButton
          className={styles.createButton}
          type="submit"
          tone="primary"
          disabled={create.processing}
        >
          Crear estantería
        </ActionButton>
      </form>
    </details>
  );
}
