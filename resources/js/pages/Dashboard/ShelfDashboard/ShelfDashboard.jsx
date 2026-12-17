// Espacio compartido con la estantería y el acceso a las colecciones.

import { useEffect, useId, useRef, useState } from "react";
import Shelf from "../Shelf/Shelf";
import ShelfPicker from "../ShelfList/ShelfPicker/ShelfPicker";
import ShelfManagementMenu from "../SpaceMenu/ShelfManagementMenu/ShelfManagementMenu";
import ShelfNavigation from "../ShelfNavigation/ShelfNavigation";
import ShelfSwitcher from "../ShelfSwitcher/ShelfSwitcher";
import useShelfNavigation from "../../../hooks/useShelfNavigation";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import "../../../../css/global.css";
import styles from "./ShelfDashboard.module.css";

export default function ShelfDashboard({
  spaces,
  activeSpace,
  isOwner,
  outgoing,
  members,
  editing,
}) {
  const navigation = useShelfNavigation(activeSpace);
  const [panelOpen, setPanelOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const panelId = useId();
  const panel = useRef(null);
  const toggle = useRef(null);
  const mobileSummary = useRef(null);
  const panelVisible = desktop && panelOpen;
  useEffect(() => {
    const media = window.matchMedia("(min-width: 64rem) and (orientation: landscape)");
    function update() {
      const focused = document.activeElement;
      if (!media.matches && (panel.current?.contains(focused) || focused === toggle.current)) {
        mobileSummary.current?.focus();
      } else if (media.matches && mobileSummary.current?.parentElement?.contains(focused)) {
        toggle.current?.focus();
      }
      setDesktop(media.matches);
    }
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  function togglePanel() {
    if (panelOpen) toggle.current?.focus();
    setPanelOpen((open) => !open);
  }
  function closePanelFromStage(event) {
    if (!panelVisible || !event.currentTarget.contains(event.target)) return;
    if (panel.current?.contains(document.activeElement)) {
      toggle.current?.focus({ preventScroll: true });
    }
    setPanelOpen(false);
  }
  return (
    <div className={styles.workspace} data-panel-open={panelVisible}>
      <ShelfNavigation {...{ spaces, activeSpace, navigation }} visible={panelVisible} panelId={panelId} panelRef={panel} />
      <button ref={toggle} type="button" className={styles.panelToggle}
        aria-controls={panelId} aria-expanded={panelVisible}
        aria-label={panelVisible ? "Ocultar estanterías" : "Mostrar estanterías"}
        onClick={togglePanel}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
      </button>
      <div className={styles.stage} onClickCapture={closePanelFromStage}>
        <JournalLayout
          className={`${styles.dashboard} ${!activeSpace ? styles.index : ""}`}
          theme={activeSpace ? "shelf" : "shelf-index"}
          title={activeSpace?.name ?? "Tus estanterías"}
          headerActions={
            <ShelfSwitcher {...{ spaces, activeSpace, navigation }} summaryRef={mobileSummary} />
          }
        >
          {activeSpace && <p className={styles.tagline}>Lo que guardamos juntos</p>}
          <p className={styles.status} role="status" aria-live="polite" aria-atomic="true">
            {navigation.state ? `${navigation.state.phase === "pending" ? "Se abrirá" : "Abriendo"} ${navigation.state.space.name}` : ""}
          </p>
          {activeSpace ? (
            <div className={styles.sceneArea}>
              <Shelf key={activeSpace.id} activeSpace={activeSpace} management={
                <ShelfManagementMenu key={activeSpace.id} {...{ activeSpace, isOwner, outgoing, members, editing }} />
              } />
            </div>
          ) : (
            <div className={styles.empty}><ShelfPicker spaces={spaces} /></div>
          )}
        </JournalLayout>
      </div>
    </div>
  );
}
