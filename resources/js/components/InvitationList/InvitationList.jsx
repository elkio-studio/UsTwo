// Lista de invitaciones y acciones de respuesta.

import styles from "./InvitationList.module.css";
import ActionButton from "../ActionButton/ActionButton";
import FormActions from "../FormActions/FormActions";

export default function InvitationList({ invitations, error, onRespond }) {
  return (
    <div className={styles.list}>
      <strong>Invitaciones pendientes</strong>
      {error && <p role="alert">{error}</p>}
      {invitations.length === 0 ? (
        <p>No tienes invitaciones pendientes.</p>
      ) : (
        <ul>
          {invitations.map(({ id, space, inviter }) => (
            <li key={id}>
              <p>
                <strong>{space}</strong>
                <br />
                Te ha invitado @{inviter}
              </p>
              <FormActions>
                <ActionButton
                  tone="success"
                  onClick={() => onRespond(id, "accepted")}
                >
                  Aceptar
                </ActionButton>
                <ActionButton
                  tone="danger"
                  onClick={() => onRespond(id, "rejected")}
                >
                  Rechazar
                </ActionButton>
              </FormActions>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
