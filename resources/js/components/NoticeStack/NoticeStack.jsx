// Registro de fuentes de avisos y composición de la pila compartida.

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { updateNoticeSource } from "../../utils/noticeStack";
import NoticeStackSurface from "../NoticeStackSurface/NoticeStackSurface";

const NoticeSources = createContext(null);

export function NoticeStackProvider({ children }) {
  const [entries, setEntries] = useState([]);
  const publish = useCallback((source, notices, stack, closeRef) => {
    setEntries((previous) =>
      updateNoticeSource(previous, source, notices, stack, closeRef),
    );
  }, []);
  return (
    <NoticeSources.Provider value={publish}>
      {children}
      <NoticeStackSurface
        notices={entries.map((item) => item.notice)}
        stack={{
          close(id) {
            const item = entries.find((entry) => entry.notice.id === id);
            item?.stack.close(item.localId);
          },
          pause(id, reason, paused) {
            const item = entries.find((entry) => entry.notice.id === id);
            item?.stack.pause(item.localId, reason, paused);
          },
        }}
        onClose={(event, id) => {
          const item = entries.find((entry) => entry.notice.id === id);
          item?.closeRef.current(event, item.localId);
        }}
        portalTarget={document.body}
        label="Avisos de UsTwo"
      />
    </NoticeSources.Provider>
  );
}

export default function NoticeStack(props) {
  const { notices, stack, onClose, portalTarget = document.body } = props;
  const publish = useContext(NoticeSources);
  const source = useId();
  const closeRef = useRef(onClose);
  const shared = !!publish && portalTarget === document.body;
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  useLayoutEffect(() => {
    if (shared) publish(source, notices, stack, closeRef);
  }, [shared, publish, source, notices, stack]);
  useLayoutEffect(() => {
    if (!shared) return;
    return () => publish(source, [], null, null);
  }, [shared, publish, source]);
  return shared ? null : <NoticeStackSurface {...props} />;
}
