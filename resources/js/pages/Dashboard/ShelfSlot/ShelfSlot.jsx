// Hueco de la escena con su cajón, globo, libros o acción de añadir.

import { Link } from "@inertiajs/react";
import GlobeSurface from "../GlobeSurface/GlobeSurface";
import ReadingSpines from "../ReadingSpines/ReadingSpines";
import WishBox from "../WishBox/WishBox";
import styles from "../Shelf/Shelf.module.css";

export default function ShelfSlot({
  slot,
  drawer,
  spaceId,
  movement,
  opening,
  globeHovered,
  onOpen,
  onGlobeHover,
  onAdd,
}) {
  return (
    <div
      className={styles.slot}
      data-slot={slot}
      data-drawer={drawer?.path}
      data-origin={movement?.origin === slot}
      data-target={movement?.target === slot && movement?.origin !== slot}
      tabIndex={-1}
      aria-label={`Hueco ${slot}${drawer ? `: ${drawer.label}` : ": vacío"}`}
    >
      {drawer?.path === "lecturas" ? (
        <ReadingSpines
          href={`/espacios/${spaceId}/lecturas`}
          variant="clasico"
        />
      ) : drawer?.path === "deseos" ? (
        <WishBox href={`/espacios/${spaceId}/deseos`} />
      ) : drawer ? (
        <Link
          href={`/espacios/${spaceId}/${drawer.path}`}
          className={
            drawer.path === "sitios" ? styles.globeDrawer : styles.drawer
          }
          data-opening={opening === `/espacios/${spaceId}/${drawer.path}`}
          onClick={onOpen}
          onMouseEnter={
            drawer.path === "sitios" ? () => onGlobeHover(true) : undefined
          }
          onMouseLeave={
            drawer.path === "sitios" ? () => onGlobeHover(false) : undefined
          }
        >
          <span
            className={
              drawer.path === "sitios" ? styles.globe : styles.drawerFront
            }
          >
            <picture>
              <source
                srcSet={drawer.srcSet}
                sizes={drawer.sizes}
                type="image/webp"
              />
              <img
                src={drawer.fallback}
                width={drawer.width}
                height={drawer.height}
                alt=""
                decoding="async"
              />
            </picture>
            {drawer.path === "sitios" && (
              <GlobeSurface
                spinning={globeHovered && !movement}
                palette="color"
              />
            )}
            <span className={styles.drawerLabel}>{drawer.label}</span>
          </span>
        </Link>
      ) : !movement ? (
        <button
          type="button"
          className={styles.addDrawer}
          aria-label={`Añadir cajón en el hueco ${slot}`}
          onClick={() => onAdd(slot)}
        />
      ) : null}
    </div>
  );
}
