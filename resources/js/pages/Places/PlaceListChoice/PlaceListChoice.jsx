// Elección de lista antes de buscar o introducir un sitio.

import SelectField from "../../../components/SelectField/SelectField";
import Field from "../../../components/Field/Field";

export default function PlaceListChoice({ form, lists, controlRef, formId }) {
  const { data, errors, setData } = form;
  return lists.length ? (
    <SelectField
      compactChoices
      label="Lista"
      placeholder="Elige una lista"
      value={data.list_id}
      controlRef={controlRef}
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
  ) : (
    <>
      <Field
        form={formId}
        label="Nombre de la primera lista"
        required
        maxLength={50}
        value={data.list_name}
        onChange={(event) => setData("list_name", event.target.value)}
        error={errors.list_name}
      />
      <Field
        form={formId}
        label="Emoji de la primera lista (opcional)"
        maxLength={32}
        value={data.list_emoji}
        onChange={(event) => setData("list_emoji", event.target.value)}
        error={errors.list_emoji}
      />
      {errors.list_id && <p role="alert">{errors.list_id}</p>}
    </>
  );
}
