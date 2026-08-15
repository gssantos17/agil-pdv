import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Navigate } from "react-router-dom";
import { toast } from "sonner";

import { ClienteVendaCard } from "../components/pdv/ClienteVendaCard";
import { ItensVendaCard } from "../components/pdv/ItensVendaCard";
import { PdvHeader } from "../components/pdv/PdvHeader";
import { ResumoVendaCard } from "../components/pdv/ResumoVendaCard";

import { SelecionarClienteModal } from "../feature/cliente/components/SelecionarClienteModal";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";

import { AjudaAtalhosModal } from "../feature/pdv/components/AjudaAtalhosModal";
import { AplicarDescontoModal } from "../feature/pdv/components/AplicarDescontoModal";
import { PagamentoModal } from "../feature/pdv/components/PagamentoModal";
import { VendaConcluidaModal } from "../feature/pdv/components/VendaConcluidaModal";

import { usePdvStore } from "../feature/pdv/store/pdv-store";

import {
  BuscarProdutoPdv,
  type BuscarProdutoPdvRef,
} from "../feature/produto/components/BuscarProdutoPdv";

import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

import { vendaService } from "../services/vendaService";

type AcaoComprovante =
  | "baixar"
  | "imprimir"
  | null;

export function PdvPage() {
  const buscaProdutoRef =
    useRef<BuscarProdutoPdvRef>(null);

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const loadingCaixa = useCaixaStore(
    (state) => state.loading
  );

  const cliente = usePdvStore(
    (state) => state.cliente
  );

  const itens = usePdvStore(
    (state) => state.itens
  );

  const desconto = usePdvStore(
    (state) => state.desconto
  );

  const loadingVenda = usePdvStore(
    (state) => state.loading
  );

  const ultimaVenda = usePdvStore(
    (state) => state.ultimaVenda
  );

  const definirCliente = usePdvStore(
    (state) => state.definirCliente
  );

  const adicionarProduto = usePdvStore(
    (state) => state.adicionarProduto
  );

  const removerProduto = usePdvStore(
    (state) => state.removerProduto
  );

  const alterarQuantidade = usePdvStore(
    (state) => state.alterarQuantidade
  );

  const obterSubtotal = usePdvStore(
    (state) => state.obterSubtotal
  );

  const obterTotal = usePdvStore(
    (state) => state.obterTotal
  );

  const obterTotalPago = usePdvStore(
    (state) => state.obterTotalPago
  );

  const obterTroco = usePdvStore(
    (state) => state.obterTroco
  );

  const finalizarVenda = usePdvStore(
    (state) => state.finalizarVenda
  );

  const [
    modalClienteAberto,
    setModalClienteAberto,
  ] = useState(false);

  const [
    modalDescontoAberto,
    setModalDescontoAberto,
  ] = useState(false);

  const [
    modalPagamentoAberto,
    setModalPagamentoAberto,
  ] = useState(false);

  const [
    modalAjudaAberto,
    setModalAjudaAberto,
  ] = useState(false);

  const [
    modalVendaConcluidaAberto,
    setModalVendaConcluidaAberto,
  ] = useState(false);

  const [
    totalPagoVendaConcluida,
    setTotalPagoVendaConcluida,
  ] = useState(0);

  const [
    trocoVendaConcluida,
    setTrocoVendaConcluida,
  ] = useState(0);

  const [
    acaoComprovanteEmAndamento,
    setAcaoComprovanteEmAndamento,
  ] = useState<AcaoComprovante>(null);

  const subtotal = obterSubtotal();
  const total = obterTotal();

  function focarPrimeiroCampoQuantidade() {
    const campoQuantidade = document.querySelector(
      '[data-quantity-input="true"]'
    ) as HTMLInputElement | null;

    if (!campoQuantidade) {
      return;
    }

    campoQuantidade.focus();
    campoQuantidade.select();
  }

  const possuiModalOperacionalAberto =
    modalClienteAberto ||
    modalDescontoAberto ||
    modalPagamentoAberto ||
    modalAjudaAberto ||
    modalVendaConcluidaAberto;

  useEffect(() => {
    if (!caixaAtual) {
      void buscarCaixaAberto();
    }
  }, [
    caixaAtual,
    buscarCaixaAberto,
  ]);

  useKeyboardShortcuts([
    {
      key: "F1",
      permitirEmCampo: true,
      action: () => {
        if (!modalVendaConcluidaAberto) {
          setModalAjudaAberto(true);
        }
      },
    },
    {
      key: "F2",
      action: () => {
        if (!possuiModalOperacionalAberto) {
          setModalClienteAberto(true);
        }
      },
    },
    {
      key: "F3",
      action: () => {
        if (
          itens.length > 0 &&
          !possuiModalOperacionalAberto
        ) {
          setModalDescontoAberto(true);
        }
      },
    },
    {
      key: "F4",
      action: () => {
        if (
          itens.length > 0 &&
          total > 0 &&
          !possuiModalOperacionalAberto
        ) {
          setModalPagamentoAberto(true);
        }
      },
    },
    {
      key: "q",
      action: () => {
        if (!possuiModalOperacionalAberto) {
          focarPrimeiroCampoQuantidade();
        }
      },
    },
    {
      key: "F6",
      permitirEmCampo: true,
      action: () => {
        if (!possuiModalOperacionalAberto) {
          buscaProdutoRef.current?.focar();
        }
      },
    },
  ]);

  if (
    loadingCaixa &&
    !caixaAtual
  ) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <p className="text-sm text-[var(--text-muted)]">
          Consultando caixa...
        </p>
      </div>
    );
  }

  if (!caixaAtual) {
    return <Navigate to="/" replace />;
  }

  async function handleFinalizarVenda() {
    const totalPago =
      obterTotalPago();

    const troco =
      obterTroco();

    try {
      await finalizarVenda();

      setTotalPagoVendaConcluida(
        totalPago
      );

      setTrocoVendaConcluida(
        troco
      );

      setModalPagamentoAberto(
        false
      );

      setModalVendaConcluidaAberto(
        true
      );

      toast.success(
        "Venda finalizada com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao finalizar venda:",
        error
      );

      toast.error(
        "Não foi possível finalizar a venda."
      );
    }
  }

  function handleNovaVenda() {
    if (
      acaoComprovanteEmAndamento !== null
    ) {
      return;
    }

    setModalVendaConcluidaAberto(
      false
    );

    setTotalPagoVendaConcluida(0);
    setTrocoVendaConcluida(0);

    window.setTimeout(() => {
      buscaProdutoRef.current?.focar();
    }, 100);
  }

  async function handleBaixarComprovante() {
    if (
      !ultimaVenda ||
      acaoComprovanteEmAndamento !== null
    ) {
      return;
    }

    try {
      setAcaoComprovanteEmAndamento(
        "baixar"
      );

      const arquivo =
        await vendaService.baixarComprovante(
          ultimaVenda.id
        );

      const pdf = new Blob(
        [arquivo],
        {
          type: "application/pdf",
        }
      );

      const url =
        URL.createObjectURL(pdf);

      const link =
        document.createElement("a");

      link.href = url;

      link.download =
        `venda-${ultimaVenda.numeroSequencial}.pdf`;

      document.body.appendChild(
        link
      );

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
      setAcaoComprovanteEmAndamento(
        null
      );
    }
  }

