// Conserva el ancla y el desplazamiento al cambiar los avisos visibles.
import { useLayoutEffect, useRef } from "react";

export default function useNoticeReading(notices) {
  const region = useRef(null);
  const reading = useRef({
    following: true,
    pointer: false,
    focus: false,
    anchor: null,
  });

  function remember() {
    const node = region.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top;
    const cards = [...node.querySelectorAll("[data-notice-id]")];
    const focused = document.activeElement?.closest("[data-notice-id]");
    const anchor = cards.includes(focused)
      ? focused
      : cards.find((card) => {
          const rect = card.getBoundingClientRect();
          return rect.bottom > top && rect.top < top + node.clientHeight;
        });
    reading.current.anchor = anchor
      ? {
          id: anchor.dataset.noticeId,
          offset: anchor.getBoundingClientRect().top - top,
        }
      : null;
    reading.current.following =
      node.scrollHeight - node.clientHeight - node.scrollTop < 2;
  }

  useLayoutEffect(() => {
    const node = region.current;
    if (!node) {
      reading.current = {
        following: true,
        pointer: false,
        focus: false,
        anchor: null,
      };
      return;
    }
    const state = reading.current;
    if (state.following && !state.pointer && !state.focus) {
      node.scrollTop = node.scrollHeight;
    } else if (state.anchor) {
      const anchor = [...node.querySelectorAll("[data-notice-id]")].find(
        (card) => card.dataset.noticeId === state.anchor.id,
      );
      if (anchor)
        node.scrollTop +=
          anchor.getBoundingClientRect().top -
          node.getBoundingClientRect().top -
          state.anchor.offset;
    }
    remember();
  }, [notices]);

  return {
    ref: region,
    onScroll: remember,
    onMouseEnter() {
      reading.current.pointer = true;
      remember();
    },
    onMouseLeave() {
      reading.current.pointer = false;
      remember();
    },
    onFocus() {
      reading.current.focus = true;
      remember();
    },
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget))
        reading.current.focus = false;
      remember();
    },
  };
}
