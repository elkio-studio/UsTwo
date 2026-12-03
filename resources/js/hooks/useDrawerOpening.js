// Apertura visual de un cajón antes de visitar su colección.
import { useEffect, useRef, useState } from "react";
import { router } from "@inertiajs/react";

export default function useDrawerOpening() {
  const [opening, setOpening] = useState(false);
  const navigation = useRef(null);
  useEffect(() => () => window.clearTimeout(navigation.current), []);
  function openDrawer(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    event.preventDefault();
    if (navigation.current !== null) return;

    const destination = event.currentTarget.href;
    setOpening(new URL(destination).pathname);
    navigation.current = window.setTimeout(() => {
      router.visit(destination, {
        onFinish: () => {
          navigation.current = null;
          setOpening(false);
        },
      });
    }, 220);
  }

  return { opening, openDrawer };
}
