// Formulario de invitación a la estantería.

import Field from "../../../../components/Field/Field";
import { useEffect, useRef } from "react";
import useInvitationNotices from "../../../../hooks/useInvitationNotices";
import InvitationNotice from "../InvitationNotice/InvitationNotice";

export default function InviteToShelf({ spaceUrl, invite }) {
  const form = useRef(null);
  const pending = useRef(false);
  const operation = useRef(0);
  const { notices, stack, context } = useInvitationNotices(spaceUrl);
  useEffect(() => {
    pending.current = false;
  }, [spaceUrl]);

  function close(event, id) {
    if (document.activeElement === event.currentTarget) {
      const input = form.current?.querySelector("input");
      if (input?.getClientRects().length && !input.disabled) input.focus();
      if (document.activeElement !== input) {
        let panel = form.current?.closest("details");
        while (panel) {
          const summary = panel.querySelector(":scope > summary");
          summary?.focus();
          if (document.activeElement === summary) break;
          panel = panel.parentElement?.closest("details");
        }
      }
    }
    stack.close(id);
  }

  return (
    <>
      <form
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending.current || invite.processing) return;
          pending.current = true;
          const token = context.current;
          const requestId = ++operation.current;
          let received = false;
          const current = () =>
            token === context.current && requestId === operation.current;
          const fail = (message) => {
            if (current()) stack.push("error", message);
          };
          invite.post(`${spaceUrl}/invitaciones`, {
            preserveScroll: true,
            onFlash: ({ invitationResult: result }) => {
              if (
                !current() ||
                !result ||
                `${spaceUrl}` !== `/espacios/${result.spaceId}` ||
                !["created", "already_pending"].includes(result.outcome)
              )
                return;
              received = true;
              stack.push(
                "success",
                result.outcome === "created"
                  ? `Invitación enviada a @${result.username}`
                  : `Ya hay una invitación pendiente para @${result.username}`,
              );
              invite.reset();
            },
            onError: (errors) => {
              received = true;
              fail(
                errors.username ||
                  "No se ha podido enviar la invitación. Revisa los datos.",
              );
            },
            onSuccess: (page) => {
              if (!received && current() && !page.url.startsWith("/acceso"))
                fail(
                  "No se ha podido confirmar el envío. Comprueba las invitaciones pendientes antes de volver a intentarlo.",
                );
            },
            onHttpException: ({ status }) => {
              received = true;
              fail(
                status === 419 || status === 401
                  ? "Tu sesión ha caducado. Vuelve a iniciar sesión para invitar."
                  : status === 403 || status === 404
                    ? "No tienes acceso para invitar en esta estantería."
                    : "No se ha podido confirmar el envío. Comprueba las invitaciones pendientes antes de volver a intentarlo.",
              );
              return false;
            },
            onNetworkError: () => {
              received = true;
              fail(
                "No se ha podido confirmar el envío. Comprueba las invitaciones pendientes antes de volver a intentarlo.",
              );
              return false;
            },
            onFinish: () => {
              if (current()) pending.current = false;
            },
            onCancel: () => {
              if (current()) {
                pending.current = false;
                operation.current++;
              }
            },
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
          announceError={false}
        />
        <button disabled={invite.processing}>
          {invite.processing ? "Enviando…" : "Invitar"}
        </button>
      </form>
      <InvitationNotice {...{ notices, stack }} onClose={close} />
    </>
  );
}
