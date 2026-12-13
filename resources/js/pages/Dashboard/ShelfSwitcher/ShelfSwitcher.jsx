import { useEffect, useRef } from "react";
import AddShelf from "../ShelfList/AddShelf/AddShelf";
import styles from "./ShelfSwitcher.module.css";

export default function ShelfSwitcher({ spaces, activeSpace, navigation, summaryRef }) {
  const menu = useRef(null);
  useEffect(() => {
    if (!menu.current?.open) return;
    const focused = menu.current.contains(document.activeElement);
    menu.current.open = false;
    if (focused) menu.current.querySelector("summary")?.focus();
  }, [activeSpace?.id]);
  return (
    <details ref={menu} name="ustwo-panels" className={styles.switcher} onKeyDown={(event) => {
      if (event.key === "Escape") { event.preventDefault(); menu.current.open = false; menu.current.querySelector("summary").focus(); }
    }}>
      <summary ref={summaryRef}>Estantería</summary>
      <div className={styles.panel}>
        <AddShelf />
        <nav aria-label="Cambiar de estantería"><ul>
          {spaces.map((space) => <li key={space.id}>
            <a href={`/${space.slug}`} aria-current={space.id === activeSpace?.id ? "page" : undefined} onClick={(event) => navigation.activate(event, space)}>
              {space.name}{navigation.state?.space.id === space.id ? (navigation.state.phase === "pending" ? " · Se abrirá…" : " · Abriendo…") : ""}
            </a>
          </li>)}
        </ul></nav>
      </div>
    </details>
  );
}
