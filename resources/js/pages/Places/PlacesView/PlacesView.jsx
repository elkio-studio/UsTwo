// Vista de Sitios de una estantería.

import ActionButton from "../../../components/ActionButton/ActionButton";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useReverseGeocoding from "../../../hooks/useReverseGeocoding";
import PlaceDetails from "../PlaceDetails/PlaceDetails";
import useForm from "../../../hooks/useFeedbackForm";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import JournalLayout from "../../../layouts/JournalLayout/JournalLayout";
import PlaceForm from "../PlaceForm/PlaceForm";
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
    if (!panelOpen) return;
    if (editing !== null) nameField.current?.focus();
    else if (selectedId !== null) placeHeading.current?.focus();
  }, [editing, panelOpen, selectedId]);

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
      <div className={styles.layout} data-panel-open={panelOpen}>
        <PlacesMap
          tilesKey={tilesKey}
          lists={lists}
          point={point}
          onPick={choosePoint}
          onSelect={selectPlace}
          destination={destination}
        />
        <aside
          id="places-panel"
          className={styles.panel}
          inert={!panelOpen}
          aria-label="Gestionar sitios y listas"
        >
          <PlaceSearch url={url + "/buscar"} onSelect={chooseResult} />
          {reverseMessage && <p role="status">{reverseMessage}</p>}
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
              onAdd={() => setSelectedId(null)}
            />
          )}
          <div hidden={!!selected}>
            <PlaceForm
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
