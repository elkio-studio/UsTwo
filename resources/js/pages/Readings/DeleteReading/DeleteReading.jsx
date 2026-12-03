// Borrado de lectura con el popup de confirmación común.

import ActionButton from "../../../components/ActionButton/ActionButton";
import useForm from "../../../hooks/useFeedbackForm";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";

export default function DeleteReading({ url, label = "lectura", className }) {
  const feedback = useActionFeedback();
  const deletion = useForm({ confirmed: true }, []);
  return (
    <section className={className} aria-label="Borrar lectura">
      <ActionButton
        type="button"
        onClick={() =>
          feedback.confirm({ action: "deleted", type: "reading", label }, () =>
            deletion.delete(url, { preserveScroll: true }),
          )
        }
      >
        Borrar lectura
      </ActionButton>
    </section>
  );
}
