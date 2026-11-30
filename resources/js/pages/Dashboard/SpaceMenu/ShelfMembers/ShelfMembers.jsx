// Miembros de la estantería e invitaciones enviadas.

import { router } from "@inertiajs/react";
import useShelfActionConfirmation from "../../../../hooks/useShelfActionConfirmation";
import ShelfActionDialog from "../../../../components/ShelfActionDialog/ShelfActionDialog";

export default function ShelfMembers({ spaceUrl, space, members, outgoing }) {
  const confirmation = useShelfActionConfirmation(spaceUrl);

  return (
    <>
      <ShelfActionDialog {...confirmation.dialog} />
      <h3>Miembros</h3>
      {members.length > 0 ? (
        <ul aria-label="Miembros de la estantería">
          {members.map(({ id, username }) => (
            <li key={id}>
              <span>@{username}</span>
              <button
                type="button"
                onClick={(event) =>
                  confirmation.open(event, {
                    action: "member_removed",
                    spaceId: space.id,
                    spaceName: space.name,
                    memberId: id,
                    username,
                  })
                }
              >
                Retirar acceso
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Todavía no hay otros miembros.</p>
      )}
      {outgoing.length > 0 && (
        <>
          <h3>Invitaciones pendientes</h3>
          <ul aria-label="Invitaciones enviadas">
            {outgoing.map(({ id, username }) => (
              <li key={id}>
                <span>@{username}</span>
                <button
                  type="button"
                  onClick={() =>
                    router.delete(`${spaceUrl}/invitaciones/${id}`)
                  }
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
