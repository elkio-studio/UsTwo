// Consulta y acciones de las listas de la estantería.

import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import useForm from "../../../hooks/useFeedbackForm";

import { useState } from "react";

import PlaceListForm from "../PlaceListForm/PlaceListForm";
import styles from "./PlaceLists.module.css";

export default function PlaceLists({ lists, url, onSelect }) {
  const feedback = useActionFeedback();
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [menu, setMenu] = useState(null);
  const deletion = useForm({}, []);
  const editingList = lists.find((list) => list.id === editing);

  return (
    <section className={styles.lists}>
      <div className={styles.heading}>
        <h2>Listas de esta estantería</h2>
        <button
          type="button"
          aria-label={creating ? "Cerrar creación de lista" : "Añadir lista"}
          aria-expanded={creating}
          onClick={() => {
            setEditing(null);
            setCreating(!creating);
          }}
        >
          {creating ? "−" : "+"}
        </button>
      </div>
      {creating && (
        <PlaceListForm
          url={url}
          onCancel={() => setCreating(false)}
          onSaved={() => setCreating(false)}
        />
      )}
      {lists.map((list) => (
        <div className={styles.list} key={list.id}>
          <details>
            <summary>
              {list.emoji || "📍"} {list.name} ({list.places.length})
            </summary>
            {list.places.length > 0 && (
              <ul>
                {list.places.map((place) => (
                  <li key={place.id}>
                    <button
                      className={styles.place}
                      type="button"
                      onClick={() => onSelect(place)}
                    >
                      {place.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </details>
          <button
            className={styles.more}
            type="button"
            aria-label={`Opciones de ${list.name}`}
            aria-expanded={menu === list.id}
            onClick={() => setMenu(menu === list.id ? null : list.id)}
          >
            ⋯
          </button>
          {menu === list.id && (
            <div className={styles.menu}>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(list.id);
                  setMenu(null);
                }}
              >
                Editar lista
              </button>
              <button
                type="button"
                disabled={deletion.processing}
                onClick={(event) => {
                  deletion.clearErrors();
                  const count = list.places.length;
                  feedback.confirm(
                    {
                      action: "deleted",
                      type: "place_list",
                      label: list.name,
                      count,
                    },
                    () => {
                      deletion.transform(() => ({ confirmed_count: count }));
                      return deletion.delete(`${url}/${list.id}`, {
                        preserveScroll: true,
                      });
                    },
                  );
                }}
              >
                Eliminar lista
              </button>
            </div>
          )}
        </div>
      ))}
      {editingList && (
        <PlaceListForm
          key={editingList.id}
          list={editingList}
          url={`${url}/${editingList.id}`}
          onCancel={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}
    </section>
  );
}
