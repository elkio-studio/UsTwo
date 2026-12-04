// Colección de deseos de la estantería y selección de lista.

import ActionLink from "../../../components/ActionLink/ActionLink";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import { Link } from "@inertiajs/react";
import ChoiceLinks from "../../../components/ChoiceLinks/ChoiceLinks";
import { useRef } from "react";
import WishList from "../WishList/WishList";
import WishListActions from "../WishListActions/WishListActions";
import "../../../../css/global.css";
import styles from "./WishesView.module.css";

export default function WishesView({
  spaceId,
  spaceSlug,
  lists,
  selectedListId,
}) {
  const selected = lists.find((list) => list.id === selectedListId);
  const navigation = useRef(null);
  const mobileChoice = useRef(null);
  const addLink = useRef(null);
  function focusAfterDelete() {
    requestAnimationFrame(() => {
      const target =
        [
          ...(navigation.current?.querySelectorAll('[aria-current="page"]') ??
            []),
        ].find((link) => link.getClientRects().length) ??
        (mobileChoice.current?.getClientRects().length
          ? mobileChoice.current
          : addLink.current);
      target?.focus();
    });
  }
  return (
    <JournalLayout
      theme="cinema"
      title="Deseos"
      back={{ href: "/" + spaceSlug, label: "Volver a la estantería" }}
    >
      <ActionLink
        tone="primary"
        className={styles.add}
        ref={addLink}
        href={`/espacios/${spaceId}/deseos/nuevo`}
      >
        Añadir enlace
      </ActionLink>
      {lists.length > 0 && (
        <nav
          ref={navigation}
          aria-label="Listas de deseos"
          className={styles.lists}
        >
          <div className={styles.listChoices}>
            {lists.map((list) => (
              <Link
                key={list.id}
                href={`/espacios/${spaceId}/deseos?list=${list.id}`}
                aria-current={selectedListId === list.id ? "page" : undefined}
              >
                {list.name}
              </Link>
            ))}
          </div>
          <details
            name="ustwo-panels"
            className={styles.mobileChoice}
            onToggle={(event) => {
              if (event.currentTarget.open)
                event.currentTarget
                  .querySelector('[aria-current="page"]')
                  ?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              event.currentTarget.open = false;
              mobileChoice.current?.focus();
            }}
            onClick={(event) => {
              if (!event.target.closest("a[href]")) return;
              event.currentTarget.open = false;
              mobileChoice.current?.focus();
            }}
          >
            <summary ref={mobileChoice}>
              <span>{selected?.name ?? "Tus listas"}</span>
              <span aria-hidden="true">▾</span>
            </summary>
            <ChoiceLinks
              options={lists.map((list) => ({
                value: list.id,
                label: list.name,
                href: `/espacios/${spaceId}/deseos?list=${list.id}`,
              }))}
              activeValue={selectedListId}
            />
          </details>
          {selected && (
            <WishListActions
              key={selected.id}
              list={selected}
              spaceId={spaceId}
              selectedListId={selectedListId}
              onDeleted={focusAfterDelete}
            />
          )}
        </nav>
      )}
      {selected ? (
        <WishList list={selected} spaceId={spaceId} />
      ) : (
        <section className={styles.empty} aria-label="Tu colección de deseos">
          <h2>Todavía no hay deseos en esta estantería</h2>
          <p>
            Aquí podrás reunir los enlaces de las cosas que te gustaría comprar.
          </p>
          <p>Crea tu primera lista al añadir un enlace.</p>
        </section>
      )}
    </JournalLayout>
  );
}
