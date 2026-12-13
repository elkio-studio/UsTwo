// Gestión del mueble, separada del selector de estanterías.
import { useEffect, useId, useRef } from "react";
import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../../hooks/useFeedbackForm";
import ActionButton from "../../../../components/ActionButton/ActionButton";
import FormDialog from "../../../../components/FormDialog/FormDialog";
import InviteToShelf from "../InviteToShelf/InviteToShelf";
import RenameShelf from "../RenameShelf/RenameShelf";
import ShelfMembers from "../ShelfMembers/ShelfMembers";
import styles from "./ShelfManagementMenu.module.css";

export default function ShelfManagementMenu({ activeSpace, isOwner, outgoing, members, editing }) {
  const feedback = useActionFeedback();
  const invite = useForm({ username: "" }, ["username"]);
  const rename = useForm({ name: activeSpace.name }, ["name"]);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const closeButton = useRef(null);
  const observer = useRef(null);
  const titleId = useId();
  const spaceUrl = `/espacios/${activeSpace.id}`;
  const busy = rename.processing || invite.processing;
  useEffect(() => () => observer.current?.disconnect(), []);
  function open() {
    if (!dialog.current.open) dialog.current.showModal();
    closeButton.current?.focus();
  }
  function close() {
    if (busy) return;
    observer.current?.disconnect();
    dialog.current.close();
    trigger.current?.focus();
  }
  function restore() {
    if (!dialog.current?.isConnected) return;
    observer.current?.disconnect();
    if (document.querySelector("dialog[data-shelf-action-dialog][open]")) {
      observer.current = new MutationObserver(restore);
      observer.current.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
    } else open();
  }
  useEffect(() => { if (editing) open(); }, [editing]);
  function action(kind) {
    feedback.confirm({ action: kind, type: "space", label: activeSpace.name }, () =>
      feedback.visit("delete", spaceUrl + (kind === "left" ? "/pertenencia" : ""), kind === "deleted" ? { confirmed: true } : {}));
  }
  return (
    <>
      <button ref={trigger} type="button" className={styles.tab} aria-label="Gestionar estantería" title="Gestionar estantería" aria-haspopup="dialog" onClick={open}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 5a5 5 0 0 0-5.8 6.8L3 17a2.1 2.1 0 0 0 3 3l5.2-5.2A5 5 0 0 0 18 9l-3 3-3-3 3-3Z" />
        </svg>
        <span className={styles.hint}>Gestionar estantería</span>
      </button>
      <FormDialog ref={dialog} titleId={titleId} title="Ajustes de estantería" className={styles.dialog} aria-busy={busy}
        onCancel={(event) => { event.preventDefault(); event.stopPropagation(); close(); }}>
        <ActionButton ref={closeButton} className={styles.closeButton} onClick={close} aria-disabled={busy} aria-label="Cerrar ajustes de estantería" title="Cerrar">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </ActionButton>
        <p>{activeSpace.name}</p>
        {isOwner && (
          <>
            <fieldset disabled={busy} className={styles.management}>
              <RenameShelf {...{ spaceUrl, rename }} />
              <InviteToShelf {...{ spaceUrl, invite }} />
            </fieldset>
            <ShelfMembers {...{ spaceUrl, members, outgoing }} space={activeSpace} onActionSuccess={restore} disabled={busy} />
          </>
        )}
        <div className={styles.dangerZone}>
          <ActionButton tone="danger" disabled={busy} onClick={() => action(isOwner ? "deleted" : "left")}>
            {isOwner ? "Borrar estantería" : "Salir de la estantería"}
          </ActionButton>
        </div>
      </FormDialog>
    </>
  );
}
