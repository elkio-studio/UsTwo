// Ficha del sitio seleccionado y sus acciones.

import ActionButton from "../../../components/ActionButton/ActionButton";
import FormActions from "../../../components/FormActions/FormActions";
import styles from "./PlaceDetails.module.css";

export default function PlaceDetails({
  place,
  headingRef,
  onEdit,
  onDelete,
  onAdd,
}) {
  return (
    <section className={styles.details}>
      <h2 tabIndex={-1} ref={headingRef}>
        {place.name}
      </h2>
      <p className={styles.coordinates}>
        <span>Latitud {place.latitude}</span>
        <span aria-hidden="true">|</span>
        <span>Longitud {place.longitude}</span>
      </p>
      {place.note && <p className={styles.note}>{place.note}</p>}
      <FormActions>
        <ActionButton onClick={onEdit}>Editar sitio</ActionButton>
        <ActionButton tone="danger" onClick={onDelete}>
          Eliminar sitio
        </ActionButton>
        <ActionButton onClick={onAdd}>Añadir sitio</ActionButton>
      </FormActions>
    </section>
  );
}
