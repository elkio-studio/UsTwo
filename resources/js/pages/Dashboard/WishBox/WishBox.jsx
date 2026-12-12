// Acceso a Deseos con una caja fija y una tarjeta que asoma al interactuar.

import { Link } from "@inertiajs/react";
import box from "../../../../images/estanteria/deseos/caja-deseos.webp";
import card from "../../../../images/estanteria/deseos/tarjeta-enlace.webp";
import boxFallback from "../../../../images/estanteria/deseos/caja-deseos.png";
import cardFallback from "../../../../images/estanteria/deseos/tarjeta-enlace.png";
import boxSmall from "../../../../images/estanteria/deseos/caja-deseos-256.webp";
import boxMedium from "../../../../images/estanteria/deseos/caja-deseos-512.webp";
import cardSmall from "../../../../images/estanteria/deseos/tarjeta-enlace-125.webp";
import cardMedium from "../../../../images/estanteria/deseos/tarjeta-enlace-250.webp";
import styles from "./WishBox.module.css";

export default function WishBox({ href }) {
  return (
    <Link href={href} className={styles.link}>
      <span className={styles.box}>
        <picture>
          <source
            srcSet={`${boxSmall} 256w, ${boxMedium} 512w, ${box} 900w`}
            sizes="(max-width: 42rem) 20vw, 18vw"
            type="image/webp"
          />
          <img
            className={styles.back}
            src={boxFallback}
            width="900"
            height="620"
            alt=""
            decoding="async"
          />
        </picture>
        <picture>
          <source
            srcSet={`${cardSmall} 125w, ${cardMedium} 250w, ${card} 500w`}
            sizes="(max-width: 42rem) 8vw, 7.2vw"
            type="image/webp"
          />
          <img
            className={styles.card}
            src={cardFallback}
            width="500"
            height="400"
            alt=""
            decoding="async"
          />
        </picture>
        <picture>
          <source
            srcSet={`${boxSmall} 256w, ${boxMedium} 512w, ${box} 900w`}
            sizes="(max-width: 42rem) 20vw, 18vw"
            type="image/webp"
          />
          <img
            className={styles.front}
            src={boxFallback}
            width="900"
            height="620"
            alt=""
            decoding="async"
          />
        </picture>
        <span className={styles.label}>Deseos</span>
      </span>
    </Link>
  );
}
