// Gestión compartida de listas: renombrado modal y borrado confirmado.

import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../hooks/useFeedbackForm";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Field from "../../../components/Field/Field";
import WishMenu from "../WishMenu/WishMenu";
import styles from "./WishListActions.module.css";

export default function WishListActions({
  list,
  spaceId,
  selectedListId,
  onDeleted,
}) {
  const feedback = useActionFeedback();
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const trigger = useRef(null);
  const dialog = useRef(null);
  const titleId = useId();
  const rename = useForm(
    { name: list.name, selected_list_id: selectedListId },
    ["name"],
  );
  const url = `/espacios/${spaceId}/deseos/listas/${list.id}`;

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!renaming) return;
    const popup = dialog.current;
    popup.showModal();
    return () => popup.close();
  }, [renaming]);

  function cancelRename() {
    if (rename.processing) return;
    dialog.current?.close();
    setRenaming(false);
    trigger.current?.focus();
  }

  return (
    <>
      <WishMenu
        label={`Opciones de la lista ${list.name}`}
        open={open}
        onOpen={() => {
          setOpen(true);
        }}
        onClose={close}
        processing={rename.processing}
        trigger={trigger}
      >
        <div className={styles.buttons}>
          <button
            className={styles.edit}
            type="button"
            onClick={() => {
              rename.setData({
                name: list.name,
                selected_list_id: selectedListId,
              });
              rename.clearErrors();
              setOpen(false);
              setRenaming(true);
            }}
          >
            Editar
          </button>
          <button
            className={styles.danger}
            type="button"
            onClick={() => {
              setOpen(false);
              const count = list.wishes.length;
              feedback.confirm(
                {
                  action: "deleted",
                  type: "wish_list",
                  label: list.name,
                  count,
                },
                () => {
                  return feedback.visit(
                    "delete",
                    url,
                    {
                      confirmed: true,
                      confirmed_count: count,
                      selected_list_id: selectedListId,
                    },
                    {
                      preserveScroll: true,
                      onSuccess: onDeleted,
                      onError: (errors) => {
                        if (!errors.confirmed_count) return;
                        feedback.review();
                        return true;
                      },
                    },
                  );
                },
              );
            }}
          >
            Eliminar
          </button>
        </div>
      </WishMenu>
      {renaming && (
        <dialog
          ref={dialog}
          className={styles.dialog}
          aria-labelledby={titleId}
          onCancel={(event) => {
            event.preventDefault();
            cancelRename();
          }}
        >
          <form
            className={styles.form}
            aria-busy={rename.processing}
            onSubmit={(event) => {
              event.preventDefault();
              if (rename.processing) return;
              rename.patch(url, {
                preserveScroll: true,
                onSuccess: () => {
                  dialog.current?.close();
                  setRenaming(false);
                  trigger.current?.focus();
                },
              });
            }}
          >
            <h2 id={titleId}>Editar lista</h2>
            <Field
              label="Nombre de la lista"
              autoFocus
              required
              maxLength={255}
              value={rename.data.name}
              onChange={(event) => rename.setData("name", event.target.value)}
              error={rename.errors.name}
            />
            <div className={styles.buttons}>
              <button disabled={rename.processing}>
                {rename.processing ? "Guardando…" : "Guardar cambios"}
              </button>
              <button
                type="button"
                disabled={rename.processing}
                onClick={cancelRename}
              >
                Cancelar
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
