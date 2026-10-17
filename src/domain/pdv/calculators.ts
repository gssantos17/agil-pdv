import {
  FormaPagamento,
  UnidadeMedida,
  type CriarPagamentoRequest,
} from "../../types";

import type { ItemPdv } from "./types";
import type { VoucherAplicacao } from "../../types/voucher";
import type { RegraPrecoPagamento } from "../../types/regra-preco-pagamento";

export function obterPassoQuantidade(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG ? 0.001 : 1;
}

export function obterCasasDecimais(
  unidadeMedida: UnidadeMedida
): number {
  return unidadeMedida === UnidadeMedida.KG ? 3 : 0;
}

export function normalizarQuantidade(
  quantidade: number,
  unidadeMedida: UnidadeMedida
): number {
  return Number(
    quantidade.toFixed(obterCasasDecimais(unidadeMedida))
  );
}

interface ValorDecimal {
  coeficiente: bigint;
  escala: number;
}

function decomporDecimal(valor: number): ValorDecimal {
  if (!Number.isFinite(valor)) {
    throw new Error("O valor monetário deve ser finito.");
  }

  const [mantissa, expoenteTexto] = valor
    .toString()
    .toLowerCase()
    .split("e");
  const expoente = Number(expoenteTexto ?? 0);
  const [inteiro, fracao = ""] = mantissa.split(".");
  const sinal = inteiro.startsWith("-") ? -1n : 1n;
  const escala = fracao.length - expoente;
  const coeficiente =
    sinal *
    BigInt(`${inteiro.replace("-", "")}${fracao}`);

  if (escala < 0) {
    return {
      coeficiente: coeficiente * 10n ** BigInt(-escala),
      escala: 0,
    };
  }

  return {
    coeficiente,
    escala,
  };
}

function arredondarParaPar(
  numerador: bigint,
  denominador: bigint
): bigint {
  // Matches the default MidpointRounding.ToEven used by .NET Math.Round(decimal, 2).
  const sinal = numerador < 0n ? -1n : 1n;
  const absoluto = numerador < 0n ? -numerador : numerador;
  const quociente = absoluto / denominador;
  const resto = absoluto % denominador;
  const empate = resto * 2n === denominador;
  const arredondarAcima =
    resto * 2n > denominador ||
    (empate && quociente % 2n !== 0n);

  return sinal * (quociente + (arredondarAcima ? 1n : 0n));
}

function multiplicarParaCentavos(
  primeiroValor: number,
  segundoValor: number
): number {
  const primeiro = decomporDecimal(primeiroValor);
  const segundo = decomporDecimal(segundoValor);
  const denominador =
    10n ** BigInt(primeiro.escala + segundo.escala);
  const numerador =
    primeiro.coeficiente *
    segundo.coeficiente *
    100n;

  return Number(
    arredondarParaPar(numerador, denominador)
  );
}

export function paraCentavos(valor: number): number {
  const decimal = decomporDecimal(valor);
  const denominador = 10n ** BigInt(decimal.escala);

  return Number(
    arredondarParaPar(
      decimal.coeficiente * 100n,
      denominador
    )
  );
}

export function deCentavos(valor: number): number {
  return valor / 100;
}

export function calcularSubtotalItem(
  item: Pick<ItemPdv, "precoUnitario" | "quantidade">
): number {
  return deCentavos(
    multiplicarParaCentavos(
      item.precoUnitario,
      item.quantidade
    )
  );
}

export function calcularSubtotal(
  itens: Array<Pick<ItemPdv, "precoUnitario" | "quantidade">>
): number {
  const totalEmCentavos = itens.reduce(
    (total, item) =>
      total +
      multiplicarParaCentavos(
        item.precoUnitario,
        item.quantidade
      ),
    0
  );

  return deCentavos(totalEmCentavos);
}

