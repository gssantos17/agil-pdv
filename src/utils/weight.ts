export function converterPesoParaNumero(
  valor: string
): number {
  const apenasNumeros = valor.replace(/\D/g, "");

  if (!apenasNumeros) {
    return 0;
  }

  return Number(apenasNumeros) / 1000;
}
