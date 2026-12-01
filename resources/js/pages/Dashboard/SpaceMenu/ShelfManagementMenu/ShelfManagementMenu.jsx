// Menú de selección y gestión de la estantería.

import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../../hooks/useFeedbackForm";

import { router } from "@inertiajs/react";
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
      >
        <summary>Estantería</summary>
        <div className={styles.panel}>
          {activeSpace && (
            <label>
              Estantería activa
              <select
                value={activeSpace.slug}
                onChange={(event) => router.visit(`/${event.target.value}`)}
              >
                {spaces.map(({ id, name, slug }) => (
                  <option key={id} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {activeSpace && !isOwner && (
            <button type="button" onClick={(event) => action(event, "left")}>
              Salir de la estantería
            </button>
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
              <button
                type="button"
                className={styles.danger}
                onClick={(event) => action(event, "deleted")}
              >
                Borrar estantería
              </button>
            </details>
          )}
        </div>
      </details>
    </>
  );
}