export function calcularDescontoVoucher(
  itens: ItemPdv[],
  voucher: VoucherAplicacao | null
): number {
  if (!voucher) return 0;

  const subtotalElegivel = calcularSubtotal(
    itens.filter((item) => voucher.categoriaId === null || item.categoriaId === voucher.categoriaId)
  );
  const subtotalCentavos = paraCentavos(subtotalElegivel);
  const percentualEmCentavos = Math.round(voucher.percentual * 100);
  const descontoCentavos = Math.floor(
    (subtotalCentavos * percentualEmCentavos + 5000) / 10000
  );

  return deCentavos(descontoCentavos);
}

export function calcularTotalPago(
  pagamentos: Array<Pick<CriarPagamentoRequest, "valor">>
): number {
  const totalEmCentavos = pagamentos.reduce(
    (total, pagamento) =>
      total + paraCentavos(pagamento.valor),
    0
  );

  return deCentavos(totalEmCentavos);
}

export function calcularAcrescimosPagamento(
  pagamentos: Array<Pick<CriarPagamentoRequest, "formaPagamento" | "valor">>,
  regras: RegraPrecoPagamento[],
): number {
  const porForma = new Map(regras.filter((regra) => regra.ativo).map((regra) => [regra.formaPagamento, regra.percentualAcrescimo]));
  const centavos = pagamentos.reduce((total, pagamento) => {
    const percentual = porForma.get(pagamento.formaPagamento) ?? 0;
    return total + Math.round(paraCentavos(pagamento.valor) * percentual / 100);
  }, 0);
  return deCentavos(centavos);
}

export function calcularValorComAcrescimoPagamento(
  pagamento: Pick<CriarPagamentoRequest, "formaPagamento" | "valor">,
  regras: RegraPrecoPagamento[],
): number {
  return deCentavos(paraCentavos(pagamento.valor) + paraCentavos(calcularAcrescimosPagamento([pagamento], regras)));
}

export function limitarDescontoAoSubtotal(
  desconto: number,
  itens: Array<Pick<ItemPdv, "precoUnitario" | "quantidade">>
): number {
  return deCentavos(
    Math.min(
      paraCentavos(desconto),
      paraCentavos(calcularSubtotal(itens))
    )
  );
}

export function ajustarPagamentosAoTotal(
  pagamentos: CriarPagamentoRequest[],
  totalVenda: number
): CriarPagamentoRequest[] {
  const totalEmCentavos = paraCentavos(totalVenda);
  const somaPagamentosEmCentavos = pagamentos.reduce(
    (total, pagamento) =>
      total + paraCentavos(pagamento.valor),
    0
  );
  const excedenteEmCentavos =
    somaPagamentosEmCentavos - totalEmCentavos;

  if (excedenteEmCentavos <= 0) {
    return pagamentos.map((pagamento) => ({
      ...pagamento,
      valor: deCentavos(paraCentavos(pagamento.valor)),
    }));
  }

  const pagamentoEmDinheiro = pagamentos.find(
    (pagamento) =>
      pagamento.formaPagamento === FormaPagamento.Dinheiro
  );
  const dinheiroEmCentavos = pagamentoEmDinheiro
    ? paraCentavos(pagamentoEmDinheiro.valor)
    : 0;

  if (dinheiroEmCentavos < excedenteEmCentavos) {
    throw new Error(
      "A soma dos pagamentos excede o total da venda. Revise os valores informados."
    );
  }

  const dinheiroAplicadoEmCentavos =
    dinheiroEmCentavos - excedenteEmCentavos;

  return pagamentos
    .map((pagamento) => {
      if (
        pagamento.formaPagamento !== FormaPagamento.Dinheiro
      ) {
        return {
          ...pagamento,
          valor: deCentavos(paraCentavos(pagamento.valor)),
        };
      }

      return {
        ...pagamento,
        valor: deCentavos(dinheiroAplicadoEmCentavos),
      };
    })
    .filter((pagamento) => pagamento.valor > 0);
}
