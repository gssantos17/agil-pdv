import {
  LoaderCircle,
  UserRoundPlus,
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

interface NovoClienteModalProps {
  aberto: boolean;
  onClose: () => void;
  onClienteCadastrado: (cliente: Cliente) => void;
}

const limparCpfCnpj = (valor: string) =>
  valor.replace(/\D/g, "").slice(0, 14);

function formatarCpfCnpj(valor: string): string {
  const apenasDigitos = limparCpfCnpj(valor);

  if (apenasDigitos.length <= 11) {
    if (apenasDigitos.length <= 3) {
      return apenasDigitos;
    }

    if (apenasDigitos.length <= 6) {
      return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3)}`;
    }

    if (apenasDigitos.length <= 9) {
      return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3, 6)}.${apenasDigitos.slice(6)}`;
    }

    return `${apenasDigitos.slice(0, 3)}.${apenasDigitos.slice(3, 6)}.${apenasDigitos.slice(6, 9)}-${apenasDigitos.slice(9)}`;
  }

  if (apenasDigitos.length <= 12) {
    return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2, 5)}.${apenasDigitos.slice(5, 8)}/${apenasDigitos.slice(8)}`;
  }

  return `${apenasDigitos.slice(0, 2)}.${apenasDigitos.slice(2, 5)}.${apenasDigitos.slice(5, 8)}/${apenasDigitos.slice(8, 12)}-${apenasDigitos.slice(12)}`;
}

export function NovoClienteModal({
  aberto,
  onClose,
  onClienteCadastrado,
}: NovoClienteModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [apelido, setApelido] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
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
    setTelefone("");
    setCpfCnpj("");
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
    const cpfCnpjNormalizado = limparCpfCnpj(cpfCnpj);
    const limiteCreditoNumerico =
      converterMoedaParaNumero(limiteCredito);

    if (!nomeNormalizado) {
      setErro("Informe o nome do cliente.");
      nomeInputRef.current?.focus();
      return;
    }

    if (
      cpfCnpjNormalizado &&
      cpfCnpjNormalizado.length !== 11 &&
      cpfCnpjNormalizado.length !== 14
    ) {
      setErro("O CPF/CNPJ informado deve conter 11 ou 14 dígitos.");
      return;
    }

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
      const cliente = await clienteService.cadastrar({
        nome: nomeNormalizado,
        apelido: apelidoNormalizado || null,
        telefone: telefone.trim() || null,
        cpfCnpj: cpfCnpjNormalizado || null,
        limiteCredito: limiteCreditoNumerico,
        saldoDevedor: 0,
      });

      limparFormulario();
      onClienteCadastrado(cliente);
      onClose();
    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível cadastrar o cliente."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="lg"
      titulo="Novo cliente"
      descricao="Cadastre os dados essenciais para liberar crédito e acompanhar o relacionamento com o cliente."
      icon={UserRoundPlus}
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
            form="form-cadastro-cliente"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading ? "Salvando..." : "Salvar cliente"}
          </button>
        </>
      }
    >
      <form
        id="form-cadastro-cliente"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {erro && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-300">
            {erro}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="nomeCliente"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Nome
            </label>

            <input
              ref={nomeInputRef}
              id="nomeCliente"
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Nome completo do cliente"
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
              type="text"
              value={apelido}
              onChange={(event) => setApelido(event.target.value)}
              placeholder="Como prefere ser chamado"
              maxLength={100}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="telefoneCliente"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Telefone
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="telefoneCliente"
              type="tel"
              value={telefone}
              onChange={(event) => setTelefone(event.target.value)}
              placeholder="(11) 99999-9999"
              maxLength={20}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cpfCnpjCliente"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              CPF/CNPJ
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="cpfCnpjCliente"
              type="text"
              value={cpfCnpj}
              onChange={(event) =>
                setCpfCnpj(formatarCpfCnpj(event.target.value))
              }
              placeholder="000.000.000-00 ou 00.000.000/0000-00"
              maxLength={18}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text-strong)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="limiteCreditoCliente"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Limite de crédito
            </label>

            <CurrencyInput
              id="limiteCreditoCliente"
              value={limiteCredito}
              onChange={setLimiteCredito}
              placeholder="0,00"
              disabled={loading}
            />
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              R$ 0,00 bloqueia vendas no crediário para este cliente.
            </p>
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
