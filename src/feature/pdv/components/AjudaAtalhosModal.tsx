import {
  BadgePercent,
  CircleHelp,
  Keyboard,
  PackageSearch,
  UserRoundSearch,
  WalletCards,
  X,
} from "lucide-react";

import { ModalBase } from "../../../components/ModalBase";

interface AjudaAtalhosModalProps {
  aberto: boolean;
  onClose: () => void;
}

interface AtalhoAjuda {
  tecla: string;
  titulo: string;
  descricao: string;
  icon: typeof Keyboard;
}

const atalhos: AtalhoAjuda[] = [
  {
    tecla: "F1",
    titulo: "Ajuda",
    descricao: "Abre esta relação de atalhos.",
    icon: CircleHelp,
  },
  {
    tecla: "F2",
    titulo: "Buscar produto",
    descricao:
      "Posiciona o cursor no campo de busca de produtos.",
    icon: PackageSearch,
  },
  {
    tecla: "F4",
    titulo: "Aplicar desconto",
    descricao:
      "Abre o modal para aplicar ou alterar o desconto da venda.",
    icon: BadgePercent,
  },
  {
    tecla: "F5",
    titulo: "Selecionar cliente",
    descricao:
      "Abre a busca de clientes para identificar o cliente da venda.",
    icon: UserRoundSearch,
  },
  {
    tecla: "F8",
    titulo: "Remover item",
    descricao:
      "Remove o item atualmente selecionado na venda.",
    icon: X,
  },
  {
    tecla: "F10",
    titulo: "Pagamento",
    descricao:
      "Abre as formas de pagamento para finalizar a venda.",
    icon: WalletCards,
  },
];

export function AjudaAtalhosModal({
  aberto,
  onClose,
}: AjudaAtalhosModalProps) {
  return (
    <ModalBase
      aberto={aberto}
      onClose={onClose}
      largura="lg"
      titulo="Atalhos do PDV"
      descricao="Use o teclado para executar as principais operações com mais rapidez."
      icon={Keyboard}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
        >
          Fechar
        </button>
      }
    >
      <div className="space-y-4">
        <div className="overflow-hidden rounded-lg border border-[var(--border)]">
          <div className="divide-y divide-[var(--border)]">
            {atalhos.map((atalho) => {
              const Icon = atalho.icon;

              return (
                <div
                  key={atalho.tecla}
                  className="flex items-center gap-4 px-4 py-4 transition hover:bg-[var(--surface-secondary)]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--text-strong)]">
                      {atalho.titulo}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                      {atalho.descricao}
                    </p>
                  </div>

                  <kbd className="min-w-14 shrink-0 rounded-md border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-3 py-1.5 text-center font-mono text-xs font-semibold text-[var(--text-strong)] shadow-[var(--shadow-sm)]">
                    {atalho.tecla}
                  </kbd>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-dashed border-[var(--border)] px-4 py-3">
          <CircleHelp
            size={17}
            className="mt-0.5 shrink-0 text-[var(--text-muted)]"
          />

          <p className="text-xs leading-5 text-[var(--text-muted)]">
            Os atalhos F4, F8 e F10 só ficam disponíveis
            quando a venda possui itens.
          </p>
        </div>
      </div>
    </ModalBase>
  );
}