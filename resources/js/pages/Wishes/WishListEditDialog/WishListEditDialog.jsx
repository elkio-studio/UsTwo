// Formulario modal de edición de una lista de deseos.

import { useEffect, useId, useRef } from "react";
import useForm from "../../../hooks/useFeedbackForm";
import Field from "../../../components/Field/Field";
import FormDialog from "../../../components/FormDialog/FormDialog";
import FormActions from "../../../components/FormActions/FormActions";
import ActionButton from "../../../components/ActionButton/ActionButton";

export default function WishListEditDialog({
  list,
  url,
  selectedListId,
  triggerRef,
  onClose,
}) {
  const dialog = useRef(null);
  const titleId = useId();
  const form = useForm({ name: list.name, selected_list_id: selectedListId }, [
    "name",
  ]);
  useEffect(() => {
    const popup = dialog.current;
    popup.showModal();
    return () => popup.close();
  }, []);
  function close() {
    if (form.processing) return;
    dialog.current.close();
    onClose();
    triggerRef.current?.focus();
  }
  return (
    <FormDialog
      ref={dialog}
      titleId={titleId}
      title="Editar lista"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form
        aria-busy={form.processing}
        onSubmit={(event) => {
          event.preventDefault();
          if (form.processing) return;
          form.patch(url, {
            preserveScroll: true,
            onSuccess: () => {
              dialog.current.close();
              onClose();
              triggerRef.current?.focus();
            },
          });
        }}
      >
        <Field
          label="Nombre de la lista"
          autoFocus
          required
          maxLength={50}
          value={form.data.name}
          onChange={(event) => form.setData("name", event.target.value)}
          error={form.errors.name}
        />
        <FormActions>
          <ActionButton type="submit" tone="primary" disabled={form.processing}>
            {form.processing ? "Guardando…" : "Guardar cambios"}
          </ActionButton>
          <ActionButton disabled={form.processing} onClick={close}>
            Cancelar
          </ActionButton>
        </FormActions>
      </form>
    </FormDialog>
  );
}
