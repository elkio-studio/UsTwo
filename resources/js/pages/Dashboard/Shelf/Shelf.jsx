// Escena de la estantería, apertura y colocación de cajones.

import DrawerPlacementDialog from "../DrawerPlacementDialog/DrawerPlacementDialog";
import useForm from "../../../hooks/useFeedbackForm";

import { useRef, useState } from "react";
import useDrawerOpening from "../../../hooks/useDrawerOpening";
import ShelfSlot from "../ShelfSlot/ShelfSlot";
import styles from "./Shelf.module.css";
import placesGlobe from "../../../../images/estanteria/sitios/globo-sitios.webp";
import woodenDrawer from "../../../../images/estanteria/cajon/cajon-madera.webp";
import placesGlobeFallback from "../../../../images/estanteria/sitios/globo-sitios.png";
import woodenDrawerFallback from "../../../../images/estanteria/cajon/cajon-madera.png";
import drawerSmall from "../../../../images/estanteria/cajon/cajon-madera-192.webp";
import drawerMedium from "../../../../images/estanteria/cajon/cajon-madera-384.webp";
import globeSmall from "../../../../images/estanteria/sitios/globo-sitios-160.webp";
import globeMedium from "../../../../images/estanteria/sitios/globo-sitios-320.webp";
import useShelfMovement from "../../../hooks/useShelfMovement";

const drawers = [
  {
    label: "Películas",
    path: "peliculas",
    position: "movie_slot",
    image: woodenDrawer,
    srcSet: `${drawerSmall} 192w, ${drawerMedium} 384w, ${woodenDrawer} 587w`,
    sizes: "(max-width: 42rem) 29vw, 18vw",
    fallback: woodenDrawerFallback,
    width: 587,
    height: 378,
  },
  {
    label: "Series",
    path: "series",
    position: "series_slot",
    image: woodenDrawer,
    srcSet: `${drawerSmall} 192w, ${drawerMedium} 384w, ${woodenDrawer} 587w`,
    sizes: "(max-width: 42rem) 29vw, 18vw",
    fallback: woodenDrawerFallback,
    width: 587,
    height: 378,
  },
  {
    label: "Sitios",
    path: "sitios",
    position: "places_slot",
    image: placesGlobe,
    srcSet: `${globeSmall} 160w, ${globeMedium} 320w, ${placesGlobe} 390w`,
    sizes: "(max-width: 42rem) 11vw, 8vw",
    fallback: placesGlobeFallback,
    width: 390,
    height: 592,
  },
  {
    label: "Lecturas",
    path: "lecturas",
    position: "reading_slot",
  },
  {
    label: "Deseos",
    path: "deseos",
    position: "wish_slot",
  },
];

export default function Shelf({ activeSpace }) {
  const { opening, openDrawer } = useDrawerOpening();
  const [globeHovered, setGlobeHovered] = useState(false);
  const drawerDialog = useRef(null);
  const placement = useForm({ slot: null }, []);
  const moving = useShelfMovement(
    activeSpace,
    drawers,
    opening || placement.processing,
  );
  const available = drawers.filter(
    ({ position }) => activeSpace[position] === null,
  );

  function addDrawer(slot) {
    placement.setData("slot", slot);
    placement.clearErrors();
    drawerDialog.current.showModal();
  }

  return (
    <>
      <p className={styles.subtitle}>Lo que guardamos juntos</p>
      <div className={styles.movementNotice}>
        <p className={styles.accessibleText} role="status" aria-live="polite">
          {moving.message}
        </p>
        {moving.error && <p role="alert">{moving.error}</p>}
      </div>
      <nav
        ref={moving.root}
        aria-label="Colecciones de UsTwo"
        className={styles.shelf}
        data-shelf-moving={!!moving.movement}
        aria-busy={moving.movement?.mode === "saving"}
      >
        <div className={styles.scene}>
          <div className={styles.sceneHeading}>
            <h1 tabIndex={-1} title={activeSpace.name}>
              {activeSpace.name}
            </h1>
          </div>
          <span className={styles.candle} aria-hidden="true" />
          <span className={styles.candle} aria-hidden="true" />
          <div className={styles.slots}>
            {Array.from({ length: 8 }, (_, index) => {
              const slot = index + 1;
              const drawer = drawers.find(
                ({ position }) => activeSpace[position] === slot,
              );
              return (
                <ShelfSlot
                  key={slot}
                  slot={slot}
                  drawer={drawer}
                  spaceId={activeSpace.id}
                  movement={moving.movement}
                  opening={opening}
                  globeHovered={globeHovered}
                  onOpen={openDrawer}
                  onGlobeHover={setGlobeHovered}
                  onAdd={addDrawer}
                />
              );
            })}
          </div>
          <p className={styles.sceneTagline}>Lo que guardamos juntos</p>
        </div>
      </nav>
      <DrawerPlacementDialog
        dialogRef={drawerDialog}
        available={available}
        placement={placement}
        onChoose={(path) =>
          placement.put(`/espacios/${activeSpace.id}/cajones/${path}`, {
            preserveScroll: true,
            onSuccess: () => drawerDialog.current?.close(),
          })
        }
        onCancel={() => drawerDialog.current.close()}
      />
    </>
  );
}
