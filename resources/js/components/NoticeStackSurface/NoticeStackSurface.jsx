// Región de avisos y portal con posición de lectura conservada.

import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useNoticeReading from "../../hooks/useNoticeReading";
import { discardPreviousMobileNotices } from "../../utils/noticeStack";
import NoticeCard from "../NoticeCard/NoticeCard";
import styles from "./NoticeStackSurface.module.css";

export default function NoticeStackSurface({
  notices,
  stack,
  onClose,
  portalTarget = document.body,
  label = "Avisos de invitación",
}) {
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width: 767px)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const change = () => setMobile(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const visible = mobile ? notices.slice(-1) : notices;
  const replacementFocus = useRef(false);
  useLayoutEffect(() => {
    if (!mobile || !notices.length) replacementFocus.current = false;
  }, [mobile, notices.length]);
  const [offset, setOffset] = useState(12);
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
  }, [mobile, notices.length, portalTarget]);
  useLayoutEffect(() => {
    discardPreviousMobileNotices(notices, stack, mobile);
  }, [notices, stack, mobile]);
  const reading = useNoticeReading(visible);
  return createPortal(
    notices.length > 0 && (
      <div
        {...reading}
        className={styles.stack}
        style={
          mobile
            ? { top: `max(${offset}px, env(safe-area-inset-top, 0px))` }
            : undefined
        }
        data-ustwo-notice
        role="region"
        aria-label={label}
      >
        {visible.map((notice) => (
          <NoticeCard
            key={notice.id}
            {...{ notice, stack, onClose }}
            replacementFocus={mobile ? replacementFocus : undefined}
          />
        ))}
      </div>
    ),
    portalTarget,
  );
}
