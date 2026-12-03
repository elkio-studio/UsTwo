// Menú de selección y gestión de la estantería.

import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../../hooks/useFeedbackForm";

import ActionButton from "../../../../components/ActionButton/ActionButton";
import ShelfChoices from "../../ShelfChoices/ShelfChoices";
import InviteToShelf from "../InviteToShelf/InviteToShelf";
import RenameShelf from "../RenameShelf/RenameShelf";
import ShelfMembers from "../ShelfMembers/ShelfMembers";
import styles from "./ShelfManagementMenu.module.css";

export default function ShelfManagementMenu({
  spaces,
  activeSpace,
  isOwner,
  outgoing,
  members,
  editing,
}) {
  const feedback = useActionFeedback();
  const invite = useForm({ username: "" }, ["username"]);
  const rename = useForm({ name: activeSpace.name }, ["name"]);
  const spaceUrl = activeSpace ? `/espacios/${activeSpace.id}` : null;
  const action = (event, kind) =>
    feedback.confirm(
      { action: kind, type: "space", label: activeSpace.name },
      () =>
        feedback.visit(
          "delete",
          spaceUrl + (kind === "left" ? "/pertenencia" : ""),
          kind === "deleted" ? { confirmed: true } : {},
        ),
    );

  return (
    <>
      <details
        name="ustwo-panels"
        className={styles.menu}
        open={editing || undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            event.currentTarget.open = false;
            event.currentTarget.querySelector(":scope > summary")?.focus();
          }
        }}
      >
        <summary>Estantería</summary>
        <div className={styles.panel}>
          {activeSpace && (
            <section className={styles.selector}>
              <p className={styles.selectorLabel}>Tus estanterías</p>
              <nav aria-label="Cambiar de estantería">
                <ShelfChoices spaces={spaces} activeSlug={activeSpace.slug} />
              </nav>
            </section>
          )}
          {activeSpace && !isOwner && (
            <div className={styles.leave}>
              <button type="button" onClick={(event) => action(event, "left")}>
                Salir de la estantería
              </button>
            </div>
          )}
          {isOwner && (
            <details open={editing || rename.hasErrors || undefined}>
              <summary>Editar estantería</summary>
              <div className={styles.management}>
                <RenameShelf {...{ spaceUrl, rename }} />
                <InviteToShelf {...{ spaceUrl, invite }} />
              </div>
              <ShelfMembers
                {...{ spaceUrl, members, outgoing }}
                space={activeSpace}
              />
              <ActionButton
                type="button"
                tone="danger"
                className={styles.danger}
                onClick={(event) => action(event, "deleted")}
              >
                Borrar estantería
              </ActionButton>
            </details>
          )}
        </div>
      </details>
    </>
  );
}
