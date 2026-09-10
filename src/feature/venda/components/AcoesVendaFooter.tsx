import {
  Download,
  LoaderCircle,
  Printer,
  Trash2,
} from "lucide-react";

interface AcoesVendaFooterProps {
  onBaixar: () => void | Promise<void>;
  onImprimir: () => void | Promise<void>;

  exibirCancelar?: boolean;
  onCancelar?: () => void | Promise<void>;

  acaoEmAndamento?:
    | "baixar"
    | "imprimir"
    | "cancelar"
    | null;
}

export function AcoesVendaFooter({
  onBaixar,
  onImprimir,
  exibirCancelar = false,
  onCancelar,
  acaoEmAndamento = null,
}: AcoesVendaFooterProps) {
  const processando =
    acaoEmAndamento !== null;

  return (
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void onBaixar()}
          disabled={processando}
          aria-label="Baixar comprovante"
          title="Baixar comprovante"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {acaoEmAndamento === "baixar" ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Download size={18} />
          )}
        </button>

        <button
          type="button"
          onClick={() => void onImprimir()}
          disabled={processando}
          aria-label="Imprimir comprovante"
          title="Imprimir comprovante"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {acaoEmAndamento === "imprimir" ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Printer size={18} />
          )}
        </button>
      </div>

      {exibirCancelar && onCancelar && (
        <button
          type="button"
          onClick={() =>
            void onCancelar()
          }
          disabled={processando}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/30"
        >
          {acaoEmAndamento ===
          "cancelar" ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Trash2 size={17} />
          )}

          {acaoEmAndamento ===
          "cancelar"
            ? "Cancelando..."
            : "Cancelar venda"}
        </button>
      )}
    </div>
  );
}