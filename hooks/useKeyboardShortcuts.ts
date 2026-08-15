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
      if (event.repeat) {
        return;
      }

      const elemento =
        event.target as HTMLElement | null;

      const estaDigitando =
        elemento instanceof HTMLElement &&
        (
          elemento.closest(
            "input, textarea, select"
          ) !== null ||
          elemento.isContentEditable ||
          elemento.closest(
            "[contenteditable='true']"
          ) !== null
        );

      const atalho = shortcutsRef.current.find(
        (item) => {
          const codigoTecla = item.key.toLowerCase();
          const teclaAtivada =
            event.key.toLowerCase() === codigoTecla ||
            event.code.toLowerCase() === codigoTecla;

          return (
            teclaAtivada &&
            Boolean(item.ctrl) === (event.ctrlKey || event.metaKey) &&
            Boolean(item.alt) === event.altKey &&
            Boolean(item.shift) === event.shiftKey
          );
        }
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