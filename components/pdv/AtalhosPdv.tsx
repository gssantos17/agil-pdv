interface AtalhosPdvProps {
  onBuscar: () => void;
  onDesconto: () => void;
  onCliente: () => void;
  onRemover: () => void;
  onPagar: () => void;
  onAjuda: () => void;
  descontoDesabilitado: boolean;
  removerDesabilitado: boolean;
  pagarDesabilitado: boolean;
}

const atalhos = [
  { tecla: "F2", descricao: "Buscar" },
  { tecla: "F4", descricao: "Desconto" },
  { tecla: "F5", descricao: "Cliente" },
  { tecla: "F8", descricao: "Remover" },
  { tecla: "F10", descricao: "Pagar" },
  { tecla: "F1", descricao: "Ajuda" },
];

export function AtalhosPdv({
  onBuscar,
  onDesconto,
  onCliente,
  onRemover,
  onPagar,
  onAjuda,
  descontoDesabilitado,
  removerDesabilitado,
  pagarDesabilitado,
}: AtalhosPdvProps) {
  const acoes = {
    F2: onBuscar,
    F4: onDesconto,
    F5: onCliente,
    F8: onRemover,
    F10: onPagar,
    F1: onAjuda,
  };

  const desabilitados = {
    F4: descontoDesabilitado,
    F8: removerDesabilitado,
    F10: pagarDesabilitado,
  };

  return (
    <footer className="mt-4 flex shrink-0 items-center justify-center gap-6 border-t border-[var(--border)] px-4 py-2.5">
      {atalhos.map((atalho) => {
        const desabilitado =
          desabilitados[
            atalho.tecla as keyof typeof desabilitados
          ] ?? false;

        return (
          <button
            key={atalho.tecla}
            type="button"
            onClick={
              acoes[
                atalho.tecla as keyof typeof acoes
              ]
            }
            disabled={desabilitado}
            className={[
              "text-xs transition",
              "text-[var(--text-muted)]",
              "hover:text-[var(--text-strong)]",
              "disabled:cursor-not-allowed disabled:opacity-40",
              atalho.tecla === "F10"
                ? "font-semibold text-[var(--text-strong)]"
                : "",
            ].join(" ")}
          >
            <kbd className="mr-1.5 rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono font-semibold">
              {atalho.tecla}
            </kbd>

            {atalho.descricao}
          </button>
        );
      })}
    </footer>
  );
}