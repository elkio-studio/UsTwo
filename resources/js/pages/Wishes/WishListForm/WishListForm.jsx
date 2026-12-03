// Creación explícita de una lista sin navegar ni perder el deseo en preparación.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";

import { useEffect, useId, useRef, useState } from "react";
import Field from "../../../components/Field/Field";
import wishRequest from "../../../utils/wishRequest";
import { router } from "@inertiajs/react";
import { createRequestGate } from "../../../utils/feedback";
import FormDialog from "../../../components/FormDialog/FormDialog";
import FormActions from "../../../components/FormActions/FormActions";

export default function WishListForm({ url, onCreated, onCancel }) {
  const feedback = useActionFeedback();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dialog = useRef(null);
  const titleId = useId();
  const request = useRef(null);
  const pending = useRef(false);
  const requestGate = useRef(createRequestGate());

  useEffect(() => {
    const popup = dialog.current;
    requestGate.current.mount();
    popup.showModal();
    const remove = router.on("navigate", (event) => {
      requestGate.current.navigate(event.detail.visitId);
      request.current?.abort();
      pending.current = false;
      setLoading(false);
    });
    return () => {
      requestGate.current.dispose();
      request.current?.abort();
      remove();
      popup.close();
    };
  }, []);

  function cancel() {
    if (pending.current) return;
    dialog.current.close();
    onCancel();
  }

  async function create(event) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError("");
    const controller = new AbortController();
    request.current = controller;
    const token = requestGate.current.begin(feedback.epoch.current);
    const current = () =>
      !controller.signal.aborted &&
      requestGate.current.current(token, feedback.epoch.current);
    try {
      const list = await wishRequest(url, { name }, controller.signal);
      if (!current()) return;
      dialog.current.close();
      feedback.receive(list.actionResult);
      onCreated(list);
    } catch (failure) {
      if (!current()) return;
      if (failure.fields?.name?.[0]) setError(failure.fields.name[0]);
      else feedback.report(failure.fields?.save?.[0] || failure.message);
    } finally {
      if (current()) {
        pending.current = false;
        setLoading(false);
      }
    }
  }

  return (
    <FormDialog
      id="wish-list-creation"
      ref={dialog}
      title="Crear lista"
      titleId={titleId}
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
    >
      <form onSubmit={create} aria-busy={loading}>
        <Field
          label="Nombre de la lista"
          autoFocus
          required
          maxLength={50}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={error}
        />
        <FormActions>
          <ActionButton type="submit" tone="primary" disabled={loading}>
            {loading ? "Creando…" : "Crear lista"}
          </ActionButton>
          <ActionButton type="button" disabled={loading} onClick={cancel}>
            Cancelar
          </ActionButton>
        </FormActions>
      </form>
    </FormDialog>
  );
}
