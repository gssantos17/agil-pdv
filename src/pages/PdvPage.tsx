import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Navigate } from "react-router-dom";
import { toast } from "sonner";

import { AtalhosPdv } from "../components/pdv/AtalhosPdv";
import { ClienteVendaCard } from "../components/pdv/ClienteVendaCard";
import { EnderecoEntregaVendaCard } from "../components/pdv/EnderecoEntregaVendaCard";
import {
  ItensVendaCard,
  type ItensVendaCardRef,
} from "../components/pdv/ItensVendaCard";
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

  const itensVendaRef =
    useRef<ItensVendaCardRef>(null);

  const consultaCaixaIniciadaRef =
    useRef(false);

  const caixaAtual = useCaixaStore(
    (state) => state.caixaAtual
  );

  const buscarCaixaAberto = useCaixaStore(
    (state) => state.buscarCaixaAberto
  );

  const [inicializandoCaixa, setInicializandoCaixa] =
    useState(!caixaAtual);

  const [erroInicializacaoCaixa, setErroInicializacaoCaixa] =
    useState(false);

  const cliente = usePdvStore(
    (state) => state.cliente
  );

  const enderecoEntrega = usePdvStore(
    (state) => state.enderecoEntrega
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

  const definirEnderecoEntrega = usePdvStore(
    (state) => state.definirEnderecoEntrega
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

  const possuiModalOperacionalAberto =
    modalClienteAberto ||
    modalDescontoAberto ||
    modalPagamentoAberto ||
    modalAjudaAberto ||
    modalVendaConcluidaAberto;

  const focarBuscaProduto = useCallback(() => {
    window.setTimeout(() => {
      buscaProdutoRef.current?.focar();
    }, 100);
  }, []);

  const abrirCliente = useCallback(() => {
    if (possuiModalOperacionalAberto) {
      return;
    }

    setModalClienteAberto(true);
  }, [possuiModalOperacionalAberto]);

  const abrirDesconto = useCallback(() => {
    if (
      possuiModalOperacionalAberto ||
      itens.length === 0
    ) {
      return;
    }

    setModalDescontoAberto(true);
  }, [
    possuiModalOperacionalAberto,
    itens.length,
  ]);

  const abrirPagamento = useCallback(() => {
    if (
      possuiModalOperacionalAberto ||
      itens.length === 0 ||
      total <= 0
    ) {
      return;
    }

    setModalPagamentoAberto(true);
  }, [
    possuiModalOperacionalAberto,
    itens.length,
    total,
  ]);

  const removerProdutoSelecionado =
    useCallback(() => {
      if (possuiModalOperacionalAberto) {
        return;
      }

      itensVendaRef.current?.removerSelecionado();
    }, [possuiModalOperacionalAberto]);

  const abrirAjuda = useCallback(() => {
    if (possuiModalOperacionalAberto) {
      return;
    }

    setModalAjudaAberto(true);
  }, [possuiModalOperacionalAberto]);

  useEffect(() => {
    if (consultaCaixaIniciadaRef.current) {
      return;
    }

    consultaCaixaIniciadaRef.current = true;

    if (caixaAtual) {
      return;
    }

    buscarCaixaAberto()
      .catch((error) => {
        console.error(
          "Erro ao buscar caixa:",
          error
        );

        setErroInicializacaoCaixa(true);

        toast.error(
          "Não foi possível consultar o caixa."
        );
      })
      .finally(() => {
        setInicializandoCaixa(false);
      });
  }, [caixaAtual, buscarCaixaAberto]);

  useKeyboardShortcuts([
    {
      key: "F1",
      permitirEmCampo: true,
      action: abrirAjuda,
    },
    {
      key: "F2",
      permitirEmCampo: true,
      action: () => {
        if (!possuiModalOperacionalAberto) {
          focarBuscaProduto();
        }
      },
    },
    {
      key: "F4",
      action: abrirDesconto,
    },
    {
      key: "F5",
      action: abrirCliente,
    },
    {
      key: "F8",
      action: removerProdutoSelecionado,
    },
    {
      key: "F10",
      action: abrirPagamento,
    },
  ]);

  if (inicializandoCaixa) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-[var(--text-muted)]">
          Consultando caixa...
        </p>
      </div>
    );
  }

  if (erroInicializacaoCaixa) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <p className="text-sm font-medium text-[var(--text-strong)]">
            Não foi possível consultar o caixa.
          </p>

          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Verifique sua conexão e tente novamente.
          </p>
        </div>
      </div>
    );
  }

  if (!caixaAtual) {
    return <Navigate to="/" replace />;
  }

  async function handleFinalizarVenda() {
    const totalPago = obterTotalPago();
    const troco = obterTroco();

    try {
      await finalizarVenda();

      setTotalPagoVendaConcluida(totalPago);
      setTrocoVendaConcluida(troco);
      setModalPagamentoAberto(false);
      setModalVendaConcluidaAberto(true);

      toast.success(
        "Venda finalizada com sucesso."
      );
    } catch (error) {
      console.error(
        "Erro ao finalizar venda:",
        error
      );

      toast.error("Não foi possível finalizar a venda.", {
        description: error instanceof Error && error.message
          ? error.message
          : "Confira os dados do pagamento e tente novamente.",
      });

      throw error;
    }
  }

  function handleNovaVenda() {
    if (acaoComprovanteEmAndamento !== null) {
      return;
    }

    setModalVendaConcluidaAberto(false);
    setTotalPagoVendaConcluida(0);
    setTrocoVendaConcluida(0);

    focarBuscaProduto();
  }

  async function handleBaixarComprovante() {
    if (
      !ultimaVenda ||
      acaoComprovanteEmAndamento !== null
    ) {
      return;
    }

    try {
      setAcaoComprovanteEmAndamento("baixar");

      const arquivo =
        await vendaService.baixarComprovante(
          ultimaVenda.id
        );

      const pdf = new Blob([arquivo], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        `venda-${ultimaVenda.numeroSequencial}.pdf`;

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
      setAcaoComprovanteEmAndamento(null);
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
      setAcaoComprovanteEmAndamento("imprimir");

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
      setAcaoComprovanteEmAndamento(null);
    }
  }

  return (
    <>
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <PdvHeader caixaId={caixaAtual.id} />

        <main className="mt-4 flex min-h-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-h-0 flex-col gap-3">
              <BuscarProdutoPdv
                ref={buscaProdutoRef}
                onAdicionarProduto={
                  adicionarProduto
                }
              />

              <EnderecoEntregaVendaCard
                endereco={enderecoEntrega}
                onChange={definirEnderecoEntrega}
              />

              <ClienteVendaCard
                cliente={cliente}
                onSelecionar={abrirCliente}
                onRemover={() =>
                  definirCliente(null)
                }
              />

              <div className="min-h-0 flex-1">
                <ItensVendaCard
                  ref={itensVendaRef}
                  itens={itens}
                  onAlterarQuantidade={
                    alterarQuantidade
                  }
                  onRemoverProduto={
                    removerProduto
                  }
                />
              </div>
            </div>

            <aside className="min-h-0">
              <ResumoVendaCard
                subtotal={subtotal}
                desconto={desconto}
                total={total}
                possuiItens={itens.length > 0}
                onAplicarDesconto={
                  abrirDesconto
                }
                onIrParaPagamento={
                  abrirPagamento
                }
              />
            </aside>
          </div>

          <AtalhosPdv
            onBuscar={focarBuscaProduto}
            onDesconto={abrirDesconto}
            onCliente={abrirCliente}
            onRemover={removerProdutoSelecionado}
            onPagar={abrirPagamento}
            onAjuda={abrirAjuda}
            descontoDesabilitado={
              itens.length === 0
            }
            removerDesabilitado={
              itens.length === 0
            }
            pagarDesabilitado={
              itens.length === 0 ||
              total <= 0
            }
          />
        </main>
      </div>

      <SelecionarClienteModal
        aberto={modalClienteAberto}
        onClose={() => {
          setModalClienteAberto(false);
          focarBuscaProduto();
        }}
        onSelecionar={(clienteSelecionado) => {
          definirCliente(clienteSelecionado);
          setModalClienteAberto(false);
          focarBuscaProduto();
        }}
      />

      <AplicarDescontoModal
        aberto={modalDescontoAberto}
        onClose={() => {
          setModalDescontoAberto(false);
          focarBuscaProduto();
        }}
      />

      <PagamentoModal
        aberto={modalPagamentoAberto}
        onClose={() => {
          setModalPagamentoAberto(false);
          focarBuscaProduto();
        }}
        onConfirmar={handleFinalizarVenda}
      />

      <VendaConcluidaModal
        aberto={modalVendaConcluidaAberto}
        venda={ultimaVenda}
        totalPago={totalPagoVendaConcluida}
        troco={trocoVendaConcluida}
        acaoComprovanteEmAndamento={
          acaoComprovanteEmAndamento
        }
        onNovaVenda={handleNovaVenda}
        onBaixar={handleBaixarComprovante}
        onImprimir={handleImprimirComprovante}
      />

      <AjudaAtalhosModal
        aberto={modalAjudaAberto}
        onClose={() => {
          setModalAjudaAberto(false);
          focarBuscaProduto();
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
