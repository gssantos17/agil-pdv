import axios from "axios";

import { api } from "./api";

import type {
  AlterarStatusProdutoRequest,
  ApiResponse,
  AtualizarProdutoRequest,
  CriarProdutoRequest,
  EntradaEstoqueRequest,
  ListarProdutosParams,
  Produto,
  ProdutoPdv,
  ProdutosPaginados,
  SaidaEstoqueRequest,
  ApiResponsePaginadaComResumo,
  ProdutoResumo,
} from "../types";

import {
  validarMovimentacaoEstoque,
  validarProdutoProduto,
} from "../domain/produto/validators";

export const produtoService = {
  async cadastrar(request: CriarProdutoRequest): Promise<Produto> {
    validarProdutoProduto(request);

    try {
      const { data } = await api.post<ApiResponse<Produto>>(
        "/Produtos",
        request
      );

      return data.dados;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const mensagem =
          typeof error.response?.data?.mensagem === "string"
            ? error.response.data.mensagem
            : "Não foi possível cadastrar o produto.";

        throw new Error(mensagem, { cause: error });
      }

      throw error;
    }
  },

  async listar(
    params: ListarProdutosParams = {}
  ): Promise<ProdutosPaginados> {
    const { data } = await api.get<
      ApiResponsePaginadaComResumo<Produto, ProdutoResumo>
    >("/Produtos", {
      params: {
        Nome: params.nome,
        CategoriaId: params.categoriaId,
        Ativo: params.ativo,
        Pagina: params.pagina,
        Limite: params.limite,
        OrdenarPor: params.ordenarPor,
        Ascendente: params.ascendente,
      },
    });

    const { paginacao, resumo } = data.dados;

    return {
      dados: paginacao.itens,
      paginaAtual: paginacao.paginaAtual,
      totalPaginas: paginacao.totalPaginas,
      tamanhoPagina: paginacao.tamanhoPagina,
      totalRegistros: paginacao.totalRegistros,
      temPaginaAnterior: paginacao.temPaginaAnterior,
      temProximaPagina: paginacao.temProximaPagina,
      resumo,
    };
  },

  async buscarPorId(id: number): Promise<Produto> {
    const { data } = await api.get<ApiResponse<Produto>>(
      `/Produtos/${id}`
    );

    return data.dados;
  },

  async atualizar(
    id: number,
    request: AtualizarProdutoRequest
  ): Promise<void> {
    await api.put(`/Produtos/${id}`, request);
  },

  async buscarPorCodigoBarras(
    codigoBarras: string
  ): Promise<Produto | null> {
    const codigo = encodeURIComponent(codigoBarras.trim());

    try {
      const { data } = await api.get<ApiResponse<Produto>>(
        `/Produtos/codigo-barras/${codigo}`
      );

      return data.dados ?? null;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }

      throw error;
    }
  },

  async buscarPorNome(termo: string): Promise<Produto[]> {
    const { data } = await api.get<ApiResponse<Produto[]>>(
      "/Produtos/buscar",
      {
        params: {
          termo,
        },
      }
    );

    return data.dados;
  },

  async buscarParaPdv(termo: string): Promise<ProdutoPdv[]> {
    const { data } = await api.get<ApiResponse<ProdutoPdv[]>>(
      "/Produtos/pdv",
      {
        params: {
          termo,
        },
      }
    );

    return data.dados;
  },

  async alterarStatus(
    id: number,
    request: AlterarStatusProdutoRequest
  ): Promise<void> {
    await api.patch(`/Produtos/${id}/status`, request);
  },

  async registrarEntradaEstoque(
    id: number,
    request: EntradaEstoqueRequest
  ): Promise<Produto> {
    validarMovimentacaoEstoque(request.quantidade);

    const { data } = await api.post<ApiResponse<Produto>>(
      `/Produtos/${id}/estoque/entrada`,
      request
    );

    return data.dados;
  },

  async registrarSaidaEstoque(
    id: number,
    request: SaidaEstoqueRequest,
    estoqueDisponivel?: number
  ): Promise<Produto> {
    validarMovimentacaoEstoque(request.quantidade, estoqueDisponivel);

    const { data } = await api.post<ApiResponse<Produto>>(
      `/Produtos/${id}/estoque/saida`,
      request
    );

    return data.dados;
  },
};