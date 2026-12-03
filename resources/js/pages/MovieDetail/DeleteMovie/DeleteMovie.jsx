// Borrado de película/serie con el popup común y reglas del dominio.

import ActionButton from "../../../components/ActionButton/ActionButton";
import useForm from "../../../hooks/useFeedbackForm";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";

export default function DeleteMovie({ item, label, url, className }) {
  const feedback = useActionFeedback();
  const deletion = useForm({ confirmed: true }, []);
  return (
    <section className={className} aria-label={`Borrar ${item}`}>
      <ActionButton
        type="button"
        onClick={() =>
          feedback.confirm(
            {
              action: "deleted",
              type: item === "serie" ? "series" : "movie",
              label: label || item,
            },
            () => deletion.delete(url),
          )
        }
      >
        Borrar {item}
      </ActionButton>
    </section>
  );
}
