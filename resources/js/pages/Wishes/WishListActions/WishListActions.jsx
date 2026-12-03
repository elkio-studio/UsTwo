// Gestión compartida de listas: renombrado modal y borrado confirmado.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import WishListEditDialog from "../WishListEditDialog/WishListEditDialog";

import { useCallback, useRef, useState } from "react";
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
  const url = `/espacios/${spaceId}/deseos/listas/${list.id}`;

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);

  return (
    <>
      <WishMenu
        label={`Opciones de la lista ${list.name}`}
        open={open}
        onOpen={() => {
          setOpen(true);
        }}
        onClose={close}
        processing={false}
        trigger={trigger}
      >
        <div className={styles.buttons}>
          <ActionButton
            type="button"
            onClick={() => {
              setOpen(false);
              setRenaming(true);
            }}
          >
            Editar
          </ActionButton>
          <ActionButton
            tone="danger"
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
          </ActionButton>
        </div>
      </WishMenu>
      {renaming && (
        <WishListEditDialog
          list={list}
          url={url}
          selectedListId={selectedListId}
          triggerRef={trigger}
          onClose={() => setRenaming(false)}
        />
      )}
    </>
  );
}
