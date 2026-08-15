import {
  LoaderCircle,
  UserRound,
} from "lucide-react";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CurrencyInput,
  converterMoedaParaNumero,
} from "../../../components/CurrencyInput";
import { ModalBase } from "../../../components/ModalBase";
import { clienteService } from "../../../services/clienteService";

import type { Cliente } from "../../../types";

interface EditarClienteModalProps {
  aberto: boolean;
  cliente: Cliente | null;
  onClose: () => void;
  onClienteAtualizado: (cliente: Cliente) => void;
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

export function EditarClienteModal({
  aberto,
  cliente,
  onClose,
  onClienteAtualizado,
}: EditarClienteModalProps) {
  const nomeInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [apelido, setApelido] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [limiteCredito, setLimiteCredito] = useState("");

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto || !cliente) {
      return;
    }

    setNome(cliente.nome ?? "");
    setApelido(cliente.apelido ?? "");
    setTelefone(cliente.telefone ?? "");
    setCpfCnpj(cliente.cpfCnpj ? formatarCpfCnpj(cliente.cpfCnpj) : "");
    setLimiteCredito(
      new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(cliente.limiteCredito)
    );
    setErro(null);

    const timeout = window.setTimeout(() => {
      nomeInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [aberto, cliente]);

  function handleClose() {
    if (loading) {
      return;
    }

    setErro(null);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!cliente) {
      return;
    }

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
      await clienteService.atualizar(cliente.id, {
        nome: nomeNormalizado,
        apelido: apelidoNormalizado || null,
        telefone: telefone.trim() || null,
        cpfCnpj: cpfCnpjNormalizado || null,
        limiteCredito: limiteCreditoNumerico,
      });

      onClienteAtualizado({
        ...cliente,
        nome: nomeNormalizado,
        apelido: apelidoNormalizado || null,
        telefone: telefone.trim() || null,
        cpfCnpj: cpfCnpjNormalizado || null,
        limiteCredito: limiteCreditoNumerico,
      });

      onClose();
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível atualizar o cliente."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!cliente) {
    return null;
  }

  return (
    <ModalBase
      aberto={aberto}
      onClose={handleClose}
      bloqueado={loading}
      largura="lg"
      titulo="Editar cliente"
      descricao="Atualize os dados cadastrais e o limite de crédito do cliente."
      icon={UserRound}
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
            form="form-edicao-cliente"
            disabled={loading}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {loading && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {loading ? "Salvando..." : "Salvar alterações"}
          </button>
        </>
      }
    >
      <form
        id="form-edicao-cliente"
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
              htmlFor="nomeClienteEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Nome
            </label>

            <input
              ref={nomeInputRef}
              id="nomeClienteEditar"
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
              htmlFor="apelidoClienteEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Apelido
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="apelidoClienteEditar"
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
              htmlFor="telefoneClienteEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Telefone
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="telefoneClienteEditar"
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
              htmlFor="cpfCnpjClienteEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              CPF/CNPJ
              <span className="ml-1 font-normal text-[var(--text-muted)]">
                (opcional)
              </span>
            </label>

            <input
              id="cpfCnpjClienteEditar"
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
              htmlFor="limiteCreditoClienteEditar"
              className="mb-2 block text-sm font-semibold text-[var(--text-strong)]"
            >
              Limite de crédito
            </label>

            <CurrencyInput
              id="limiteCreditoClienteEditar"
              value={limiteCredito}
              onChange={setLimiteCredito}
              placeholder="0,00"
              disabled={loading}
            />
          </div>
        </div>
      </form>
    </ModalBase>
  );
}
