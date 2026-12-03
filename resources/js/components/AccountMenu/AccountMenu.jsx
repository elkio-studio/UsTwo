// Cuenta, invitaciones pendientes y acciones de la sesión.

import { useEffect, useRef } from "react";
import { Link, usePage } from "@inertiajs/react";
import { useActionFeedback } from "../ActionFeedback/ActionFeedback";
import InvitationList from "../InvitationList/InvitationList";
import styles from "./AccountMenu.module.css";

export default function AccountMenu() {
  const { sessionUsername, invitations = [], errors } = usePage().props;
  const feedback = useActionFeedback();
  const menu = useRef(null);
  const focusFrame = useRef(null);
  useEffect(() => () => cancelAnimationFrame(focusFrame.current), []);
  function restoreFocus() {
    if (!menu.current) return;
    if (document.querySelector("dialog[data-shelf-action-dialog][open]")) {
      focusFrame.current = requestAnimationFrame(restoreFocus);
      return;
    }
    menu.current.querySelector("summary")?.focus();
  }
  useEffect(() => {
    if (errors?.invitation && menu.current) menu.current.open = true;
  }, [errors]);

  function respond(id, response) {
    const action = () =>
      feedback.visit(
        "patch",
        `/invitaciones/${id}`,
        { response },
        {
          preserveScroll: true,
          onError: () => {
            if (menu.current) menu.current.open = true;
          },
          onSuccess: () => {
            cancelAnimationFrame(focusFrame.current);
            focusFrame.current = requestAnimationFrame(restoreFocus);
          },
        },
      );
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
          <Link href="/mi/cuenta">Editar cuenta</Link>
          <Link href="/salir" method="post" as="button">
            Cerrar sesión
          </Link>
        </div>
        <section
          className={styles.invitations}
          aria-label="Invitaciones pendientes"
        >
          <InvitationList
            invitations={invitations}
            error={errors?.invitation}
            onRespond={respond}
          />
        </section>
      </div>
    </details>
  );
}
