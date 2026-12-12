// Estructura compartida de las páginas con cabecera y navegación.

import { Link } from "@inertiajs/react";
import PageHead from "../../components/PageHead/PageHead";
import { useEffect, useRef } from "react";
import AccountMenu from "../../components/AccountMenu/AccountMenu";
import ActionLink from "../../components/ActionLink/ActionLink";
import styles from "./JournalLayout.module.css";

export default function JournalLayout({
  title,
  children,
  back,
  headerActions,
  privatePage = true,
  className,
  theme,
}) {
  const journal = useRef(null);

  useEffect(() => {
    if (!privatePage) return;

    function closeOutside(event) {
      if (
        event.target.closest?.(
          "[data-ustwo-notice], [data-shelf-action-dialog]",
        )
      )
        return;
      const openPanel = journal.current?.querySelector(
        'details[name="ustwo-panels"][open]',
      );
      if (openPanel && !openPanel.contains(event.target)) {
        openPanel.open = false;
      }
    }

    document.addEventListener("click", closeOutside, true);
    return () => document.removeEventListener("click", closeOutside, true);
  }, [privatePage]);

  return (
    <>
      <main
        ref={journal}
        data-theme={theme}
        className={
          className ? `${styles.journal} ${className}` : styles.journal
        }
      >
        <PageHead />
        <header className={styles.header}>
          <Link
            href={privatePage ? "/" : "/acceso"}
            className={styles.wordmark}
          >
            UsTwo
          </Link>
          {privatePage && (
            <div className={styles.actions}>
              {headerActions}
              <AccountMenu />
            </div>
          )}
        </header>
        {back && (
          <ActionLink tone="primary" className={styles.back} href={back.href}>
            <span aria-hidden="true">←</span>
            {back.label}
          </ActionLink>
        )}
        <h1 tabIndex={-1}>{title}</h1>
        {children}
      </main>
    </>
  );
}
