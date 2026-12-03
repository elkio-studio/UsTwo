// Acciones de un deseo; confirmación compartida y destino conservado.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useCallback, useRef, useState } from "react";
import { Link } from "@inertiajs/react";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import WishMenu from "../WishMenu/WishMenu";
import styles from "./WishActions.module.css";

export default function WishActions({ spaceId, wish, onDeleted }) {
  const feedback = useActionFeedback();
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const url = `/espacios/${spaceId}/deseos/${wish.id}`;
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);
  return (
    <>
      <WishMenu
        label={`Opciones de ${wish.title}`}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={close}
        trigger={trigger}
      >
        <div className={styles.buttons}>
          <Link href={`${url}/editar`}>Editar</Link>
          <ActionButton
            type="button"
            tone="danger"
            onClick={() => {
              setOpen(false);
              feedback.confirm(
                { action: "deleted", type: "wish", label: wish.title },
                () =>
                  feedback.visit(
                    "delete",
                    url,
                    { confirmed: true },
                    {
                      preserveScroll: true,
                      onSuccess: onDeleted,
                    },
                  ),
              );
            }}
          >
            Eliminar
          </ActionButton>
        </div>
      </WishMenu>
    </>
  );
}
