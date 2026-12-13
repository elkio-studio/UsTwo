// Escena de la estantería, apertura y colocación de cajones.

import DrawerPlacementDialog from "../DrawerPlacementDialog/DrawerPlacementDialog";
import useForm from "../../../hooks/useFeedbackForm";

import { useRef, useState } from "react";
import useDrawerOpening from "../../../hooks/useDrawerOpening";
import ShelfSlot from "../ShelfSlot/ShelfSlot";
import styles from "./Shelf.module.css";
import { drawers } from "../shelfDrawers";
import useShelfMovement from "../../../hooks/useShelfMovement";
import geometry from "../shelfGeometry.module.css";

export default function Shelf({ activeSpace, management }) {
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
        <div className={`${styles.scene} ${geometry.horizontal}`}>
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
          {management}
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
