// Miembros de la estantería e invitaciones enviadas.

import { useActionFeedback } from "../../../../components/ActionFeedback/ActionFeedback";

export default function ShelfMembers({ spaceUrl, space, members, outgoing, onActionSuccess, disabled = false }) {
  const feedback = useActionFeedback();

  return (
    <>
      <h3>Miembros</h3>
      {members.length > 0 ? (
        <ul aria-label="Miembros de la estantería">
          {members.map(({ id, username }) => (
            <li key={id}>
              <span>@{username}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={(event) =>
                  feedback.confirm(
                    {
                      action: "member_removed",
                      type: "member",
                      label: `@${username}`,
                      spaceName: space.name,
                    },
                    () =>
                      feedback.visit(
                        "delete",
                        `${spaceUrl}/miembros/${id}`,
                        {},
                        { preserveScroll: true, onSuccess: onActionSuccess },
                      ),
                  )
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
                  disabled={disabled}
                  onClick={() =>
                    feedback.confirm(
                      {
                        action: "withdrawn",
                        type: "invitation",
                        label: `@${username}`,
                        spaceName: space.name,
                      },
                      () =>
                        feedback.visit(
                          "delete",
                          `${spaceUrl}/invitaciones/${id}`,
                          {},
                          { preserveScroll: true, onSuccess: onActionSuccess },
                        ),
                    )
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
