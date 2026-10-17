import {
  LoaderCircle,
  UserPlus,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CurrencyInput,
} from "../../../components/CurrencyInput";
import { converterMoedaParaNumero } from "../../../utils/currency";

import { ModalBase } from "../../../components/ModalBase";
import { clienteService } from "../../../services/clienteService";

import type { Cliente } from "../../../types";

interface CadastroRapidoClienteModalProps {
  aberto: boolean;
  onClose: () => void;
  onClienteCadastrado: (cliente: Cliente) => void;
}

export function CadastroRapidoClienteModal({
  aberto,
  onClose,
  onClienteCadastrado,
}: CadastroRapidoClienteModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [apelido, setApelido] = useState("");
  const [limiteCredito, setLimiteCredito] = useState("");

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const timeout = window.setTimeout(() => {
      nomeInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto]);

  function limparFormulario() {
    setNome("");
    setApelido("");
    setLimiteCredito("");
    setErro(null);
  }

  function handleClose() {
    if (loading) {
      return;
    }

    limparFormulario();
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const nomeNormalizado = nome.trim();
    const apelidoNormalizado = apelido.trim();

    if (!nomeNormalizado) {
      setErro("Informe o nome do cliente.");
      nomeInputRef.current?.focus();
      return;
    }

    const limiteCreditoNumerico =
      converterMoedaParaNumero(limiteCredito);

    if (
      !Number.isFinite(limiteCreditoNumerico) ||
      limiteCreditoNumerico < 0
    ) {
      setErro("Informe um limite de crédito válido.");
      return;
    }

    setErro(null);
    setLoading(true);

    try {
      const cliente =
        await clienteService.cadastrarSimplificado({
          nome: nomeNormalizado,
          apelido: apelidoNormalizado || null,
          limiteCredito: limiteCreditoNumerico,
        });

      limparFormulario();
      onClienteCadastrado(cliente);
      onClose();
    } catch {
      setErro("Não foi possível cadastrar o cliente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="md"
      titulo="Cadastro rápido de cliente"
      descricao="Informe os dados essenciais para continuar a venda."
      icon={UserPlus}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="form-cadastro-rapido-cliente"
            disabled={loading}
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading
              ? "Cadastrando..."
              : "Cadastrar e selecionar"}
          </button>
        </>
      }
    >
      <form
        id="form-cadastro-rapido-cliente"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <label
            htmlFor="nomeCliente"
            className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
          >
            Nome
          </label>

          <input
            ref={nomeInputRef}
            id="nomeCliente"
            name="nomeCliente"
            type="text"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            placeholder="Nome completo do cliente"
            autoComplete="name"
            maxLength={150}
            disabled={loading}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="apelidoCliente"
            className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
          >
            Apelido
            <span className="ml-1 font-normal text-[var(--text-muted)]">
              (opcional)
            </span>
          </label>

          <input
            id="apelidoCliente"
            name="apelidoCliente"
            type="text"
            value={apelido}
            onChange={(event) => setApelido(event.target.value)}
            placeholder="Como o cliente é conhecido"
            autoComplete="off"
            maxLength={100}
            disabled={loading}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="limiteCredito"
            className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
          >
            Limite de crédito
          </label>

          <CurrencyInput
            id="limiteCredito"
            name="limiteCredito"
            value={limiteCredito}
            onChange={setLimiteCredito}
            placeholder="0,00"
            autoComplete="off"
            disabled={loading}
          />

          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Deixe em R$ 0,00 quando o cliente não utilizar crédito.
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
  );
}