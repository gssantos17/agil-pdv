import {
  BadgeDollarSign,
  Building2,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { clienteService } from "../../../services/clienteService";

import type { Cliente } from "../../../types";

const ITENS_POR_PAGINA = 10;

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function useClientes() {
  const [busca, setBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null);
  const [clienteResumo, setClienteResumo] = useState<Cliente | null>(null);
  const [mostrarMovimentacoes, setMostrarMovimentacoes] = useState<Cliente | null>(null);
  const [movimentacaoCliente, setMovimentacaoCliente] = useState<Cliente | null>(null);

  useEffect(() => {
    async function carregarClientes() {
      const termoBusca = busca.trim();

      try {
        setLoading(true);

        if (!termoBusca) {
          const response = await clienteService.listar({
            pagina: paginaAtual,
            limite: ITENS_POR_PAGINA,
          });

          setClientesFiltrados(response.dados);
          setTotalRegistros(response.totalRegistros);
          setClientes(response.dados);
        } else {
          const resultado = await clienteService.buscar(termoBusca);

          const filtrados = (resultado ?? []).filter((cliente) => {
            const textoBusca = termoBusca.toLowerCase();

            return [
              cliente.nome,
              cliente.apelido ?? "",
              cliente.telefone ?? "",
              cliente.cpfCnpj ?? "",
            ]
              .join(" ")
              .toLowerCase()
              .includes(textoBusca);
          });

          setClientesFiltrados(filtrados);
          setTotalRegistros(filtrados.length);

          const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
          const fim = inicio + ITENS_POR_PAGINA;

          setClientes(filtrados.slice(inicio, fim));
        }
      } catch (error) {
        console.error("Erro ao carregar clientes:", error);
        toast.error("Não foi possível carregar os clientes.");
        setClientes([]);
        setClientesFiltrados([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarClientes();
  }, [busca, paginaAtual]);

  const resumo = useMemo(() => {
    const comCredito = clientesFiltrados.filter(
      (cliente) => cliente.limiteCredito > 0
    ).length;

    const saldoDevedor = clientesFiltrados.reduce(
      (total, cliente) => total + cliente.saldoDevedor,
      0
    );

    const saldoDisponivel = clientesFiltrados.reduce(
      (total, cliente) => total + cliente.saldoDisponivel,
      0
    );

    return {
      total: totalRegistros,
      comCredito,
      saldoDevedor,
      saldoDisponivel,
    };
  }, [clientesFiltrados, totalRegistros]);

  const summaryCards = useMemo(
    () => [
      {
        label: "Total",
        value: resumo.total,
        hint: "Clientes cadastrados",
        icon: UserRound,
        tone: "default" as const,
      },
      {
        label: "Com crédito",
        value: resumo.comCredito,
        hint: "Com limite liberado",
        icon: BadgeDollarSign,
        tone: "emerald" as const,
      },
      {
        label: "Saldo em aberto",
        value: formatadorMoeda.format(resumo.saldoDevedor),
        hint: "Total em aberto",
        icon: Building2,
        tone: "amber" as const,
      },
    ],
    [resumo]
  );

  function limparFiltros() {
    setBusca("");
    setPaginaAtual(1);
  }

  function handleClienteCadastrado(cliente: Cliente) {
    setModalNovoAberto(false);
    setPaginaAtual(1);
    setClientesFiltrados((itensAtuais) => [cliente, ...itensAtuais]);
    setTotalRegistros((valorAtual) => valorAtual + 1);
    setClientes((itensAtuais) => [cliente, ...itensAtuais].slice(0, ITENS_POR_PAGINA));
    toast.success("Cliente cadastrado com sucesso.");
  }

  function handleClienteAtualizado(clienteAtualizado: Cliente) {
    setClientesFiltrados((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClientes((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClienteSelecionado(null);
    toast.success("Cliente atualizado com sucesso.");
  }

  function handleMovimentacaoCliente(clienteAtualizado: Cliente) {
    setClientesFiltrados((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClientes((itensAtuais) =>
      itensAtuais.map((cliente) =>
        cliente.id === clienteAtualizado.id ? clienteAtualizado : cliente
      )
    );
    setClienteResumo(clienteAtualizado);
    setMovimentacaoCliente(null);
    toast.success("Saldo atualizado com sucesso.");
  }

  return {
    busca,
    setBusca,
    paginaAtual,
    setPaginaAtual,
    clientes,
    clientesFiltrados,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    clienteSelecionado,
    setClienteSelecionado,
    clienteResumo,
    setClienteResumo,
    mostrarMovimentacoes,
    setMostrarMovimentacoes,
    movimentacaoCliente,
    setMovimentacaoCliente,
    resumo,
    summaryCards,
    limparFiltros,
    handleClienteCadastrado,
    handleClienteAtualizado,
    handleMovimentacaoCliente,
    itensPorPagina: ITENS_POR_PAGINA,
  };
}
