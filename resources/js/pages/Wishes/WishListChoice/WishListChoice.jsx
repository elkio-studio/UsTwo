// Elección de lista del deseo con error asociado y acceso a la creación.

import SelectField from "../../../components/SelectField/SelectField";
import ActionButton from "../../../components/ActionButton/ActionButton";
import styles from "./WishListChoice.module.css";

export default function WishListChoice({
  lists,
  value,
  error,
  controlRef,
  createRef,
  creating,
  allowCreate,
  onChange,
  onCreate,
}) {
  return (
    <div className={styles.choice}>
      <SelectField
        compactChoices
        label="Lista"
        value={value}
        options={lists.map((list) => ({ value: list.id, label: list.name }))}
        controlRef={controlRef}
        error={error}
        onChange={onChange}
        placeholder={
          lists.length
            ? "Elige una lista"
            : "Crea una lista para guardar tu deseo"
        }
      />
      {allowCreate && (
        <ActionButton
          ref={createRef}
          onClick={onCreate}
          aria-expanded={creating}
          aria-haspopup="dialog"
          aria-controls="wish-list-creation"
        >
          Crear lista
        </ActionButton>
      )}
    </div>
  );
}
