// Formulario de invitación; resultados comunes y errores solo bajo el campo.

import ActionButton from "../../../../components/ActionButton/ActionButton";
import Field from "../../../../components/Field/Field";

export default function InviteToShelf({ spaceUrl, invite }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        invite.post(`${spaceUrl}/invitaciones`, {
          preserveScroll: true,
          onSuccess: () => invite.reset(),
        });
      }}
    >
      <Field
        label="Invitar por @usuario"
        required
        readOnly={invite.processing}
        maxLength={32}
        value={invite.data.username}
        onChange={(event) => invite.setData("username", event.target.value)}
        error={invite.errors.username}
      />
      <ActionButton type="submit" tone="primary" disabled={invite.processing}>
        {invite.processing ? "Enviando…" : "Invitar"}
      </ActionButton>
    </form>
  );
}
