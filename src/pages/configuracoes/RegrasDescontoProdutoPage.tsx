import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { produtoService } from "../../services/produtoService";
import { regraDescontoProdutoService } from "../../services/regraDescontoProdutoService";
import type { Produto, RegraDescontoProduto } from "../../types";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function RegrasDescontoProdutoPage() {
  const [regras, setRegras] = useState<RegraDescontoProduto[]>([]);
  const [produtosBusca, setProdutosBusca] = useState<Produto[]>([]);
  const [selecionados, setSelecionados] = useState<Map<number, { id: number; nome: string }>>(new Map());
  const [nome, setNome] = useState("");
  const [percentual, setPercentual] = useState("10");
  const [termo, setTermo] = useState("");
  const [editando, setEditando] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try { setRegras(await regraDescontoProdutoService.listar()); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível carregar as promoções."); }
    finally { setCarregando(false); }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  useEffect(() => {
    if (termo.trim().length < 2) { setProdutosBusca([]); return; }
    let ativo = true;
    const timer = window.setTimeout(() => {
      void produtoService.buscarPorNome(termo.trim()).then((itens) => {
        if (ativo) setProdutosBusca(itens.filter((produto) => produto.ativo));
      }).catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Falha ao buscar produtos."));
    }, 250);
    return () => { ativo = false; window.clearTimeout(timer); };
  }, [termo]);

  const produtoIdsEmOutrasRegras = useMemo(() => new Set(regras.filter((regra) => regra.ativo && regra.id !== editando).flatMap((regra) => regra.produtoIds)), [regras, editando]);

  function alternarProduto(produto: Produto) {
    setSelecionados((atuais) => {
      const prox = new Map(atuais);
      if (prox.has(produto.id)) prox.delete(produto.id);
      else prox.set(produto.id, { id: produto.id, nome: produto.nome });
      return prox;
    });
  }

  function iniciarEdicao(regra: RegraDescontoProduto) {
    setEditando(regra.id);
    setNome(regra.nome);
    setPercentual(String(regra.percentualDesconto));
    setSelecionados(new Map(regra.produtoIds.map((id, i) => [id, { id, nome: regra.produtosNomes[i] ?? `Produto ${id}` }])));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpar() {
    setEditando(null); setNome(""); setPercentual("10"); setSelecionados(new Map()); setTermo("");
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const taxa = Number(percentual.replace(",", "."));
    if (nome.trim().length < 3) { toast.error("Informe um nome para a promoção."); return; }
    if (!Number.isFinite(taxa) || taxa <= 0 || taxa >= 100) { toast.error("O desconto deve ser maior que 0% e menor que 100%."); return; }
    if (selecionados.size === 0) { toast.error("Selecione pelo menos um produto."); return; }
    setSalvando(true);
    try {
      const payload = { nome: nome.trim(), percentualDesconto: taxa, ativo: true, produtoIds: [...selecionados.keys()] };
      if (editando === null) await regraDescontoProdutoService.criar(payload);
      else await regraDescontoProdutoService.atualizar(editando, payload);
      toast.success(editando === null ? "Promoção cadastrada." : "Promoção atualizada.");
      limpar(); await carregar();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível salvar a promoção."); }
    finally { setSalvando(false); }
  }

  async function alternarAtivo(regra: RegraDescontoProduto) {
    try {
      await regraDescontoProdutoService.atualizar(regra.id, { nome: regra.nome, percentualDesconto: regra.percentualDesconto, ativo: !regra.ativo, produtoIds: regra.produtoIds });
      toast.success(regra.ativo ? "Promoção desativada." : "Promoção ativada.");
      await carregar();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível alterar a promoção."); }
  }

  return <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
    <header><h1 className="text-2xl font-bold text-[var(--text-strong)]">Descontos por produto</h1><p className="mt-1 text-sm text-[var(--text-muted)]">Selecione os produtos e defina o percentual promocional. O preço com desconto será usado automaticamente no PDV; não é necessário informar um código.</p></header>
    <form onSubmit={(event) => void salvar(event)} className="space-y-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_220px]"><label className="text-sm font-medium">Nome da promoção<input value={nome} onChange={(event) => setNome(event.target.value)} maxLength={100} required className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5" placeholder="Ex.: Promoção de fim de semana" /></label><label className="text-sm font-medium">Desconto percentual<div className="mt-1 flex rounded-lg border border-[var(--border)]"><input type="number" min="0.01" max="99.99" step="0.01" value={percentual} onChange={(event) => setPercentual(event.target.value)} required className="w-full rounded-l-lg bg-[var(--surface)] px-3 py-2.5"/><span className="px-3 py-2.5 text-[var(--text-muted)]">%</span></div></label></div>
      <label className="block text-sm font-medium">Buscar produtos<input value={termo} onChange={(event) => setTermo(event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5" placeholder="Digite ao menos 2 caracteres do nome" /></label>
      {produtosBusca.length > 0 && <div className="max-h-64 overflow-y-auto rounded-lg border border-[var(--border)]">{produtosBusca.map((produto) => {
        const bloqueado = produtoIdsEmOutrasRegras.has(produto.id) && !selecionados.has(produto.id);
        return <label key={produto.id} className={`flex items-center gap-3 border-b border-[var(--border)] px-3 py-2.5 last:border-b-0 ${bloqueado ? "opacity-50" : "cursor-pointer"}`}><input type="checkbox" checked={selecionados.has(produto.id)} disabled={bloqueado} onChange={() => alternarProduto(produto)} /><span className="flex-1">{produto.nome}{bloqueado && <small className="ml-2 text-amber-700">já está em outra promoção ativa</small>}</span><span>{moeda.format(produto.precoVenda)}</span></label>;
      })}</div>}
      {selecionados.size > 0 && <div className="rounded-lg bg-[var(--surface-secondary)] p-3 text-sm"><strong>{selecionados.size} produto(s) selecionado(s)</strong><ul className="mt-2 flex flex-wrap gap-2">{[...selecionados.values()].map((p) => <li key={p.id} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1">{p.nome}</li>)}</ul></div>}
      <div className="flex justify-end gap-2"><button disabled={salvando} className="rounded-lg bg-slate-700 px-5 py-2.5 font-semibold text-white disabled:opacity-50">{salvando ? "Salvando..." : editando === null ? "Criar promoção" : "Salvar alterações"}</button>{editando !== null && <button type="button" onClick={limpar} className="rounded-lg border border-[var(--border)] px-4 py-2.5 font-semibold">Cancelar</button>}</div>
    </form>
    <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]"><table className="w-full text-left text-sm"><thead className="bg-[var(--surface-secondary)] text-[var(--text-muted)]"><tr>{["Promoção", "Desconto", "Produtos", "Status", "Ações"].map((t) => <th key={t} className="px-4 py-3 font-semibold">{t}</th>)}</tr></thead><tbody>{carregando ? <tr><td colSpan={5} className="px-4 py-8 text-center">Carregando...</td></tr> : regras.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">Nenhuma promoção cadastrada.</td></tr> : regras.map((regra) => <tr key={regra.id} className="border-t border-[var(--border)]"><td className="px-4 py-3 font-medium">{regra.nome}</td><td className="px-4 py-3">{regra.percentualDesconto}%</td><td className="px-4 py-3">{regra.produtosNomes.join(", ")}</td><td className="px-4 py-3">{regra.ativo ? "Ativa" : "Inativa"}</td><td className="flex gap-3 px-4 py-3"><button onClick={() => iniciarEdicao(regra)} className="font-semibold text-blue-700">Editar</button><button onClick={() => void alternarAtivo(regra)} className="font-semibold text-[var(--text-muted)]">{regra.ativo ? "Desativar" : "Ativar"}</button></td></tr>)}</tbody></table></div>
  </main>;
}
