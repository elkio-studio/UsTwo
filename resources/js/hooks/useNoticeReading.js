// Conserva el aviso ancla y el extremo reciente en ambos órdenes visuales.

import { useLayoutEffect, useRef } from "react";

export default function useNoticeReading(
  presentation,
  { mobile, expanded, heights },
) {
  const region = useRef(null);
  const memory = useRef({ following: true, anchor: null, reading: false });
  const position = (card) => Number(card.dataset.noticeY);
  function cards() {
    return [
      ...(region.current?.querySelectorAll(
        '[data-notice-id][data-covered="false"]',
      ) ?? []),
    ];
  }
  function remember() {
    const node = region.current;
    if (!node) return;
    const items = cards();
    const focused = document.activeElement?.closest("[data-notice-id]");
    const anchor = items.includes(focused)
      ? focused
      : items.find(
          (card) => position(card) + card.offsetHeight > node.scrollTop,
        );
    memory.current.anchor = anchor
      ? {
          id: anchor.dataset.noticeId,
          offset: position(anchor) - node.scrollTop,
          index: items.indexOf(anchor),
        }
      : null;
    memory.current.following = mobile
      ? node.scrollTop < 2
      : node.scrollHeight - node.clientHeight - node.scrollTop < 2;
  }
  useLayoutEffect(() => {
    const node = region.current;
    if (!node) return;
    const state = memory.current;
    if (!expanded || (state.following && !state.reading)) {
      node.scrollTop = mobile ? 0 : node.scrollHeight;
    } else if (state.anchor) {
      const items = cards();
      const anchor =
        items.find((card) => card.dataset.noticeId === state.anchor.id) ??
        items[Math.min(state.anchor.index, items.length - 1)];
      if (anchor) node.scrollTop = position(anchor) - state.anchor.offset;
    }
    remember();
  }, [
    presentation.map(({ notice }) => notice.id).join("|"),
    expanded,
    mobile,
    heights,
  ]);
  return {
    ref: region,
    onScroll: remember,
    onPointerEnter() {
      memory.current.reading = true;
      remember();
    },
    onPointerLeave() {
      memory.current.reading = region.current?.contains(document.activeElement);
      remember();
    },
    onFocus() {
      memory.current.reading = true;
      remember();
    },
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget))
        memory.current.reading = false;
      remember();
    },
  };
}
