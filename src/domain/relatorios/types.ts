export interface RelatorioVendas {
  dataInicio: string;
  dataFim: string;
  resumo: {
    quantidadeVendas: number;
    quantidadeCanceladas: number;
    faturamentoTotal: number;
    ticketMedio: number;
  };
  formasPagamento: {
    formaPagamento: number;
    descricao: string;
    quantidadePagamentos: number;
    valorTotal: number;
  }[];
  produtosMaisVendidos: {
    produtoId: number;
    nomeProduto: string;
    quantidadeVendida: number;
    valorVendido: number;
  }[];
  vendasPorDia: {
    data: string;
    quantidadeVendas: number;
    faturamento: number;
  }[];
}

export interface VendaAnaliticaRelatorio {
  id: number;
  numeroSequencial: number;
  dataHora: string;
  nomeOperador: string;
  nomeCliente: string;
  enderecoEntrega: string | null;
  total: number;
  status: number;
  pagamentos: string;
}

export interface RelatorioFluxoFinanceiro {
  dataInicio: string;
  dataFim: string;
  resumo: {
    totalEntradas: number;
    totalSaidas: number;
    saldoPeriodo: number;
    quantidadeEntradas: number;
    quantidadeSaidas: number;
  };
  porDia: {
    data: string;
    entradas: number;
    saidas: number;
    saldo: number;
  }[];
  porCategoria: {
    categoria: string;
    tipo: string;
    quantidade: number;
    valor: number;
  }[];
}

export interface MovimentoFluxoRelatorio {
  id: string;
  dataHora: string;
  tipo: string;
  descricao: string;
  categoria: string;
  origem: string;
  entrada: number;
  saida: number;
}

export interface RelatorioContasFinanceiras {
  dataInicio: string;
  dataFim: string;
  resumo: {
    totalReceberVencimentos: number;
    totalRecebidoNoPeriodo: number;
    totalPagarVencimentos: number;
    totalPagoNoPeriodo: number;
    saldoReceberAberto: number;
    saldoPagarAberto: number;
    receberVencido: number;
    pagarVencido: number;
  };
  contas: {
    itens: {
      id: string;
      tipo: string;
      descricao: string;
      nomeRelacionado: string;
      valorPrevisto: number;
      valorRealizado: number;
      saldoAberto: number;
      dataVencimento: string;
      dataUltimaMovimentacao: string | null;
      status: number;
    }[];
    paginaAtual: number;
    totalPaginas: number;
    tamanhoPagina: number;
    totalRegistros: number;
    temPaginaAnterior: boolean;
    temProximaPagina: boolean;
  };
}
