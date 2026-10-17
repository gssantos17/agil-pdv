import { describe, expect, it } from "vitest";

import {
  ajustarPagamentosAoTotal,
  calcularSubtotal,
  calcularSubtotalItem,
  calcularTotalPago,
  limitarDescontoAoSubtotal,
} from "../../src/domain/pdv/calculators";
import {
  validarDescontoVenda,
  validarFinalizacaoVenda,
  validarPagamentoVenda,
} from "../../src/domain/pdv/rules";
import {
  FormaPagamento,
  UnidadeMedida,
} from "../../src/types";
import type { ItemPdv } from "../../src/domain/pdv/types";

const itens: Array<Pick<ItemPdv, "precoUnitario" | "quantidade">> = [
  { precoUnitario: 6.99, quantidade: 2 },
  { precoUnitario: 1.5, quantidade: 1 },
];

describe("cálculos do PDV", () => {
  it("calcula subtotal de itens com precisão de centavos", () => {
    expect(calcularSubtotalItem(itens[0])).toBe(13.98);
    expect(calcularSubtotal(itens)).toBe(15.48);
  });

  it("aplica arredondamento decimal bancário no valor do item", () => {
    expect(
      calcularSubtotalItem({ precoUnitario: 1.005, quantidade: 1 })
    ).toBe(1);
    expect(
      calcularSubtotalItem({ precoUnitario: 1.015, quantidade: 1 })
    ).toBe(1.02);
  });

  it("limita o desconto ao subtotal e rejeita valores fora do intervalo", () => {
    expect(limitarDescontoAoSubtotal(20, itens)).toBe(15.48);
    expect(() => validarDescontoVenda(-0.01, 15.48)).toThrow();
    expect(() => validarDescontoVenda(15.49, 15.48)).toThrow();
    expect(() => validarDescontoVenda(15.48, 15.48)).not.toThrow();
  });

  it("soma pagamentos e desconta o excedente em dinheiro", () => {
    const pagamentos = [
      { formaPagamento: FormaPagamento.Dinheiro, valor: 20 },
      { formaPagamento: FormaPagamento.Pix, valor: 5 },
    ];

    expect(calcularTotalPago(pagamentos)).toBe(25);
    expect(ajustarPagamentosAoTotal(pagamentos, 22)).toEqual([
      { formaPagamento: FormaPagamento.Dinheiro, valor: 17 },
      { formaPagamento: FormaPagamento.Pix, valor: 5 },
    ]);
  });

  it("rejeita excedente sem pagamento em dinheiro", () => {
    expect(() =>
      ajustarPagamentosAoTotal(
        [{ formaPagamento: FormaPagamento.Pix, valor: 25 }],
        22
      )
    ).toThrow();
  });

  it("valida pagamentos positivos e finitos", () => {
    expect(() =>
      validarPagamentoVenda({
        formaPagamento: FormaPagamento.Dinheiro,
        valor: 0,
      })
    ).toThrow();
    expect(() =>
      validarPagamentoVenda({
        formaPagamento: FormaPagamento.Dinheiro,
        valor: Number.NaN,
      })
    ).toThrow();
    expect(() =>
      validarPagamentoVenda({
        formaPagamento: FormaPagamento.Dinheiro,
        valor: 0.01,
      })
    ).not.toThrow();
  });

  it("não permite finalizar venda sem caixa, itens ou pagamento suficiente", () => {
    const base = {
      autenticado: true,
      caixaAtual: { id: 1 },
      itens: [
        {
          produtoId: 1,
          nome: "Produto",
          codigoBarras: null,
          precoUnitario: 10,
          unidadeMedida: UnidadeMedida.UN,
          quantidade: 1,
          estoqueDisponivel: 5,
        },
      ],
      pagamentos: [
        { formaPagamento: FormaPagamento.Dinheiro, valor: 10 },
      ],
      totalVenda: 10,
      totalPago: 10,
      loading: false,
    };

    expect(validarFinalizacaoVenda(base)).toEqual({ id: 1 });
    expect(() =>
      validarFinalizacaoVenda({ ...base, caixaAtual: null })
    ).toThrow();
    expect(() =>
      validarFinalizacaoVenda({ ...base, itens: [] })
    ).toThrow();
    expect(() =>
      validarFinalizacaoVenda({ ...base, totalPago: 9.99 })
    ).toThrow();
  });
});
