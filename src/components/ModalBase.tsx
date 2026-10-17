import {
  X,
  type LucideIcon,
} from "lucide-react";

import {
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";

type ModalLargura = "sm" | "md" | "lg" | "xl";

interface ModalBaseProps {
  aberto: boolean;
  onClose: () => void;

  children: ReactNode;
  footer?: ReactNode;

  titulo?: string;
  descricao?: string;
  icon?: LucideIcon;

  bloqueado?: boolean;
  largura?: ModalLargura;
  className?: string;
}

const larguraClasses: Record<ModalLargura, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

const seletorElementosFocaveis = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function ModalBase({
  aberto,
  onClose,
  children,
  footer,
  titulo,
  descricao,
  icon: Icon,
  bloqueado = false,
  largura = "md",
  className = "",
}: ModalBaseProps) {
  const identificador = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const tituloId = `modal-titulo-${identificador}`;
  const descricaoId = `modal-descricao-${identificador}`;

  const possuiHeader = Boolean(
    titulo || descricao || Icon
  );

  function handleClose() {
    if (bloqueado) {
      return;
    }

    onClose();
  }

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const dialog = dialogRef.current;
    const focoAnterior = document.activeElement;

    const elementosFocaveis = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          seletorElementosFocaveis
        ) ?? []
      ).filter((elemento) => elemento.getClientRects().length > 0);

    const primeiroFocavel = elementosFocaveis()[0];
    (primeiroFocavel ?? dialog)?.focus();

    return () => {
      if (
        focoAnterior instanceof HTMLElement &&
        focoAnterior.isConnected
      ) {
        focoAnterior.focus();
      }
    };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const dialog = dialogRef.current;

    const elementosFocaveis = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          seletorElementosFocaveis
        ) ?? []
      ).filter((elemento) => elemento.getClientRects().length > 0);

    const dialogoNoTopo = () => {
      const dialogos = document.querySelectorAll(
        '[role="dialog"][aria-modal="true"]'
      );
      return dialogos[dialogos.length - 1] === dialog;
    };

    function handleKeyDown(event: KeyboardEvent) {
      if (!dialogoNoTopo()) {
        return;
      }

      if (event.key === "Escape" && !bloqueado) {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) {
        return;
      }

      const focaveis = elementosFocaveis();

      if (focaveis.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === primeiro ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        ultimo.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === ultimo ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        primeiro.focus();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [aberto, bloqueado, onClose]);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const overflowAnterior =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        overflowAnterior;
    };
  }, [aberto]);

  if (!aberto) {
    return null;
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={
        titulo
          ? tituloId
          : undefined
      }
      aria-label={titulo ? undefined : "Diálogo"}
      aria-describedby={
        descricao
          ? descricaoId
          : undefined
      }
      className="fixed inset-0 z-50 overflow-y-auto"
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
      />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <section
          className={[
            "relative z-10 flex w-full flex-col overflow-hidden rounded-xl",
            "border border-[var(--border)] bg-[var(--surface)]",
            "shadow-2xl",
            larguraClasses[largura],
            className,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {possuiHeader && (
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] px-6 py-5">
              <div className="flex min-w-0 items-start gap-3">
                {Icon && (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                    <Icon size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  {titulo && (
                    <h2
                      id={tituloId}
                      className="text-lg font-semibold text-[var(--text-strong)]"
                    >
                      {titulo}
                    </h2>
                  )}

                  {descricao && (
                    <p
                      id={descricaoId}
                      className={[
                        "text-sm leading-5 text-[var(--text-muted)]",
                        titulo ? "mt-1" : "",
                      ].join(" ")}
                    >
                      {descricao}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={bloqueado}
                aria-label="Fechar modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={19} />
              </button>
            </header>
          )}

          {!possuiHeader && (
            <button
              type="button"
              onClick={handleClose}
              disabled={bloqueado}
              aria-label="Fechar modal"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X size={19} />
            </button>
          )}

          <div className="max-h-[calc(100vh-12rem)] overflow-y-auto px-6 py-5">
            {children}
          </div>

          {footer != null && (
            <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-[var(--border)] bg-[var(--surface-secondary)] px-6 py-4">
              {footer}
            </footer>
          )}
        </section>
      </div>
    </div>
  );
}