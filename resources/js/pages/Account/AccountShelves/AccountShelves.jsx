// Estanterías de la cuenta, roles y acciones de pertenencia.

import { Link } from "@inertiajs/react";
import useShelfActionConfirmation from "../../../hooks/useShelfActionConfirmation";
import ShelfActionDialog from "../../../components/ShelfActionDialog/ShelfActionDialog";
import styles from "./AccountShelves.module.css";

export default function AccountShelves({ spaces, className }) {
  const confirmation = useShelfActionConfirmation("account-shelves");

  return (
    <section className={className}>
      <ShelfActionDialog {...confirmation.dialog} />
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
                <Link href={`/${slug}`}>Entrar</Link>
                {isOwner ? (
                  <Link href={`/${slug}?editar=1`}>Editar estantería</Link>
                ) : (
                  <button
                    type="button"
                    onClick={(event) =>
                      confirmation.open(event, {
                        action: "left",
                        spaceId: id,
                        spaceName: name,
                        fromAccount: true,
                      })
                    }
                  >
                    Salir de la estantería
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link href="/">Ver todas tus estanterías</Link>
    </section>
  );
}
