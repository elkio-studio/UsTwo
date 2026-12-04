// Formulario de alta de un sitio visitado.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useId } from "react";
import Field from "../../../components/Field/Field";

export default function PlaceForm({
  form,
  lists,
  onSave,
  editing,
  onCancel,
  nameRef,
  listControl,
  formId,
}) {
  const { data, errors, setData } = form;
  const noteHint = useId();
  const update = (key) => (event) => setData(key, event.target.value);
  function updateCoordinate(key, value) {
    setData({ ...data, [key]: value, mode: "manual" });
  }

  return (
    <form
      id={formId}
      onSubmit={(event) => {
        if (!editing && lists.length && !data.list_id) {
          event.preventDefault();
          form.setError("list_id", "Elige una lista para guardar el sitio.");
          const selector = listControl.current?.closest("details");
          if (selector) selector.open = false;
          listControl.current?.focus();
          return;
        }
        onSave(event);
      }}
    >
      <h2>{editing ? "Editar sitio" : "Guardar sitio visitado"}</h2>
      <Field
        label="Nombre del sitio"
        ref={nameRef}
        required={editing || data.mode !== "map"}
        maxLength={50}
        value={data.name}
        onChange={update("name")}
        error={errors.name}
      />
      <Field
        label="Latitud"
        type="number"
        required
        step="any"
        min={-90}
        max={90}
        value={data.latitude}
        onChange={(event) => updateCoordinate("latitude", event.target.value)}
        error={errors.latitude}
      />
      <Field
        label="Longitud"
        type="number"
        required
        step="any"
        min={-180}
        max={180}
        value={data.longitude}
        onChange={(event) => updateCoordinate("longitude", event.target.value)}
        error={errors.longitude}
      />
      <p id={noteHint}>Máximo 500 caracteres.</p>
      <Field
        label="Nota (opcional)"
        multiline
        showCount
        maxLength={500}
        aria-describedby={noteHint}
        value={data.note}
        onChange={update("note")}
        error={errors.note}
      />
      {errors.save && <p role="alert">{errors.save}</p>}
      <ActionButton type="submit" tone="primary" disabled={form.processing}>
        Guardar sitio
      </ActionButton>
      {editing && (
        <ActionButton
          type="button"
          disabled={form.processing}
          onClick={onCancel}
        >
          Cancelar edición
        </ActionButton>
      )}
    </form>
  );
}
