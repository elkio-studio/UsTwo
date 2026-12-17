// Cuenta, invitaciones pendientes y acciones de la sesión.

import { useEffect, useId, useRef, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { useActionFeedback } from "../ActionFeedback/ActionFeedback";
import InvitationList from "../InvitationList/InvitationList";
import FormDialog from "../FormDialog/FormDialog";
import ActionButton from "../ActionButton/ActionButton";
import styles from "./AccountMenu.module.css";

export default function AccountMenu() {
  const { sessionUsername, invitations = [], errors } = usePage().props;
  const feedback = useActionFeedback();
  const menu = useRef(null);
  const dialog = useRef(null);
  const invitationButton = useRef(null);
  const closeButton = useRef(null);
  const busy = useRef(false);
  const [processing, setProcessing] = useState(false);
  const titleId = useId();
  const focusWait = useRef(null);
  useEffect(() => () => focusWait.current?.disconnect(), []);
  function restoreFocus() {
    if (!dialog.current?.isConnected) return;
    if (document.querySelector("dialog[data-shelf-action-dialog][open]")) {
      focusWait.current?.disconnect();
      focusWait.current = new MutationObserver(restoreFocus);
      // Reabrir antes del siguiente frame, donde se entregan los avisos comunes.
      focusWait.current.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["open"],
      });
      return;
    }
    focusWait.current?.disconnect();
    if (!dialog.current.open) dialog.current.showModal();
    closeButton.current?.focus();
  }
  function openInvitations() {
    menu.current.open = false;
    dialog.current.showModal();
    closeButton.current?.focus();
  }
  function closeMenu() {
    menu.current.querySelector("summary")?.focus({ preventScroll: true });
    menu.current.open = false;
  }
  function closeInvitations() {
    if (busy.current) return;
    focusWait.current?.disconnect();
    dialog.current.close();
    menu.current.open = true;
    invitationButton.current?.focus();
  }
  useEffect(() => {
    if (errors?.invitation && !document.querySelector("dialog[data-shelf-action-dialog][open]")) {
      if (menu.current) menu.current.open = false;
      if (dialog.current && !dialog.current.open) dialog.current.showModal();
    }
  }, [errors]);

  function respond(id, response) {
    const action = async () => {
      if (busy.current) return false;
      busy.current = true;
      setProcessing(true);
      try {
        return await feedback.visit(
          "patch",
          `/invitaciones/${id}`,
          { response },
          {
            preserveScroll: true,
            onSuccess: restoreFocus,
          },
        );
      } finally {
        busy.current = false;
        setProcessing(false);
      }
    };
    if (response === "rejected")
      feedback.confirm(
        {
          action: "rejected",
          type: "invitation",
          label:
            invitations.find((item) => item.id === id)?.space || "invitación",
        },
        action,
      );
    else action();
  }
  return (
    <>
      <details
        ref={menu}
        name="ustwo-panels"
        className={styles.accountMenu}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary>
          <span aria-hidden="true">☰</span> @{sessionUsername}
          <span className={styles.label} aria-live="polite" aria-atomic="true">
            {invitations.length} invitaciones pendientes
          </span>
          {invitations.length > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {invitations.length}
            </span>
          )}
        </summary>
        <div className={styles.panel}>
          <div className={styles.accountActions}>
            <Link href="/mi/cuenta">Mi perfil</Link>
            <Link href="/mi/configuracion" onClick={closeMenu}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4" />
              </svg>
              Configuración
            </Link>
            <button ref={invitationButton} type="button" onClick={openInvitations} aria-haspopup="dialog">
              Invitaciones
              {invitations.length > 0 && <span className={styles.badge}>{invitations.length}</span>}
            </button>
            <a href="mailto:elkiostudio@gmail.com">Contacto y ayuda</a>
            <hr className={styles.separator} />
            <Link href="/salir" method="post" as="button" className={styles.signOut}>
              Cerrar sesión
            </Link>
          </div>
        </div>
      </details>
      <FormDialog
        ref={dialog}
        titleId={titleId}
        title="Invitaciones"
        className={styles.invitationDialog}
        aria-busy={processing}
        onCancel={(event) => {
          event.preventDefault();
          event.stopPropagation();
          closeInvitations();
        }}
      >
        <InvitationList
          invitations={invitations}
          error={errors?.invitation}
          onRespond={respond}
          showHeading={false}
          disabled={processing}
        />
        <div className={styles.dialogActions}>
          <ActionButton ref={closeButton} onClick={closeInvitations} aria-disabled={processing}>
            Cerrar
          </ActionButton>
        </div>
      </FormDialog>
    </>
  );
}
