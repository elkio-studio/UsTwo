// Alta manual o desde catálogo de una lectura.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../hooks/useFeedbackForm";
import { useRef, useState } from "react";
import ActionLink from "../../../components/ActionLink/ActionLink";
import ReadingManualFields from "../ReadingManualFields/ReadingManualFields";
import FormActions from "../../../components/FormActions/FormActions";
import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import ReadingSearch from "../ReadingSearch/ReadingSearch";
import "../../../../css/global.css";
import styles from "./ReadingCreate.module.css";

export default function ReadingCreate({ category, spaceId }) {
  const feedback = useActionFeedback();
  const url = `/espacios/${spaceId}/lecturas`;
  const backUrl = `${url}?category=${category}`;
  const title = {
    books: "Añadir libro",
    manga: "Añadir manga",
    comics: "Añadir cómic",
  }[category];
  const [manual, setManual] = useState(false);
  const sending = useRef(false);
  const form = useForm(
    {
      category,
      selection: "",
      title: "",
      author: "",
      description: "",
      publication_date: "",
      confirm_title: false,
    },
    manual ? ["title", "author", "description", "publication_date"] : [],
  );

  function changeMode(value) {
    if (sending.current) return;
    setManual(value);
    form.setData((data) => ({ ...data, selection: "", confirm_title: false }));
    form.clearErrors();
  }

  function changeField(event) {
    const { name, value } = event.target;
    form.setData((data) => ({ ...data, [name]: value, confirm_title: false }));
    form.clearErrors(name, "confirm_title");
  }

  async function send(data, label) {
    if (sending.current) return false;
    sending.current = true;
    let duplicate = false;
    form.clearErrors();
    form.transform(() => data);
    try {
      const success = await form.post(url, {
        preserveScroll: true,
        replace: true,
        onSuccess: () => {
          if (data.selection)
            requestAnimationFrame(() =>
              document.querySelector("main h1")?.focus(),
            );
        },
        onError: (errors) => {
          duplicate = Boolean(errors.confirm_title);
        },
      });
      if (duplicate) {
        document.querySelector("main h1")?.focus({ preventScroll: true });
        feedback.confirm({ action: "duplicate", type: "reading", label }, () =>
          send({ ...data, confirm_title: true }, label),
        );
      }
      return success;
    } finally {
      form.transform((values) => values);
      sending.current = false;
    }
  }

  function save(event) {
    event.preventDefault();
    return send({ ...form.data, confirm_title: false }, form.data.title);
  }

  return (
    <JournalLayout
      theme="cinema"
      title={title}
      back={{ href: backUrl, label: "Volver a Lecturas" }}
    >
      {!manual && (
        <ReadingSearch
          category={category}
          url={url}
          saving={form.processing}
          onManual={() => changeMode(true)}
          onSelect={({ reading, selection }) =>
            send(
              { ...form.data, selection, confirm_title: false },
              reading.title,
            )
          }
        />
      )}
      {manual && (
        <ActionButton
          type="button"
          disabled={form.processing}
          onClick={() => changeMode(false)}
        >
          Volver al catálogo
        </ActionButton>
      )}
      {manual && (
        <form className={styles.form} onSubmit={save}>
          <ReadingManualFields
            data={form.data}
            errors={form.errors}
            onChange={changeField}
          />
          <FormActions>
            <ActionButton
              type="submit"
              tone="primary"
              disabled={form.processing}
            >
              {form.processing ? "Guardando…" : "Guardar lectura"}
            </ActionButton>
            <ActionLink href={backUrl}>Cancelar</ActionLink>
          </FormActions>
        </form>
      )}
    </JournalLayout>
  );
}
