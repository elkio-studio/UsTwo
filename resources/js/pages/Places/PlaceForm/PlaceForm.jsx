// Formulario de alta de un sitio visitado.

import SelectField from "../../../components/SelectField/SelectField";
import ActionButton from "../../../components/ActionButton/ActionButton";
import { useId, useRef } from "react";
import Field from "../../../components/Field/Field";
import styles from "./PlaceForm.module.css";

export default function PlaceForm({
  form,
  lists,
  onSave,
  editing,
  onCancel,
  nameRef,
}) {
  const { data, errors, setData } = form;
  const listControl = useRef(null);
  const noteHint = useId();
  const update = (key) => (event) => setData(key, event.target.value);
  function updateCoordinate(key, value) {
    setData({ ...data, [key]: value, mode: "manual" });
  }

  return (
    <form
      onSubmit={(event) => {
        if (!editing && lists.length && !data.list_id) {
          event.preventDefault();
          form.setError("list_id", "Elige una lista para guardar el sitio.");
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
      {editing ? null : lists.length ? (
        <div className={styles.listField}>
          <SelectField
            label="Lista"
            value={data.list_id}
            controlRef={listControl}
            options={lists.map((list) => ({
              value: list.id,
              label: (list.emoji ? list.emoji + " " : "") + list.name,
            }))}
            error={errors.list_id}
            onChange={(value) => {
              setData("list_id", value);
              form.clearErrors("list_id");
            }}
          />
        </div>
      ) : (
        <>
          <Field
            label="Nombre de la primera lista"
            required
            maxLength={50}
            value={data.list_name}
            onChange={update("list_name")}
            error={errors.list_name}
          />
          <Field
            label="Emoji de la primera lista (opcional)"
            maxLength={32}
            value={data.list_emoji}
            onChange={update("list_emoji")}
            error={errors.list_emoji}
          />
          {errors.list_id && <p role="alert">{errors.list_id}</p>}
        </>
      )}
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
