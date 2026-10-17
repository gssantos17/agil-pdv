import {
  AlertTriangle,
  CalendarClock,
  LoaderCircle,
  ReceiptText,
  ShoppingBag,
  WalletCards,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { ModalBase } from "../components/ModalBase";
import { Paginacao } from "../components/Paginacao";

import { useCaixaStore } from "../feature/caixa/store/caixa-store";
import { useAuthStore } from "../feature/auth/store/auth-store";
import { PerfilUsuario } from "../types";

import { DetalhesVendaModal } from "../feature/venda/components/DetalhesVendaModal";

import { vendaService } from "../services/vendaService";

import {
  StatusVenda,
  type Venda,
} from "../types";

const ITENS_POR_PAGINA = 15;

type AcaoVenda =
  | "baixar"
  | "imprimir"
  | "cancelar"
  | null;

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function obterQuantidadeItens(
  venda: Venda
): number | null {
  if (!venda.itens?.length) {
    return null;
  }

  return venda.itens.reduce(
    (total, item) =>
      total + item.quantidade,
    0
  );
}

function obterDescricaoStatus(
  status: Venda["status"]
): string {
  switch (status) {
    case StatusVenda.Concluida:
      return "Concluída";

    case StatusVenda.Cancelada:
      return "Cancelada";

    default:
      return "Desconhecido";
  }
}

export function VendasPage() {
  const ehAdministrador = useAuthStore(
    (state) => state.usuario?.perfil === PerfilUsuario.Administrador
  );

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const loadingCaixa = useCaixaStore(
    (state) => state.loading
  );

  const [caixaIdAnterior, setCaixaIdAnterior] = useState(
    caixaAtual?.id ?? null
  );
  const [vendas, setVendas] =
    useState<Venda[]>([]);

  const [loading, setLoading] =
    useState(Boolean(caixaAtual));

  const [
    vendaSelecionada,
    setVendaSelecionada,
  ] = useState<Venda | null>(null);

  const [
    vendaCarregandoId,
    setVendaCarregandoId,
  ] = useState<number | null>(null);

  const [
    paginaAtual,
    setPaginaAtual,
  ] = useState(1);

  const [
    acaoEmAndamento,
    setAcaoEmAndamento,
  ] = useState<AcaoVenda>(null);

  const caixaIdAtual = caixaAtual?.id ?? null;

  const [
    modalCancelarAberto,
    setModalCancelarAberto,
  ] = useState(false);

  if (caixaIdAnterior !== caixaIdAtual) {
    setCaixaIdAnterior(caixaIdAtual);

    if (!caixaAtual) {
      setVendas([]);
      setPaginaAtual(1);
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!caixaAtual) {
      void buscarCaixaAberto();
    }
  }, [
    caixaAtual,
    buscarCaixaAberto,
  ]);

  useEffect(() => {
    if (!caixaAtual) {
      return;
    }

    async function carregarVendas() {
      try {
        setLoading(true);

        const resultado =
          await vendaService.buscarPorCaixa(
            caixaAtual!.id
          );

        setVendas(resultado);
        setPaginaAtual(1);
      } catch (error) {
        console.error(
          "Erro ao carregar vendas:",
          error
        );

        toast.error(
          "Não foi possível carregar as vendas."
        );
      } finally {
        setLoading(false);
      }
    }

    void carregarVendas();
  }, [caixaAtual]);

  const totalVendas = useMemo(
    () =>
      vendas
        .filter(
          (venda) =>
            venda.status ===
            StatusVenda.Concluida
        )
        .reduce(
          (total, venda) =>
            total + venda.total,
          0
        ),
    [vendas]
  );

  const vendasConcluidas = useMemo(
    () =>
      vendas.filter(
        (venda) =>
          venda.status ===
          StatusVenda.Concluida
      ).length,
    [vendas]
  );

  const vendasCanceladas = useMemo(
    () =>
      vendas.filter(
        (venda) =>
          venda.status ===
          StatusVenda.Cancelada
      ).length,
    [vendas]
  );

  const vendasPaginadas = useMemo(() => {
    const inicio =
      (paginaAtual - 1) *
      ITENS_POR_PAGINA;

    return vendas.slice(
      inicio,
      inicio + ITENS_POR_PAGINA
    );
  }, [
    vendas,
    paginaAtual,
  ]);

  async function handleSelecionarVenda(
    venda: Venda
  ) {
    if (vendaCarregandoId !== null) {
      return;
    }

    try {
      setVendaCarregandoId(venda.id);

      const detalhe =
        await vendaService.buscarPorId(
          venda.id
        );

      setVendaSelecionada(detalhe);
    } catch (error) {
      console.error(
        "Erro ao carregar detalhes da venda:",
        error
      );

      toast.error(
        "Não foi possível carregar os detalhes da venda."
      );
    } finally {
      setVendaCarregandoId(null);
    }
  }

  async function handleBaixarComprovante() {
    if (
      !vendaSelecionada ||
      acaoEmAndamento !== null
    ) {
      return;
    }

    try {
      setAcaoEmAndamento("baixar");

      const arquivo =
        await vendaService.baixarComprovante(
          vendaSelecionada.id
        );

      const blob = new Blob(
        [arquivo],
        {
          type: "application/pdf",
        }
      );

      const url =
        URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download =
        `venda-${vendaSelecionada.numeroSequencial}.pdf`;

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      toast.success(
        "Comprovante baixado com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao baixar comprovante:",
        error
      );

      toast.error(
        "Não foi possível baixar o comprovante."
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  async function handleImprimirVenda() {
    if (
      !vendaSelecionada ||
      acaoEmAndamento !== null
    ) {
      return;
    }

    try {
      setAcaoEmAndamento("imprimir");

      await vendaService.imprimir(
        vendaSelecionada.id
      );

      toast.success(
        "Comprovante enviado para impressão."
      );
    } catch (error) {
      console.error(
        "Erro ao imprimir comprovante:",
        error
      );

      toast.error(
        "Não foi possível imprimir o comprovante."
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  function handleSolicitarCancelamento() {
    if (
      !ehAdministrador ||
      !vendaSelecionada ||
      vendaSelecionada.status ===
        StatusVenda.Cancelada ||
      acaoEmAndamento !== null
    ) {
      return;
    }

    setModalCancelarAberto(true);
  }

  function handleFecharCancelamento() {
    if (acaoEmAndamento === "cancelar") {
      return;
    }

    setModalCancelarAberto(false);
  }

  async function handleConfirmarCancelamento() {
    if (
      !ehAdministrador ||
      !vendaSelecionada ||
      vendaSelecionada.status ===
        StatusVenda.Cancelada ||
      acaoEmAndamento !== null
    ) {
      return;
    }

    try {
      setAcaoEmAndamento("cancelar");

      await vendaService.cancelar(
        vendaSelecionada.id
      );

      const vendaAtualizada: Venda = {
        ...vendaSelecionada,
        status: StatusVenda.Cancelada,
      };

      setVendaSelecionada(
        vendaAtualizada
      );

      setVendas((estadoAtual) =>
        estadoAtual.map((venda) =>
          venda.id ===
          vendaAtualizada.id
            ? {
                ...venda,
                status:
                  StatusVenda.Cancelada,
              }
            : venda
        )
      );

      setModalCancelarAberto(false);

      toast.success(
        "Venda cancelada com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao cancelar venda:",
        error
      );

      toast.error(
        "Não foi possível cancelar a venda."
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  function handleAlterarPagina(
    pagina: number
  ) {
    setPaginaAtual(pagina);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleFecharDetalhes() {
    if (acaoEmAndamento !== null) {
      return;
    }

    setVendaSelecionada(null);
  }

  if (
    loadingCaixa &&
    !caixaAtual
  ) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
          <LoaderCircle
            size={19}
            className="animate-spin"
          />

          Consultando caixa...
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Operação
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-strong)] sm:text-3xl">
            Vendas
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
            Consulte as vendas realizadas no caixa atual.
          </p>
        </header>

        {!caixaAtual && (
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-sm)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
              <WalletCards size={22} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-[var(--text-strong)]">
              Nenhum caixa aberto
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
              Abra um caixa para consultar as vendas da operação atual.
            </p>
          </section>
        )}

        {caixaAtual && (
          <>
            <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                      Caixa atual
                    </p>

                    <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                      #{caixaAtual.id}
                    </strong>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                    <WalletCards size={19} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                      Vendas
                    </p>

                    <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                      {vendas.length}
                    </strong>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-strong)]">
                    <ReceiptText size={19} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Concluídas
                </p>

                <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                  {vendasConcluidas}
                </strong>

                {vendasCanceladas > 0 && (
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">
                    {vendasCanceladas} cancelada
                    {vendasCanceladas !== 1
                      ? "s"
                      : ""}
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Total vendido
                </p>

                <strong className="mt-1 block text-lg font-semibold text-[var(--text-strong)]">
                  {formatadorMoeda.format(
                    totalVendas
                  )}
                </strong>

                <span className="mt-1 block text-xs text-[var(--text-muted)]">
                  Apenas vendas concluídas
                </span>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
              <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-strong)]">
                    Vendas do caixa
                  </h2>

                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Operações registradas no caixa #
                    {caixaAtual.id}
                  </p>
                </div>

                {!loading && (
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {vendas.length} registro
                    {vendas.length !== 1
                      ? "s"
                      : ""}
                  </span>
                )}
              </header>

              {loading && (
                <div className="flex min-h-64 items-center justify-center">
                  <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    Carregando vendas...
                  </div>
                </div>
              )}

              {!loading &&
                vendas.length === 0 && (
                  <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-muted)]">
                      <ShoppingBag size={21} />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-[var(--text-strong)]">
                      Nenhuma venda registrada
                    </h3>

                    <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
                      As vendas realizadas neste caixa aparecerão aqui.
                    </p>
                  </div>
                )}

              {!loading &&
                vendas.length > 0 && (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Venda
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Cliente
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Endereço
                            </th>

                            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Data
                            </th>

                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Itens
                            </th>

                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Total
                            </th>

                            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              Status
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--border)]">
                          {vendasPaginadas.map(
                            (venda) => {
                              const cancelada =
                                venda.status ===
                                StatusVenda.Cancelada;

                              const quantidadeItens =
                                obterQuantidadeItens(
                                  venda
                                );

                              const carregandoDetalhe =
                                vendaCarregandoId ===
                                venda.id;

                              return (
                                <tr
                                  key={venda.id}
                                  onClick={() =>
                                    void handleSelecionarVenda(
                                      venda
                                    )
                                  }
                                  tabIndex={0}
                                  onKeyDown={(
                                    event
                                  ) => {
                                    if (
                                      event.key ===
                                        "Enter" ||
                                      event.key ===
                                        " "
                                    ) {
                                      event.preventDefault();

                                      void handleSelecionarVenda(
                                        venda
                                      );
                                    }
                                  }}
                                  className={[
                                    "transition focus:bg-[var(--surface-secondary)] focus:outline-none",
                                    carregandoDetalhe
                                      ? "cursor-wait bg-[var(--surface-secondary)]"
                                      : "cursor-pointer hover:bg-[var(--surface-secondary)]",
                                  ].join(" ")}
                                >
                                  <td className="whitespace-nowrap px-5 py-4">
                                    <div className="flex items-center gap-2">
                                      {carregandoDetalhe && (
                                        <LoaderCircle
                                          size={14}
                                          className="animate-spin text-[var(--text-muted)]"
                                        />
                                      )}

                                      <strong className="text-sm font-semibold text-[var(--text-strong)]">
                                        #
                                        {
                                          venda.numeroSequencial
                                        }
                                      </strong>
                                    </div>
                                  </td>

                                  <td className="px-5 py-4">
                                    <div className="max-w-72">
                                      <span className="block truncate text-sm text-[var(--text-strong)]">
                                        {venda.nomeCliente ||
                                          "Consumidor não identificado"}
                                      </span>
                                    </div>
                                  </td>

                                  <td className="px-5 py-4">
                                    <span
                                      title={venda.enderecoEntrega || "Retirada"}
                                      className="block max-w-64 whitespace-pre-wrap break-words text-sm text-[var(--text-muted)]"
                                    >
                                      {venda.enderecoEntrega || "Retirada"}
                                    </span>
                                  </td>

                                  <td className="whitespace-nowrap px-5 py-4">
                                    <span className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
                                      <CalendarClock
                                        size={15}
                                      />

                                      {formatadorData.format(
                                        new Date(
                                          venda.dataHora
                                        )
                                      )}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4 text-center">
                                    <span className="text-sm font-medium text-[var(--text-strong)]">
                                      {quantidadeItens ??
                                        "—"}
                                    </span>
                                  </td>

                                  <td className="whitespace-nowrap px-5 py-4 text-right">
                                    <strong
                                      className={[
                                        "text-sm font-semibold",
                                        cancelada
                                          ? "text-[var(--text-muted)] line-through"
                                          : "text-[var(--text-strong)]",
                                      ].join(
                                        " "
                                      )}
                                    >
                                      {formatadorMoeda.format(
                                        venda.total
                                      )}
                                    </strong>
                                  </td>

                                  <td className="whitespace-nowrap px-5 py-4 text-right">
                                    <span
                                      className={[
                                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                                        cancelada
                                          ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
                                          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300",
                                      ].join(
                                        " "
                                      )}
                                    >
                                      {obterDescricaoStatus(
                                        venda.status
                                      )}
                                    </span>
                                  </td>
                                </tr>
                              );
                            }
                          )}
                        </tbody>
                      </table>
                    </div>

                    <Paginacao
                      paginaAtual={
                        paginaAtual
                      }
                      totalItens={
                        vendas.length
                      }
                      itensPorPagina={
                        ITENS_POR_PAGINA
                      }
                      onChange={
                        handleAlterarPagina
                      }
                    />
                  </>
                )}
            </section>
          </>
        )}
      </div>

      <DetalhesVendaModal
        aberto={Boolean(
          vendaSelecionada
        )}
        venda={vendaSelecionada}
        onClose={handleFecharDetalhes}
        onBaixar={
          handleBaixarComprovante
        }
        onImprimir={
          handleImprimirVenda
        }
        exibirCancelar={ehAdministrador}
        onCancelar={
          handleSolicitarCancelamento
        }
        acaoEmAndamento={
          acaoEmAndamento
        }
      />

      <ModalBase
        aberto={
          modalCancelarAberto &&
          Boolean(vendaSelecionada)
        }
        onClose={
          handleFecharCancelamento
        }
        bloqueado={
          acaoEmAndamento ===
          "cancelar"
        }
        largura="sm"
        titulo="Cancelar venda"
        descricao={
          vendaSelecionada
            ? `Venda #${vendaSelecionada.numeroSequencial}`
            : undefined
        }
        icon={AlertTriangle}
        footer={
          <>
            <button
              type="button"
              onClick={
                handleFecharCancelamento
              }
              disabled={
                acaoEmAndamento ===
                "cancelar"
              }
              className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Voltar
            </button>

            <button
              type="button"
              onClick={() =>
                void handleConfirmarCancelamento()
              }
              disabled={
                acaoEmAndamento ===
                "cancelar"
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-600 dark:hover:bg-red-500"
            >
              {acaoEmAndamento ===
                "cancelar" && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {acaoEmAndamento ===
              "cancelar"
                ? "Cancelando..."
                : "Cancelar venda"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/30">
            <AlertTriangle
              size={19}
              className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
            />

            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Esta ação não deve ser feita por engano.
              </p>

              <p className="mt-1 text-sm leading-6 text-red-600 dark:text-red-400">
                O cancelamento irá estornar os efeitos
                da venda, incluindo estoque e saldos
                relacionados à operação.
              </p>
            </div>
          </div>

          {vendaSelecionada && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Venda
                  </p>

                  <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                    #
                    {
                      vendaSelecionada.numeroSequencial
                    }
                  </strong>
                </div>

                <div className="text-right">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    Total
                  </p>

                  <strong className="mt-1 block text-sm font-semibold text-[var(--text-strong)]">
                    {formatadorMoeda.format(
                      vendaSelecionada.total
                    )}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </ModalBase>
    </>
  );
}
