// Solo representación: no monta Shelf, enlaces, canvas ni efectos.
import { drawers } from "../shelfDrawers";
import scene from "../../../../images/estanteria/escena/escena-horizontal.avif";
import sceneFallback from "../../../../images/estanteria/escena/escena-horizontal.jpg";
import books from "../../../../images/estanteria/lectura/lomos-lecturas-640.webp";
import wishes from "../../../../images/estanteria/deseos/caja-deseos-256.webp";
import card from "../../../../images/estanteria/deseos/tarjeta-enlace-125.webp";
import styles from "./ShelfPreview.module.css";
import geometry from "../shelfGeometry.module.css";

export default function ShelfPreview({ space }) {
  return (
    <span className={`${styles.preview} ${geometry.horizontal}`} aria-hidden="true">
      <picture>
        <source srcSet={scene} type="image/avif" />
        <img className={styles.background} src={sceneFallback} width="1920" height="1080" alt="" loading="lazy" decoding="async" />
      </picture>
      <span className={styles.slots}>
        {Array.from({ length: 8 }, (_, index) => {
          const drawer = drawers.find((item) => space[item.position] === index + 1);
          if (!drawer) return <span key={index} />;
          const source = drawer.path === "lecturas" ? books : drawer.path === "deseos" ? wishes : drawer.srcSet.split(" ")[0];
          return (
            <span className={styles.slot} key={index} data-kind={drawer.path}>
              {drawer.path === "deseos" && <img className={styles.card} src={card} alt="" width="125" height="125" loading="lazy" />}
              {drawer.path === "sitios" ? (
                <span className={styles.globeFrame}>
                  <img src={source} alt="" width="390" height="592" loading="lazy" decoding="async" />
                  <span className={styles.globeSurface} />
                </span>
              ) : <img src={source} alt="" width={drawer.width || 256} height={drawer.height || 256} loading="lazy" decoding="async" />}
            </span>
          );
        })}
      </span>
    </span>
  );
}
