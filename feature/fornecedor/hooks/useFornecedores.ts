import {
  Building2,
  ShieldCheck,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { fornecedorService } from "../../../services/fornecedorService";

import type { Fornecedor } from "../../../types";

const ITENS_POR_PAGINA = 10;

export function useFornecedores() {
  const [busca, setBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [fornecedoresFiltrados, setFornecedoresFiltrados] = useState<Fornecedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState<Fornecedor | null>(null);

  useEffect(() => {
    async function carregarFornecedores() {
      try {
        setLoading(true);

        const resultado = await fornecedorService.listar();

        const filtrados = (resultado ?? []).filter((fornecedor) => {
          const textoBusca = busca.trim().toLowerCase();

          if (!textoBusca) {
            return true;
          }

          return [
            fornecedor.nomeFantasia,
            fornecedor.razaoSocial,
            fornecedor.contatoVendedor ?? "",
            fornecedor.telefone ?? "",
            fornecedor.cnpj ?? "",
          ]
            .join(" ")
            .toLowerCase()
            .includes(textoBusca);
        });

        setFornecedoresFiltrados(filtrados);
        setTotalRegistros(filtrados.length);

        const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
        const fim = inicio + ITENS_POR_PAGINA;

        setFornecedores(filtrados.slice(inicio, fim));
      } catch (error) {
        console.error("Erro ao carregar fornecedores:", error);
        toast.error("Não foi possível carregar os fornecedores.");
        setFornecedores([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarFornecedores();
  }, [busca, paginaAtual]);

  const resumo = useMemo(() => {
    const comContato = fornecedoresFiltrados.filter(
      (fornecedor) => Boolean(fornecedor.contatoVendedor || fornecedor.telefone)
    ).length;

    return {
      total: totalRegistros,
      comContato,
    };
  }, [fornecedoresFiltrados, totalRegistros]);

  const summaryCards = useMemo(
    () => [
      {
        label: "Total",
        value: resumo.total,
        hint: "Fornecedores cadastrados",
        icon: Building2,
        tone: "default" as const,
      },
      {
        label: "Com contato",
        value: resumo.comContato,
        hint: "Com vendedor ou telefone",
        icon: ShieldCheck,
        tone: "emerald" as const,
      },
    ],
    [resumo]
  );

  function limparFiltros() {
    setBusca("");
    setPaginaAtual(1);
  }

  function handleFornecedorCadastrado(fornecedor: Fornecedor) {
    setModalNovoAberto(false);
    setPaginaAtual(1);
    setFornecedoresFiltrados((itensAtuais) => [fornecedor, ...itensAtuais]);
    setTotalRegistros((valorAtual) => valorAtual + 1);
    setFornecedores((itensAtuais) => [fornecedor, ...itensAtuais].slice(0, ITENS_POR_PAGINA));
    toast.success("Fornecedor cadastrado com sucesso.");
  }

  function handleFornecedorAtualizado(fornecedorAtualizado: Fornecedor) {
    setFornecedoresFiltrados((itensAtuais) =>
      itensAtuais.map((fornecedor) =>
        fornecedor.id === fornecedorAtualizado.id ? fornecedorAtualizado : fornecedor
      )
    );
    setFornecedores((itensAtuais) =>
      itensAtuais.map((fornecedor) =>
        fornecedor.id === fornecedorAtualizado.id ? fornecedorAtualizado : fornecedor
      )
    );
    setFornecedorSelecionado(null);
    toast.success("Fornecedor atualizado com sucesso.");
  }

  return {
    busca,
    setBusca,
    paginaAtual,
    setPaginaAtual,
    fornecedores,
    fornecedoresFiltrados,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    fornecedorSelecionado,
    setFornecedorSelecionado,
    resumo,
    summaryCards,
    limparFiltros,
    handleFornecedorCadastrado,
    handleFornecedorAtualizado,
    itensPorPagina: ITENS_POR_PAGINA,
  };
}
