// Región de avisos y portal con posición de lectura conservada.

import { createPortal } from "react-dom";
import useNoticeReading from "../../hooks/useNoticeReading";
import NoticeCard from "../NoticeCard/NoticeCard";
import styles from "./NoticeStackSurface.module.css";

export default function NoticeStackSurface({
  notices,
  stack,
  onClose,
  portalTarget = document.body,
  label = "Avisos de invitación",
}) {
  const reading = useNoticeReading(notices);
  return createPortal(
    notices.length > 0 && (
      <div
        {...reading}
        className={styles.stack}
        data-ustwo-notice
        role="region"
        aria-label={label}
      >
        {notices.map((notice) => (
          <NoticeCard key={notice.id} {...{ notice, stack, onClose }} />
        ))}
      </div>
    ),
    portalTarget,
  );
}
