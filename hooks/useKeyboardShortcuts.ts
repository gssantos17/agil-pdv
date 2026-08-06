import {
  useEffect,
  useRef,
} from "react";

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  permitirEmCampo?: boolean;
  action: () => void;
}

export function useKeyboardShortcuts(
  shortcuts: KeyboardShortcut[]
) {
  const shortcutsRef = useRef(shortcuts);

  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const elemento =
        event.target as HTMLElement | null;

      const estaDigitando =
        elemento?.tagName === "INPUT" ||
        elemento?.tagName === "TEXTAREA" ||
        elemento?.tagName === "SELECT" ||
        elemento?.isContentEditable === true;

      const atalho = shortcutsRef.current.find(
        (item) =>
          item.key.toLowerCase() ===
            event.key.toLowerCase() &&
          Boolean(item.ctrl) === event.ctrlKey &&
          Boolean(item.alt) === event.altKey &&
          Boolean(item.shift) === event.shiftKey
      );

      if (!atalho) {
        return;
      }

      if (
        estaDigitando &&
        !atalho.permitirEmCampo
      ) {
        return;
      }

      event.preventDefault();
      atalho.action();
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);
}