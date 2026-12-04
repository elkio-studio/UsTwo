// Vista de Sitios de una estantería.

import ActionButton from "../../../components/ActionButton/ActionButton";
import ActionLink from "../../../components/ActionLink/ActionLink";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useReverseGeocoding from "../../../hooks/useReverseGeocoding";
import PlaceDetails from "../PlaceDetails/PlaceDetails";
import useForm from "../../../hooks/useFeedbackForm";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import PlaceForm from "../PlaceForm/PlaceForm";
import PlaceListChoice from "../PlaceListChoice/PlaceListChoice";
import PlaceLists from "../PlaceLists/PlaceLists";
import PlaceSearch from "../PlaceSearch/PlaceSearch";
import PlacesMap from "../PlacesMap/PlacesMap";
import "../../../../css/global.css";
import styles from "./PlacesView.module.css";

export default function PlacesView({ spaceSlug, spaceId, lists, tilesKey }) {
  const feedback = useActionFeedback();
  const url = "/espacios/" + spaceId + "/sitios";
  const [editing, setEditing] = useState(null);
  const form = useForm(
    {
      name: "",
      latitude: "",
      longitude: "",
      mode: "manual",
      note: "",
      list_id: "",
      list_name: "",
      list_emoji: "",
    },
    [
      "name",
      "latitude",
      "longitude",
      "note",
      ...(editing === null
        ? lists.length
          ? ["list_id"]
          : ["list_name", "list_emoji"]
        : []),
    ],
  );
  const [reverseMessage, setReverseMessage] = useState("");
  const [panelOpen, setPanelOpen] = useState(
    () =>
      typeof window === "undefined" ||
      window.matchMedia("(min-width: 52rem)").matches,
  );
  const panelToggle = useRef(null);
  const layout = useRef(null);
  const panel = useRef(null);
  const panelHandle = useRef(null);
  const placeEditor = useRef(null);
  const listControl = useRef(null);
  const addPlaceButton = useRef(null);
  const [adding, setAdding] = useState(false);
  const panelDrag = useRef(null);
  const dragged = useRef(false);
  const [panelSize, setPanelSize] = useState(60);
  const toggleStart = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [destination, setDestination] = useState(null);
  const selected = lists
    .flatMap((list) => list.places)
    .find((place) => place.id === selectedId);
  const deletion = useForm({}, []);
  const nameField = useRef(null);
  const placeHeading = useRef(null);
  const reverse = useReverseGeocoding({
    url: url + "/inversa",
    report: feedback.report,
  });
  const suggestedName = useRef(null);
  const current = useRef(form.data);
  current.current = form.data;

  useLayoutEffect(() => {
    const from = toggleStart.current;
    toggleStart.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const button = panelToggle.current;
    const to = button.getBoundingClientRect();
    button.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
        },
        { transform: "translate(0, 0)" },
      ],
      { duration: 180, easing: "ease-out" },
    );
  }, [panelOpen]);
  useEffect(() => {
    if (!panelOpen || panelDrag.current) return;
    if (editing !== null) nameField.current?.focus();
    else if (selectedId !== null) placeHeading.current?.focus();
  }, [editing, panelOpen, selectedId]);

  function closePanel() {
    if (panel.current?.contains(document.activeElement))
      panelHandle.current?.focus();
    setPanelOpen(false);
    setPanelSize(60);
  }

  function startPanelDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const bounds = layout.current.getBoundingClientRect();
    const height = bounds.height;
    if (!height) return;
    dragged.current = false;
    const start = panelOpen
      ? Math.min((height * panelSize) / 100, height - 44)
      : Math.max(
          0,
          bounds.bottom - event.currentTarget.getBoundingClientRect().bottom,
        );
    panelDrag.current = {
      id: event.pointerId,
      y: event.clientY,
      total: height,
      start,
      height: start,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePanel(event) {
    const drag = panelDrag.current;
    if (!drag || drag.id !== event.pointerId) return;
    const delta = drag.y - event.clientY;
    if (Math.abs(delta) > 4) dragged.current = true;
    if (!dragged.current) return;
    drag.height = Math.max(0, Math.min(drag.total - 44, drag.start + delta));
    setPanelSize((drag.height / drag.total) * 100);
    setPanelOpen(drag.height > 0);
  }

  function finishPanelDrag(event) {
    const drag = panelDrag.current;
    if (!drag || drag.id !== event.pointerId) return;
    panelDrag.current = null;
    if (!dragged.current) return;
    if (drag.height < 80) closePanel();
  }

  function chooseResult(result) {
    setSelectedId(null);
    reverse.cancel();
    setReverseMessage("");
    if (!editing) suggestedName.current = result.name;
    form.setData({
      ...current.current,
      latitude: result.latitude,
      longitude: result.longitude,
      mode: "search",
      name: editing ? current.current.name : result.name,
    });
  }

  async function choosePoint(latitude, longitude) {
    setAdding(true);
    setPanelOpen(true);
    setSelectedId(null);
    reverse.cancel();
    if (editing) {
      form.setData({ ...current.current, latitude, longitude, mode: "map" });
      return;
    }
    setReverseMessage("");
    const initialName =
      current.current.name === suggestedName.current
        ? ""
        : current.current.name;
    suggestedName.current = null;
    form.setData({
      ...current.current,
      name: initialName,
      latitude,
      longitude,
      mode: "map",
    });
    const result = await reverse.lookup(
      latitude,
      longitude,
      () =>
        current.current.mode === "map" &&
        current.current.latitude === latitude &&
        current.current.longitude === longitude,
    );
    if (
      result === undefined ||
      current.current.mode !== "map" ||
      current.current.latitude !== latitude ||
      current.current.longitude !== longitude
    )
      return;
    if (!result) setReverseMessage("Este punto no tiene un nombre sugerido.");
    else if (!initialName && !current.current.name) {
      suggestedName.current = result.name;
      form.setData("name", result.name);
    }
  }

  function clearForm() {
    if (placeEditor.current?.contains(document.activeElement))
      addPlaceButton.current?.focus();
    setAdding(false);
    reverse.cancel();
    suggestedName.current = null;
    setReverseMessage("");
    setEditing(null);
    form.reset();
    form.clearErrors();
  }

  function editPlace(place) {
    if (form.processing || deletion.processing) return;
    clearForm();
    setAdding(true);
    setSelectedId(null);
    setEditing(place.id);
    form.setData({
      ...current.current,
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      note: place.note ?? "",
      mode: "manual",
    });
  }

  function selectPlace(place) {
    if (form.processing || deletion.processing) return;
    clearForm();
    deletion.clearErrors();
    setSelectedId(place.id);
    setPanelOpen(true);
  }

  function removePlace(place) {
    if (form.processing || deletion.processing) return;
    deletion.clearErrors();
    return deletion.delete(`${url}/${place.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setSelectedId(null);
      },
    });
  }

  function save(event) {
    event.preventDefault();
    if (deletion.processing) return;
    reverse.cancel();
    form.clearErrors();
    const options = {
      preserveScroll: true,
      onSuccess: clearForm,
    };
    if (editing) form.patch(`${url}/${editing}`, options);
    else form.post(url, options);
  }

  const { latitude, longitude, mode } = form.data;
  const point = useMemo(
    () =>
      latitude !== "" &&
      longitude !== "" &&
      Math.abs(Number(latitude)) <= 90 &&
      Math.abs(Number(longitude)) <= 180
        ? { latitude: Number(latitude), longitude: Number(longitude), mode }
        : null,
    [latitude, longitude, mode],
  );

  return (
    <JournalLayout
      theme="cinema"
      className={styles.page}
      title="Sitios"
      back={{ href: "/" + spaceSlug, label: "Volver a la estantería" }}
    >
      <ActionButton
        type="button"
        aria-expanded={panelOpen}
        aria-controls="places-panel"
        ref={panelToggle}
        className={styles.toggle}
        onClick={(event) => {
          toggleStart.current = event.currentTarget.getBoundingClientRect();
          setPanelOpen(!panelOpen);
        }}
      >
        {panelOpen ? "Plegar panel" : "Abrir panel"}
      </ActionButton>
      <div
        ref={layout}
        className={styles.layout}
        data-panel-open={panelOpen}
        style={{ "--places-panel-height": panelOpen ? `${panelSize}%` : "0%" }}
      >
        <PlacesMap
          tilesKey={tilesKey}
          lists={lists}
          point={point}
          onPick={choosePoint}
          onSelect={selectPlace}
          destination={destination}
        />
        <button
          ref={panelHandle}
          type="button"
          className={styles.panelHandle}
          aria-label={
            panelOpen
              ? "Ajustar o plegar panel de sitios"
              : "Deslizar hacia arriba o pulsar para abrir el panel de sitios"
          }
          aria-expanded={panelOpen}
          aria-controls="places-panel"
          title="Arrastra para ajustar la altura del panel"
          onPointerDown={startPanelDrag}
          onPointerMove={movePanel}
          onPointerUp={finishPanelDrag}
          onPointerCancel={(event) => {
            finishPanelDrag(event);
            dragged.current = false;
          }}
          onLostPointerCapture={(event) => {
            if (!panelDrag.current) return;
            finishPanelDrag(event);
            dragged.current = false;
          }}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            if (panelOpen) closePanel();
            else setPanelOpen(true);
          }}
          onKeyDown={(event) => {
            if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key))
              return;
            event.preventDefault();
            if (
              event.key === "Home" ||
              (event.key === "ArrowDown" && (!panelOpen || panelSize <= 10))
            ) {
              closePanel();
              return;
            }
            setPanelSize(
              event.key === "End"
                ? 100
                : Math.max(
                    10,
                    Math.min(
                      100,
                      (panelOpen ? panelSize : 0) +
                        (event.key === "ArrowUp" ? 10 : -10),
                    ),
                  ),
            );
            setPanelOpen(true);
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m6 15 6-6 6 6" />
          </svg>
        </button>
        <aside
          ref={panel}
          id="places-panel"
          className={styles.panel}
          inert={!panelOpen}
          aria-label="Gestionar sitios y listas"
        >
          <ActionLink className={styles.panelBack} href={"/" + spaceSlug}>
            Volver a la estantería
          </ActionLink>
          <ActionButton
            ref={addPlaceButton}
            className={styles.addPlace}
            type="button"
            aria-expanded={adding || editing !== null}
            aria-controls="place-editor"
            disabled={form.processing || deletion.processing}
            onClick={() => {
              clearForm();
              if (!adding && editing === null) {
                setSelectedId(null);
                setAdding(true);
              }
            }}
          >
            {editing !== null
              ? "Cerrar edición"
              : adding
                ? "Cerrar formulario"
                : "Añadir sitio"}
          </ActionButton>
          {selected && (
            <PlaceDetails
              place={selected}
              headingRef={placeHeading}
              onEdit={() => editPlace(selected)}
              onDelete={() =>
                feedback.confirm(
                  { action: "deleted", type: "place", label: selected.name },
                  () => removePlace(selected),
                )
              }
            />
          )}
          <div
            ref={placeEditor}
            id="place-editor"
            className={styles.placeEditor}
            data-open={adding || editing !== null}
            hidden={!!selected}
          >
            {editing === null && (
              <div className={styles.listChoice}>
                <PlaceListChoice
                  form={form}
                  lists={lists}
                  controlRef={listControl}
                  formId="place-form"
                />
              </div>
            )}
            {(adding || editing !== null) && (
              <PlaceSearch url={url + "/buscar"} onSelect={chooseResult} />
            )}
            {reverseMessage && <p role="status">{reverseMessage}</p>}
            <PlaceForm
              formId="place-form"
              listControl={listControl}
              form={form}
              lists={lists}
              onSave={save}
              editing={editing !== null}
              onCancel={clearForm}
              nameRef={nameField}
            />
          </div>
          {lists.length > 0 && (
            <PlaceLists
              lists={lists}
              url={url + "/listas"}
              onSelect={(place) => {
                if (form.processing || deletion.processing) return;
                selectPlace(place);
                setDestination({
                  latitude: place.latitude,
                  longitude: place.longitude,
                });
              }}
            />
          )}
        </aside>
      </div>
    </JournalLayout>
  );
}
