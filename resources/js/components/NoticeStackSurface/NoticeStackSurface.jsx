// Región responsive de avisos con expansión y pausas de lectura por host.

import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useNoticeReading from "../../hooks/useNoticeReading";
import {
  noticePresentation,
  noticeReadingPause,
  syncNoticePauses,
} from "../../utils/noticeStack";
import { feedbackText } from "../../utils/feedbackMessages";
import { focusNoticeReturn } from "../../utils/shelfActions";
import NoticeCard from "../NoticeCard/NoticeCard";
import styles from "./NoticeStackSurface.module.css";

export default function NoticeStackSurface({
  notices,
  stack,
  onClose,
  portalTarget = document.body,
  label = "Avisos de UsTwo",
}) {
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width: 767px)").matches,
  );
  const [pointer, setPointer] = useState(false);
  const [focused, setFocused] = useState(false);
  const [focusHold, setFocusHold] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [opened, setOpened] = useState(false);
  const [suppressed, setSuppressed] = useState(false);
  const [offset, setOffset] = useState(12);
  const [heights, setHeights] = useState({});
  const [leaving, setLeaving] = useState([]);
  const previous = useRef([]);
  const lastPositions = useRef(new Map());
  const region = useRef(null);
  const pendingFocus = useRef(null);
  const paused = useRef(new Set());
  const latest = useRef(stack);
  latest.current = stack;
  const multiple = notices.length > 1;
  const expanded =
    multiple &&
    !suppressed &&
    (opened || (!mobile && pointer) || (focused && focusHold));
  const presentation = noticePresentation(notices, mobile, expanded);
  const exits = [
    ...new Map(
      [
        ...leaving,
        ...previous.current.filter(
          (notice) => !notices.some((active) => active.id === notice.id),
        ),
      ].map((notice) => [notice.id, notice]),
    ).values(),
  ];
  const reading = useNoticeReading(presentation, { mobile, expanded, heights });
  const activeCard = region.current?.contains(document.activeElement)
    ? document.activeElement?.closest("[data-notice-id]")?.dataset.noticeId
    : null;
  const retiringFocused =
    activeCard && !notices.some((notice) => String(notice.id) === activeCard);

  useEffect(() => {
    if (!mobile || !expanded) return;
    const outside = (event) => {
      if (event.composedPath().includes(region.current)) return;
      if (
        portalTarget !== document.body &&
        !portalTarget.contains(event.target)
      )
        return;
      if (region.current?.contains(document.activeElement)) {
        region.current
          .querySelector("[data-notice-card]:not([inert]) button")
          ?.focus({ preventScroll: true });
      }
      setOpened(false);
      setSuppressed(true);
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [mobile, expanded, portalTarget]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const change = () => {
      setMobile(media.matches);
      setPointer(false);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useLayoutEffect(() => {
    if (
      retiringFocused ||
      (!notices.length && region.current?.contains(document.activeElement))
    ) {
      const destination = region.current?.querySelector(
        "[data-notice-card]:not([inert]) button",
      );
      if (destination) destination.focus();
      else
        focusNoticeReturn(portalTarget === document.body ? null : portalTarget);
    }
    const active = new Set(notices.map((notice) => notice.id));
    const removed = previous.current.filter((notice) => !active.has(notice.id));
    if (removed.length) setLeaving((items) => [...items, ...removed]);
    previous.current = notices;
  }, [notices]);
  useEffect(() => {
    if (!leaving.length) return;
    const timer = setTimeout(() => {
      setLeaving([]);
      const active = new Set(previous.current.map((notice) => notice.id));
      for (const id of lastPositions.current.keys())
        if (!active.has(id)) lastPositions.current.delete(id);
    }, 200);
    return () => clearTimeout(timer);
  }, [leaving]);
  useLayoutEffect(() => {
    if (!multiple) {
      setOpened(false);
      setSuppressed(false);
    }
    if (!notices.length) {
      setFocused(false);
      setPointer(false);
    }
  }, [multiple, notices.length]);
  useLayoutEffect(() => {
    if (pointer && focused && !suppressed) setFocusHold(true);
    if (pendingFocus.current !== null) {
      const card = [
        ...(region.current?.querySelectorAll(
          "[data-notice-card]:not([inert])",
        ) ?? []),
      ].find(
        (node) => node.dataset.noticeCard === String(pendingFocus.current),
      );
      if (card) {
        pendingFocus.current = null;
        card.querySelector("button")?.focus();
      }
    }
    paused.current = syncNoticePauses(paused.current, presentation, stack, {
      expanded: !mobile && multiple && opened && !suppressed,
      reading: noticeReadingPause({
        mobile,
        pointer,
        focused,
        keyboard,
        opened,
        suppressed,
      }),
    });
  });
  useLayoutEffect(
    () => () => {
      for (const id of paused.current) {
        latest.current.pause(id, "stack-reading", false);
        latest.current.pause(id, "stack-covered", false);
      }
    },
    [],
  );

  useLayoutEffect(() => {
    if (!mobile || !notices.length) return;
    const header =
      portalTarget === document.body
        ? document.querySelector("main > header")
        : null;
    const measure = () =>
      setOffset(
        Math.max(12, (header?.getBoundingClientRect().bottom ?? 0) + 8),
      );
    measure();
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [mobile, !!notices.length, portalTarget]);

  const ids = presentation.map(({ notice }) => notice.id).join("|");
  useLayoutEffect(() => {
    const nodes = region.current?.querySelectorAll("[data-notice-card]") ?? [];
    const measure = () => {
      setHeights((previous) => {
        const next = {};
        for (const node of nodes) {
          const id = node.dataset.noticeCard;
          next[id] = node.hasAttribute("inert")
            ? (previous[id] ?? 90)
            : node.offsetHeight;
        }
        return JSON.stringify(previous) === JSON.stringify(next)
          ? previous
          : next;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [ids, expanded, mobile]);

  function fold() {
    setOpened(false);
    setSuppressed(true);
    region.current?.focus({ preventScroll: true });
  }
  function close(event, id) {
    event.stopPropagation();
    const root = region.current;
    if (root?.contains(document.activeElement)) {
      const buttons = [
        ...root.querySelectorAll("[data-notice-card]:not([inert]) button"),
      ];
      const index = buttons.indexOf(event.currentTarget);
      const next = buttons[index + 1] ?? buttons[index - 1];
      if (next) next.focus();
      else if (notices.length > 2)
        region.current?.focus({ preventScroll: true });
      else if (notices.length === 2) {
        pendingFocus.current = notices.find((notice) => notice.id !== id)?.id;
        region.current?.focus({ preventScroll: true });
      } else
        focusNoticeReturn(portalTarget === document.body ? null : portalTarget);
    }
    onClose(event, id);
  }

  let total = 0;
  const spread = Math.min(Math.max(0, notices.length - 1), 2) * 12;
  const positions = presentation.map(({ notice, depth, covered }) => {
    const height = heights[notice.id] ?? 90;
    const y = expanded
      ? total
      : mobile
        ? Math.min(depth, 2) * 12
        : spread - Math.min(depth, 2) * 12;
    if (expanded) total += height + 12;
    const position = { notice, depth, covered, y };
    lastPositions.current.set(notice.id, position);
    return position;
  });
  if (expanded) total = Math.max(0, total - 12);
  else total = (heights[notices.at(-1)?.id] ?? 90) + spread;

  return createPortal(
    (notices.length > 0 || exits.length > 0) && (
      <div
        ref={region}
        className={styles.stack}
        data-ustwo-notice
        data-expanded={expanded}
        style={
          mobile
            ? {
                top: `max(${offset}px, env(safe-area-inset-top, 0px))`,
                "--notice-top": `${offset}px`,
              }
            : undefined
        }
        role="region"
        tabIndex={0}
        aria-label={
          multiple
            ? `${label}: ${notices.length} notificaciones, ${expanded ? "desplegadas" : "plegadas"}. ${feedbackText.stackKeyboard}`
            : label
        }
        onPointerDown={() => setKeyboard(false)}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            setSuppressed(false);
            setPointer(true);
          }
        }}
        onPointerLeave={() => setPointer(false)}
        onFocus={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setSuppressed(false);
            setFocusHold(expanded);
          }
          setFocused(true);
          setKeyboard(event.target.matches(":focus-visible"));
          if (event.target.closest("[data-notice-card]")) {
            setFocusHold(true);
            setSuppressed(false);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
            setFocusHold(false);
          }
        }}
        onClick={(event) => {
          if (multiple && !expanded && !event.target.closest("button")) {
            setSuppressed(false);
            setOpened(true);
          }
        }}
        onKeyDown={(event) => {
          setKeyboard(true);
          if (
            multiple &&
            event.target === event.currentTarget &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            event.stopPropagation();
            if (expanded) fold();
            else {
              setSuppressed(false);
              setOpened(true);
            }
          }
          if (event.key === "Escape" && expanded) {
            event.preventDefault();
            event.stopPropagation();
            fold();
          }
        }}
      >
        <div {...reading} className={styles.viewport}>
          <div
            className={styles.list}
            data-mobile={mobile}
            style={{
              height: total,
              "--front-height": `${heights[notices.at(-1)?.id] ?? 90}px`,
            }}
          >
            {[
              ...positions,
              ...exits
                .filter(
                  (notice) =>
                    !notices.some((active) => active.id === notice.id),
                )
                .map((notice) => ({
                  ...lastPositions.current.get(notice.id),
                  notice,
                  covered: true,
                  exiting: true,
                })),
            ].map(({ notice, depth, covered, y, exiting }) => (
              <NoticeCard
                key={notice.id}
                {...{ notice, covered, y, exiting }}
                onClose={close}
                style={{
                  transform: `translateY(${multiple || expanded ? y : 0}px) scaleX(${covered ? 1 - Math.min(depth, 2) * 0.035 : 1})`,
                  zIndex: exiting ? 0 : notices.length - depth,
                  opacity: exiting || (!expanded && depth > 2) ? 0 : 1,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    portalTarget,
  );
}
