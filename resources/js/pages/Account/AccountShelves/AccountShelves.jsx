// Estanterías de Configuración y acciones según el rol.

import ActionButton from "../../../components/ActionButton/ActionButton";
import ActionLink from "../../../components/ActionLink/ActionLink";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";

import styles from "./AccountShelves.module.css";

export default function AccountShelves({ spaces }) {
  const feedback = useActionFeedback();

  return (
    <section>
      <h2>Tus estanterías</h2>
      {spaces.length === 0 ? (
        <p>Todavía no perteneces a ninguna estantería.</p>
      ) : (
        <ul className={styles.shelves}>
          {spaces.map(({ id, name, slug, isOwner }) => (
            <li key={id}>
              <strong>{name}</strong>
              <small>{isOwner ? "Propietario" : "Miembro"}</small>
              <div className={styles.shelfActions}>
                <ActionLink href={`/${slug}`}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M5 12h14m-5-5 5 5-5 5" />
                  </svg>
                  Entrar
                </ActionLink>
                {isOwner ? (
                  <ActionLink href={`/${slug}?editar=1`}>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="m4 20 4-.8L20 7l-4-4L4 15l-.8 4.2L4 20Zm9-14 4 4" />
                    </svg>
                    Editar estantería
                  </ActionLink>
                ) : (
                  <ActionButton
                    type="button"
                    onClick={() =>
                      feedback.confirm(
                        { action: "left", type: "space", label: name },
                        () =>
                          feedback.visit(
                            "delete",
                            `/espacios/${id}/pertenencia`,
                            { from_settings: true },
                            { preserveScroll: true },
                          ),
                      )
                    }
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M9 4H4v16h5M9 12h12m-5-5 5 5-5 5" />
                    </svg>
                    Salir de la estantería
                  </ActionButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
