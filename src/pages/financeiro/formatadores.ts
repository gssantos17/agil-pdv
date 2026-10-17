export const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);

function converterDataLocal(valor: string) {
  const [ano, mes, dia] = valor.slice(0, 10).split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

export const formatarData = (valor: string | null | undefined) => {
  if (!valor) return "—";

  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(
    converterDataLocal(valor),
  );
};

export const obterDiasEmAtraso = (valor: string | null | undefined) => {
  if (!valor) return 0;

  const vencimento = converterDataLocal(valor);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return Math.max(0, Math.floor((hoje.getTime() - vencimento.getTime()) / 86_400_000));
};
