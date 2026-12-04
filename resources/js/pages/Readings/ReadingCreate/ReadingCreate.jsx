// Alta manual o desde catálogo de una lectura.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../hooks/useFeedbackForm";
import { useEffect, useRef, useState } from "react";
import ActionLink from "../../../components/ActionLink/ActionLink";
import ReadingManualFields from "../ReadingManualFields/ReadingManualFields";
import ReadingSelectionReview from "../ReadingSelectionReview/ReadingSelectionReview";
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
  const [selected, setSelected] = useState(null);
  const previewHeading = useRef(null);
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

  useEffect(() => {
    if (selected) previewHeading.current?.focus();
  }, [selected]);

  function changeMode(value) {
    setManual(value);
    setSelected(null);
    form.setData((data) => ({ ...data, selection: "", confirm_title: false }));
    form.clearErrors();
  }

  function changeField(event) {
    const { name, value } = event.target;
    form.setData((data) => ({ ...data, [name]: value, confirm_title: false }));
    form.clearErrors(name, "confirm_title");
  }

  function save(event) {
    event.preventDefault();
    const send = () =>
      form.post(url, {
        preserveScroll: true,
        replace: true,
        onFinish: () => form.transform((data) => data),
      });
    if (form.businessErrors.confirm_title)
      feedback.confirm(
        {
          action: "duplicate",
          type: "reading",
          label: form.data.title || selected?.title,
        },
        () => {
          form.transform((data) => ({ ...data, confirm_title: true }));
          return send();
        },
      );
    else send();
  }

  return (
    <JournalLayout
      theme="cinema"
      title={title}
      back={{ href: backUrl, label: "Volver a Lecturas" }}
    >
      {!manual && !selected && (
        <ReadingSearch
          category={category}
          url={url}
          onManual={() => changeMode(true)}
          onSelect={({ reading, selection }) => {
            setSelected(reading);
            form.setData((data) => ({
              ...data,
              selection,
              confirm_title: false,
            }));
            form.clearErrors();
            if (category === "books") {
              form.transform((data) => ({
                ...data,
                selection,
                confirm_title: false,
              }));
              form.post(url, {
                preserveScroll: true,
                replace: true,
                onFinish: () => form.transform((data) => data),
              });
            }
          }}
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
      {(manual || selected) && (
        <form className={styles.form} onSubmit={save}>
          {selected ? (
            <ReadingSelectionReview
              reading={selected}
              headingRef={previewHeading}
            />
          ) : (
            <>
              <ReadingManualFields
                data={form.data}
                errors={form.errors}
                onChange={changeField}
              />
            </>
          )}
          <FormActions>
            <ActionButton
              type="submit"
              tone="primary"
              disabled={form.processing}
            >
              {form.processing ? "Guardando…" : "Guardar lectura"}
            </ActionButton>
            {selected && (
              <ActionButton
                type="button"
                disabled={form.processing}
                onClick={() => changeMode(false)}
              >
                Elegir otra ficha
              </ActionButton>
            )}
            <ActionLink href={backUrl}>Cancelar</ActionLink>
          </FormActions>
        </form>
      )}
    </JournalLayout>
  );
}