async function handleImprimirComprovante() {
  if (
    !ultimaVenda ||
    acaoComprovanteEmAndamento !== null
  ) {
    return;
  }

  try {
    setAcaoComprovanteEmAndamento(
      "imprimir"
    );

    await vendaService.imprimir(
      ultimaVenda.id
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
    setAcaoComprovanteEmAndamento(
      null
    );
  }
}

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PdvHeader
          caixaId={caixaAtual.id}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            <BuscarProdutoPdv
              ref={buscaProdutoRef}
              onAdicionarProduto={
                adicionarProduto
              }
            />

            <ItensVendaCard
              itens={itens}
              onAlterarQuantidade={
                alterarQuantidade
              }
              onRemoverProduto={
                removerProduto
              }
            />
          </div>

          <aside className="space-y-4">
            <ClienteVendaCard
              cliente={cliente}
              onSelecionar={() =>
                setModalClienteAberto(
                  true
                )
              }
              onRemover={() =>
                definirCliente(null)
              }
            />

            <ResumoVendaCard
              subtotal={subtotal}
              desconto={desconto}
              total={total}
              possuiItens={
                itens.length > 0
              }
              onAplicarDesconto={() =>
                setModalDescontoAberto(
                  true
                )
              }
              onIrParaPagamento={() =>
                setModalPagamentoAberto(
                  true
                )
              }
            />

            <button
              type="button"
              onClick={() =>
                setModalAjudaAberto(
                  true
                )
              }
              className="inline-flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-strong)]"
            >
              <span>
                Atalhos do PDV
              </span>

              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--surface-secondary)] px-2 py-1 font-mono text-xs font-semibold">
                F1
              </kbd>
            </button>
          </aside>
        </div>
      </div>

      <SelecionarClienteModal
        aberto={modalClienteAberto}
        onClose={() => {
          setModalClienteAberto(
            false
          );

          window.setTimeout(() => {
            buscaProdutoRef.current?.focar();
          }, 100);
        }}
        onSelecionar={(
          clienteSelecionado
        ) => {
          definirCliente(
            clienteSelecionado
          );

          setModalClienteAberto(
            false
          );

          window.setTimeout(() => {
            buscaProdutoRef.current?.focar();
          }, 100);
        }}
      />

      <AplicarDescontoModal
        aberto={modalDescontoAberto}
        onClose={() => {
          setModalDescontoAberto(
            false
          );

          window.setTimeout(() => {
            buscaProdutoRef.current?.focar();
          }, 100);
        }}
      />

      <PagamentoModal
        aberto={modalPagamentoAberto}
        onClose={() => {
          setModalPagamentoAberto(
            false
          );

          window.setTimeout(() => {
            buscaProdutoRef.current?.focar();
          }, 100);
        }}
        onConfirmar={
          handleFinalizarVenda
        }
      />

      <VendaConcluidaModal
        aberto={
          modalVendaConcluidaAberto
        }
        venda={ultimaVenda}
        totalPago={
          totalPagoVendaConcluida
        }
        troco={
          trocoVendaConcluida
        }
        acaoComprovanteEmAndamento={
          acaoComprovanteEmAndamento
        }
        onNovaVenda={
          handleNovaVenda
        }
        onBaixar={
          handleBaixarComprovante
        }
        onImprimir={
          handleImprimirComprovante
        }
      />

      <AjudaAtalhosModal
        aberto={modalAjudaAberto}
        onClose={() => {
          setModalAjudaAberto(
            false
          );

          window.setTimeout(() => {
            buscaProdutoRef.current?.focar();
          }, 100);
        }}
      />

      {loadingVenda && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-[60] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--text-strong)] shadow-lg"
        >
          Finalizando venda...
        </div>
      )}
    </>
  );
}