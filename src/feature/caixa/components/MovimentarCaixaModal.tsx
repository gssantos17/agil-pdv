import {
  ArrowDownToLine,
  ArrowUpFromLine,
  type LucideIcon,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import {
  CurrencyInput,
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";

import { ModalBase } from "../../../components/ModalBase";

import {
  FormaPagamento,
  TipoMovimentacaoCaixa,
  type MovimentarCaixaRequest,
} from "../../../types";

import { useCaixaStore } from "../store/caixa-store";

import { ConfirmarMovimentacaoCaixaModal } from "./ConfirmarMovimentacaoCaixaModal";

interface MovimentarCaixaModalProps {
  aberto: boolean;
  onClose: () => void;
}

interface OpcaoMovimentacao {
  tipo: TipoMovimentacaoCaixa;
  titulo: string;
  descricao: string;
  icon: LucideIcon;
}

const opcoes: OpcaoMovimentacao[] = [
  {
    tipo: TipoMovimentacaoCaixa.Sangria,
    titulo: "Sangria",
    descricao:
      "Registrar uma retirada de dinheiro do caixa.",
    icon: ArrowUpFromLine,
  },
  {
    tipo: TipoMovimentacaoCaixa.Suprimento,
    titulo: "Suprimento",
    descricao:
      "Registrar uma entrada adicional de dinheiro.",
    icon: ArrowDownToLine,
  },
];

export function MovimentarCaixaModal({
  aberto,
  onClose,
}: MovimentarCaixaModalProps) {
  const movimentar = useCaixaStore(
    (state) => state.movimentar
  );

  const movimentando = useCaixaStore(
    (state) => state.movimentando
  );

  const inputRef =
    useRef<HTMLInputElement>(null);

  const [
    tipo,
    setTipo,
  ] =
    useState<TipoMovimentacaoCaixa | null>(
      null
    );

  const [
    valor,
    setValor,
  ] = useState("");

  const [
    observacao,
    setObservacao,
  ] = useState("");

  const [
    erro,
    setErro,
  ] = useState<string | null>(null);

  const [
    movimentacaoPendente,
    setMovimentacaoPendente,
  ] =
    useState<MovimentarCaixaRequest | null>(
      null
    );

  const [
    confirmacaoAberta,
    setConfirmacaoAberta,
  ] = useState(false);

  useEffect(() => {
    if (!aberto || confirmacaoAberta) {
      return;
    }

    const timeout =
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [
    aberto,
    confirmacaoAberta,
  ]);

  function limparFormulario() {
    setTipo(null);
    setValor("");
    setObservacao("");
    setErro(null);
    setMovimentacaoPendente(null);
    setConfirmacaoAberta(false);
  }

  function handleClose() {
    if (movimentando) {
      return;
    }

    limparFormulario();
    onClose();
  }

  function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    if (tipo === null) {
      setErro(
        "Selecione o tipo de movimentação."
      );

      return;
    }

    const valorNumerico =
      converterMoedaParaNumero(valor);

    if (
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      setErro(
        "Informe um valor maior que zero."
      );

      return;
    }

    const request: MovimentarCaixaRequest = {
      tipo,
      valor: valorNumerico,
      formaPagamento:
        FormaPagamento.Dinheiro,
      observacao:
        observacao.trim() || null,
    };

    setErro(null);
    setMovimentacaoPendente(request);
    setConfirmacaoAberta(true);
  }

  function handleVoltarConfirmacao() {
    if (movimentando) {
      return;
    }

    setConfirmacaoAberta(false);
  }

  async function handleConfirmar() {
    if (
      !movimentacaoPendente ||
      movimentando
    ) {
      return;
    }

    try {
      await movimentar(
        movimentacaoPendente
      );

      const mensagem =
        movimentacaoPendente.tipo ===
        TipoMovimentacaoCaixa.Sangria
          ? "Sangria registrada com sucesso."
          : "Suprimento registrado com sucesso.";

      toast.success(mensagem);

      limparFormulario();
      onClose();
    } catch (error) {
      console.error(
        "Erro ao movimentar caixa:",
        error
      );

      toast.error(
        "Não foi possível registrar a movimentação."
      );
    }
  }

  return (
    <>
      <ModalBase
        aberto={
          aberto &&
          !confirmacaoAberta
        }
        onClose={handleClose}
        bloqueado={movimentando}
        largura="md"
        titulo="Movimentar caixa"
        descricao="Registre uma entrada ou retirada manual de dinheiro."
        icon={ArrowDownToLine}
        footer={
          <>
            <button
              type="button"
              onClick={handleClose}
              disabled={movimentando}
              className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>

            <button
              type="submit"
              form="form-movimentar-caixa"
              disabled={tipo === null}
              className="inline-flex min-w-32 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
            >
              Continuar
            </button>
          </>
        }
      >
        <form
          id="form-movimentar-caixa"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--text-strong)]">
              Tipo de movimentação
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {opcoes.map((opcao) => {
                const Icon = opcao.icon;

                const selecionada =
                  tipo === opcao.tipo;

                const sangria =
                  opcao.tipo ===
                  TipoMovimentacaoCaixa.Sangria;

                return (
                  <button
                    key={opcao.tipo}
                    type="button"
                    onClick={() => {
                      setTipo(opcao.tipo);
                      setErro(null);
                    }}
                    disabled={movimentando}
                    className={[
                      "rounded-xl border p-4 text-left transition",
                      "disabled:cursor-not-allowed disabled:opacity-60",
                      selecionada && sangria
                        ? "border-red-300 bg-red-50 dark:border-red-900/70 dark:bg-red-950/30"
                        : "",
                      selecionada && !sangria
                        ? "border-emerald-300 bg-emerald-50 dark:border-emerald-900/70 dark:bg-emerald-950/30"
                        : "",
                      !selecionada
                        ? "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]"
                        : "",
                    ].join(" ")}
                  >
                    <div
                      className={[
                        "flex h-10 w-10 items-center justify-center rounded-lg",
                        selecionada && sangria
                          ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                          : "",
                        selecionada && !sangria
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                          : "",
                        !selecionada
                          ? "bg-[var(--surface-secondary)] text-[var(--text-strong)]"
                          : "",
                      ].join(" ")}
                    >
                      <Icon size={19} />
                    </div>

                    <strong className="mt-3 block text-sm font-semibold text-[var(--text-strong)]">
                      {opcao.titulo}
                    </strong>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                      {opcao.descricao}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="valorMovimentacao"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Valor
            </label>

            <CurrencyInput
              ref={inputRef}
              id="valorMovimentacao"
              name="valorMovimentacao"
              value={valor}
              onChange={(novoValor) => {
                setValor(novoValor);

                if (erro) {
                  setErro(null);
                }
              }}
              placeholder="0,00"
              autoComplete="off"
              disabled={movimentando}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="observacaoMovimentacao"
                className="text-sm font-semibold text-[var(--text-strong)]"
              >
                Observação
              </label>

              <span className="text-xs text-[var(--text-muted)]">
                {observacao.length}/250
              </span>
            </div>

            <textarea
              id="observacaoMovimentacao"
              name="observacaoMovimentacao"
              value={observacao}
              onChange={(event) =>
                setObservacao(
                  event.target.value
                )
              }
              maxLength={250}
              rows={3}
              disabled={movimentando}
              placeholder="Informe o motivo da movimentação..."
              className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs leading-5 text-[var(--text-muted)]">
              Sangrias e suprimentos são
              registrados como movimentações
              em dinheiro no caixa atual.
            </p>
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
            >
              {erro}
            </div>
          )}
        </form>
      </ModalBase>

      <ConfirmarMovimentacaoCaixaModal
        aberto={
          aberto &&
          confirmacaoAberta
        }
        movimentacao={
          movimentacaoPendente
        }
        carregando={movimentando}
        onVoltar={
          handleVoltarConfirmacao
        }
        onConfirmar={
          handleConfirmar
        }
      />
    </>
  );
}