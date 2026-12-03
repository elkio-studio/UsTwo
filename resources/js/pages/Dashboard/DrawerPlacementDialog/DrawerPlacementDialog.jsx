// Selector de cajón disponible para colocar en la estantería.

import styles from "../Shelf/Shelf.module.css";
import ActionButton from "../../../components/ActionButton/ActionButton";

export default function DrawerPlacementDialog({
  dialogRef,
  available,
  placement,
  onChoose,
  onCancel,
}) {
  return (
    <dialog
      ref={dialogRef}
      className={styles.drawerDialog}
      aria-labelledby="drawer-dialog-title"
    >
      <h2 id="drawer-dialog-title">Elige un cajón</h2>
      {available.length === 0 && (
        <p>Todos los cajones disponibles ya están colocados.</p>
      )}
      {placement.errors.slot && <p role="alert">{placement.errors.slot}</p>}
      <div className={styles.drawerActions}>
        {available.map(({ label, path }) => (
          <ActionButton
            key={path}
            type="button"
            disabled={placement.processing}
            onClick={() => onChoose(path)}
          >
            {`Añadir ${label}`}
          </ActionButton>
        ))}
        <ActionButton type="button" onClick={onCancel}>
          Cancelar
        </ActionButton>
      </div>
    </dialog>
  );
}
