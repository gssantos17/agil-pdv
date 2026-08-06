import {
  useEffect,
  useState,
} from "react";

import { Navigate } from "react-router-dom";

import { ClienteVendaCard } from "../components/pdv/ClienteVendaCard";
import { ItensVendaCard } from "../components/pdv/ItensVendaCard";
import { PdvHeader } from "../components/pdv/PdvHeader";
import { ResumoVendaCard } from "../components/pdv/ResumoVendaCard";

import { SelecionarClienteModal } from "../feature/cliente/components/SelecionarClienteModal";
import { useCaixaStore } from "../feature/caixa/store/caixa-store";
import { AplicarDescontoModal } from "../feature/pdv/components/AplicarDescontoModal";
import { PagamentoModal } from "../feature/pdv/components/PagamentoModal";
import { VendaConcluidaModal } from "../feature/pdv/components/VendaConcluidaModal";
import { usePdvStore } from "../feature/pdv/store/pdv-store";
import { BuscarProdutoPdv } from "../feature/produto/components/BuscarProdutoPdv";

import { vendaService } from "../services/vendaService";

export function PdvPage() {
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

  const [modalClienteAberto, setModalClienteAberto] =
    useState(false);

  const [modalDescontoAberto, setModalDescontoAberto] =
    useState(false);

  const [modalPagamentoAberto, setModalPagamentoAberto] =
    useState(false);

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
    baixandoComprovante,
    setBaixandoComprovante,
  ] = useState(false);

  useEffect(() => {
    if (!caixaAtual) {
      void buscarCaixaAberto();
    }
  }, [caixaAtual, buscarCaixaAberto]);

  if (loadingCaixa && !caixaAtual) {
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

  const subtotal = obterSubtotal();
  const total = obterTotal();

  async function handleFinalizarVenda() {
    const totalPago = obterTotalPago();
    const troco = obterTroco();

    await finalizarVenda();

    setTotalPagoVendaConcluida(totalPago);
    setTrocoVendaConcluida(troco);

    setModalPagamentoAberto(false);
    setModalVendaConcluidaAberto(true);
  }

  function handleNovaVenda() {
    if (baixandoComprovante) {
      return;
    }

    setModalVendaConcluidaAberto(false);
    setTotalPagoVendaConcluida(0);
    setTrocoVendaConcluida(0);
  }

  async function handleVisualizarImprimirComprovante() {
    if (!ultimaVenda || baixandoComprovante) {
      return;
    }

    const janelaImpressao = window.open(
      "",
      "_blank",
      "noopener,noreferrer"
    );

    if (!janelaImpressao) {
      window.alert(
        "O navegador bloqueou a janela do comprovante. Permita pop-ups para este site."
      );

      return;
    }

    setBaixandoComprovante(true);

    try {
      janelaImpressao.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="UTF-8" />
            <title>Carregando comprovante...</title>

            <style>
              * {
                box-sizing: border-box;
              }

              body {
                margin: 0;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                background: #ffffff;
                color: #334155;
                font-family: Arial, sans-serif;
              }

              p {
                margin: 0;
                font-size: 14px;
              }
            </style>
          </head>

          <body>
            <p>Carregando comprovante...</p>
          </body>
        </html>
      `);

      janelaImpressao.document.close();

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

      const url = URL.createObjectURL(pdf);

      janelaImpressao.location.href = url;

      const tentarImprimir = () => {
        window.setTimeout(() => {
          try {
            janelaImpressao.focus();
            janelaImpressao.print();
          } catch {
            // O PDF continua aberto para impressão manual.
          }

          window.setTimeout(() => {
            URL.revokeObjectURL(url);
          }, 60_000);
        }, 800);
      };

      janelaImpressao.onload = tentarImprimir;

      // Alguns visualizadores internos de PDF não disparam onload
      // de maneira consistente.
      window.setTimeout(tentarImprimir, 1500);
    } catch (error) {
      janelaImpressao.close();

      console.error(
        "Erro ao carregar o comprovante:",
        error
      );

      window.alert(
        "Não foi possível carregar o comprovante da venda."
      );
    } finally {
      setBaixandoComprovante(false);
    }
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PdvHeader caixaId={caixaAtual.id} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            <BuscarProdutoPdv
              onAdicionarProduto={adicionarProduto}
            />

            <ItensVendaCard
              itens={itens}
              onAlterarQuantidade={alterarQuantidade}
              onRemoverProduto={removerProduto}
            />
          </div>

          <aside className="space-y-4">
            <ClienteVendaCard
              cliente={cliente}
              onSelecionar={() =>
                setModalClienteAberto(true)
              }
              onRemover={() =>
                definirCliente(null)
              }
            />

            <ResumoVendaCard
              subtotal={subtotal}
              desconto={desconto}
              total={total}
              possuiItens={itens.length > 0}
              onAplicarDesconto={() =>
                setModalDescontoAberto(true)
              }
              onIrParaPagamento={() =>
                setModalPagamentoAberto(true)
              }
            />
          </aside>
        </div>
      </div>

      <SelecionarClienteModal
        aberto={modalClienteAberto}
        onClose={() =>
          setModalClienteAberto(false)
        }
        onSelecionar={(clienteSelecionado) => {
          definirCliente(clienteSelecionado);
          setModalClienteAberto(false);
        }}
      />

      <AplicarDescontoModal
        aberto={modalDescontoAberto}
        onClose={() =>
          setModalDescontoAberto(false)
        }
      />

      <PagamentoModal
        aberto={modalPagamentoAberto}
        onClose={() =>
          setModalPagamentoAberto(false)
        }
        onConfirmar={handleFinalizarVenda}
      />

      <VendaConcluidaModal
        aberto={modalVendaConcluidaAberto}
        venda={ultimaVenda}
        totalPago={totalPagoVendaConcluida}
        troco={trocoVendaConcluida}
        carregandoComprovante={baixandoComprovante}
        onNovaVenda={handleNovaVenda}
        onVisualizarImprimir={
          handleVisualizarImprimirComprovante
        }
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