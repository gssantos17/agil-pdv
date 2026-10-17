export function converterMoedaParaNumero(
  valor: string
): number {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return 0;
  }

  return Number(apenasNumeros) / 100;
}