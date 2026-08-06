import {
  BadgePercent,
  CircleHelp,
  Keyboard,
  Search,
  UserRoundSearch,
  WalletCards,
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
    titulo: "Selecionar cliente",
    descricao: "Abre a busca de clientes da venda.",
    icon: UserRoundSearch,
  },
  {
    tecla: "F3",
    titulo: "Aplicar desconto",
    descricao: "Abre o modal de desconto da venda.",
    icon: BadgePercent,
  },
  {
    tecla: "F4",
    titulo: "Pagamento",
    descricao: "Abre as formas de pagamento.",
    icon: WalletCards,
  },
  {
    tecla: "F6",
    titulo: "Buscar produto",
    descricao: "Posiciona o cursor no campo de busca de produtos.",
    icon: Search,
  },
  {
    tecla: "Esc",
    titulo: "Fechar janela",
    descricao: "Fecha o modal atualmente aberto.",
    icon: Keyboard,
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
          className="rounded-lg bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-white"
        >
          Fechar
        </button>
      }
    >
      <div className="space-y-3">
        {atalhos.map((atalho) => {
          const Icon = atalho.icon;

          return (
            <div
              key={atalho.tecla}
              className="flex items-center gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-strong)]">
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

              <kbd className="min-w-14 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-center font-mono text-xs font-semibold text-[var(--text-strong)] shadow-[var(--shadow-sm)]">
                {atalho.tecla}
              </kbd>
            </div>
          );
        })}

        <div className="rounded-lg border border-dashed border-[var(--border)] px-4 py-3 text-xs leading-5 text-[var(--text-muted)]">
          Os atalhos de desconto e pagamento só funcionam quando a
          venda possui itens.
        </div>
      </div>
    </ModalBase>
  );
}