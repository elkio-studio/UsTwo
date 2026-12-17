import { useEffect, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import AddShelf from "../ShelfList/AddShelf/AddShelf";
import ShelfPreview from "../ShelfPreview/ShelfPreview";
import { moveShelf } from "../../../utils/shelfNavigation";
import shelfRequest from "../../../utils/shelfRequest";
import { useActionFeedback } from "../../../components/ActionFeedback/ActionFeedback";
import styles from "./ShelfNavigation.module.css";

export default function ShelfNavigation({ spaces, activeSpace, navigation, visible, panelId, panelRef }) {
  const [ordered, setOrdered] = useState(spaces);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(null);
  const list = useRef(null);
  const drag = useRef(null);
  const frame = useRef(null);
  const mounted = useRef(true);
  const savingRef = useRef(false);
  const latestSpaces = useRef(spaces);
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  latestSpaces.current = spaces;
  const feedback = useActionFeedback();
  useEffect(() => { setOrdered(spaces); }, [spaces]);
  useEffect(() => { if (!visible) finish(null, true); }, [visible]);
  useEffect(() => {
    mounted.current = true;
    const escape = (event) => {
      if (event.key === "Escape" && drag.current) { event.preventDefault(); finish(null, true); }
    };
    document.addEventListener("keydown", escape);
    return () => { mounted.current = false; cancelAnimationFrame(frame.current); document.removeEventListener("keydown", escape); };
  }, []);
  async function move(id, target) {
    if (savingRef.current) return;
    navigation.cancel();
    const expected = ordered.map((space) => space.id);
    const ids = moveShelf(expected, id, target);
    if (ids === expected || ids.every((value, index) => value === expected[index])) return;
    const next = ids.map((value) => ordered.find((space) => space.id === value));
    setOrdered(next);
    savingRef.current = true;
    setSaving(true);
    try {
      await shelfRequest("/mi/estanterias/orden", { ids, expected_ids: expected });
      if (mounted.current) {
        if (latestSpaces.current === spaces) setOrdered(next);
        else router.reload({ only: ["spaces"] });
        setMessage(`${next[target].name}, posición ${target + 1} de ${next.length}. Orden guardado.`);
      }
    } catch (error) {
      if (mounted.current) {
        setOrdered(latestSpaces.current);
        feedback.report(error.message || "No se pudo guardar el orden.");
        router.reload({ only: ["spaces"] });
      }
    } finally {
      savingRef.current = false;
      if (mounted.current) {
        setSaving(false);
        requestAnimationFrame(() => {
          if (mounted.current && visibleRef.current) list.current?.querySelector(`[data-shelf-id="${id}"] a`)?.focus();
        });
      }
    }
  }
  function finish(event, cancel = false) {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    setDragging(null);
    cancelAnimationFrame(frame.current);
    const handle = current.handle;
    if (handle?.hasPointerCapture(current.pointer)) handle.releasePointerCapture(current.pointer);
    if (!cancel && current.active) move(current.id, current.target);
  }
  function scrollDrag() {
    const current = drag.current;
    if (!current?.active || !list.current) return;
    const box = list.current.getBoundingClientRect();
    if (current.y < box.top + 40) list.current.scrollTop -= 8;
    if (current.y > box.bottom - 40) list.current.scrollTop += 8;
    const nodes = [...list.current.querySelectorAll("[data-shelf-id]")];
    let target = nodes.findIndex((node) => current.y < node.getBoundingClientRect().bottom);
    if (target < 0) target = nodes.length - 1;
    current.target = target;
    setDragging({ id: current.id, target });
    frame.current = requestAnimationFrame(scrollDrag);
  }
  return (
    <aside ref={panelRef} id={panelId} hidden={!visible} inert={!visible} className={styles.panel} aria-label="Tus estanterías">
      <div className={styles.create}><AddShelf /></div>
      <p className={styles.status} role="status" aria-live="polite">{message}</p>
      <ul ref={list} className={styles.list} aria-busy={saving} onKeyDown={(event) => {
        if (event.key === "Escape" && drag.current) { event.preventDefault(); finish(null, true); }
      }}>
        {ordered.map((space, index) => (
          <li key={space.id} data-shelf-id={space.id} data-dragging={dragging?.id === space.id} data-drop-target={dragging?.target === index}>
            <a href={`/${space.slug}`} aria-disabled={saving} onClick={(event) => { if (saving) event.preventDefault(); else navigation.activate(event, space); }} aria-current={activeSpace?.id === space.id ? "page" : undefined}>
              <ShelfPreview space={space} />
              <span className={styles.name}>{space.name}</span>
              {navigation.state?.space.id === space.id && <span className={styles.pending}>{navigation.state.phase === "pending" ? "Se abrirá…" : "Abriendo…"}</span>}
            </a>
            <div className={styles.controls}>
              <span className={styles.handle} aria-hidden="true"
                onPointerDown={(event) => {
                  if (saving || event.button !== 0) return;
                  event.preventDefault(); navigation.cancel();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  drag.current = { id: space.id, handle: event.currentTarget, pointer: event.pointerId, start: event.clientY, y: event.clientY, target: index, active: false };
                }}
                onPointerMove={(event) => {
                  if (!drag.current) return;
                  drag.current.y = event.clientY;
                  if (!drag.current.active && Math.abs(event.clientY - drag.current.start) >= 6) {
                    drag.current.active = true; scrollDrag();
                  }
                }}
                onPointerUp={finish} onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => finish(event, true)}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="8" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="19" r="2"/><circle cx="16" cy="19" r="2"/></svg>
              </span>
              {index > 0 && (
                <button key="up" className={styles.moveUp} type="button" disabled={saving} onClick={(event) => {
                  if (index === 1 && document.activeElement === event.currentTarget) {
                    event.currentTarget.closest("li")?.querySelector("a")?.focus({ preventScroll: true });
                  }
                  move(space.id, index - 1);
                }} aria-label={`Subir ${space.name}`}>
                  <span aria-hidden="true">↑</span> Subir
                </button>
              )}
              {index < ordered.length - 1 && (
                <button key="down" className={styles.moveDown} type="button" disabled={saving} onClick={(event) => {
                  if (index === ordered.length - 2 && document.activeElement === event.currentTarget) {
                    event.currentTarget.closest("li")?.querySelector("a")?.focus({ preventScroll: true });
                  }
                  move(space.id, index + 1);
                }} aria-label={`Bajar ${space.name}`}>
                  <span aria-hidden="true">↓</span> Bajar
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
