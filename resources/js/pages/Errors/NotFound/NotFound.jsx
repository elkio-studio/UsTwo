// Página de recuperación para direcciones que no existen en UsTwo.

import { useEffect, useRef } from "react";
import { Link } from "@inertiajs/react";
import PageHead from "../../../components/PageHead/PageHead";
import ActionLink from "../../../components/ActionLink/ActionLink";
import "../../../../css/global.css";
import styles from "./NotFound.module.css";

export default function NotFound() {
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className={styles.page}>
      <PageHead />
      <div className={styles.content}>
        <p className={styles.brand}>
          <img src="/favicon.svg" width="64" height="64" alt="" />
          <span>UsTwo</span>
        </p>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 className={styles.title} ref={heading} tabIndex={-1}>
          No encontramos esta página
        </h1>
        <p className={styles.explanation}>
          Puede que el enlace haya cambiado o que la dirección no sea correcta.
        </p>
        <ActionLink href="/" tone="primary" className={styles.home}>
          Volver al inicio
        </ActionLink>
        <nav className={styles.links} aria-label="Páginas principales">
          <Link href="/mi/cuenta">Mi cuenta</Link>
          <Link href="/creditos">Créditos</Link>
        </nav>
      </div>
    </main>
  );
}
