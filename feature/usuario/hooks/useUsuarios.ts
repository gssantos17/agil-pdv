import {
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { toast } from "sonner";

import { usuarioService } from "../../../services/usuarioService";

import {
  PerfilUsuario,
  type Usuario,
} from "../../../types";

const ITENS_POR_PAGINA = 10;

function formatarPerfil(perfil: PerfilUsuario): string {
  return perfil === PerfilUsuario.Administrador
    ? "Administrador"
    : "Operador";
}

export function useUsuarios() {
  const [busca, setBusca] = useState("");
  const [perfilFiltro, setPerfilFiltro] = useState<"todos" | PerfilUsuario>("todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);
  const [usuarioStatusSelecionado, setUsuarioStatusSelecionado] = useState<{
    usuario: Usuario;
    novoStatus: boolean;
  } | null>(null);

  useEffect(() => {
    async function carregarUsuarios() {
      try {
        setLoading(true);

        const response = await usuarioService.listar();
        const termoBusca = busca.trim().toLowerCase();

        const filtrados = response.filter((usuario) => {
          const atendeTexto =
            !termoBusca ||
            [usuario.nome, usuario.login, formatarPerfil(usuario.perfil)]
              .join(" ")
              .toLowerCase()
              .includes(termoBusca);

          const atendePerfil =
            perfilFiltro === "todos" || usuario.perfil === perfilFiltro;

          return atendeTexto && atendePerfil;
        });

        setUsuariosFiltrados(filtrados);
        setTotalRegistros(filtrados.length);

        const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
        const fim = inicio + ITENS_POR_PAGINA;

        setUsuarios(filtrados.slice(inicio, fim));
      } catch (error) {
        console.error("Erro ao carregar usuários:", error);
        toast.error("Não foi possível carregar os usuários.");
        setUsuarios([]);
        setUsuariosFiltrados([]);
        setTotalRegistros(0);
      } finally {
        setLoading(false);
      }
    }

    void carregarUsuarios();
  }, [busca, perfilFiltro, paginaAtual]);

  const resumo = useMemo(() => {
    const ativos = usuariosFiltrados.filter((usuario) => usuario.ativo).length;
    const administradores = usuariosFiltrados.filter(
      (usuario) => usuario.perfil === PerfilUsuario.Administrador
    ).length;
    const operadores = usuariosFiltrados.filter(
      (usuario) => usuario.perfil === PerfilUsuario.Operador
    ).length;

    return {
      total: totalRegistros,
      ativos,
      administradores,
      operadores,
    };
  }, [totalRegistros, usuariosFiltrados]);

  const summaryCards = useMemo(
    () => [
      {
        label: "Total",
        value: resumo.total,
        hint: "Usuários cadastrados",
        icon: Users,
        tone: "default" as const,
      },
      {
        label: "Ativos",
        value: resumo.ativos,
        hint: "Com acesso liberado",
        icon: ShieldCheck,
        tone: "emerald" as const,
      },
      {
        label: "Administradores",
        value: resumo.administradores,
        hint: "Perfis críticos",
        icon: LockKeyhole,
        tone: "amber" as const,
      },
      {
        label: "Operadores",
        value: resumo.operadores,
        hint: "Acesso operacional",
        icon: UserRound,
        tone: "sky" as const,
      },
    ],
    [resumo]
  );

  function limparFiltros() {
    setBusca("");
    setPerfilFiltro("todos");
    setPaginaAtual(1);
  }

  function handleUsuarioCadastrado(usuario: Usuario) {
    setModalNovoAberto(false);
    setPaginaAtual(1);
    setUsuariosFiltrados((itensAtuais) => [usuario, ...itensAtuais]);
    setTotalRegistros((valorAtual) => valorAtual + 1);
    setUsuarios((itensAtuais) => [usuario, ...itensAtuais].slice(0, ITENS_POR_PAGINA));
    toast.success("Usuário cadastrado com sucesso.");
  }

  function handleUsuarioAtualizado(usuarioAtualizado: Usuario) {
    setUsuariosFiltrados((itensAtuais) =>
      itensAtuais.map((usuario) =>
        usuario.id === usuarioAtualizado.id ? usuarioAtualizado : usuario
      )
    );
    setUsuarios((itensAtuais) =>
      itensAtuais.map((usuario) =>
        usuario.id === usuarioAtualizado.id ? usuarioAtualizado : usuario
      )
    );
    setUsuarioSelecionado(null);
    toast.success("Usuário atualizado com sucesso.");
  }

  function abrirConfirmacaoStatus(usuario: Usuario) {
    setUsuarioStatusSelecionado({
      usuario,
      novoStatus: !usuario.ativo,
    });
  }

  async function confirmarStatusUsuario() {
    if (!usuarioStatusSelecionado) {
      return;
    }

    const { usuario, novoStatus } = usuarioStatusSelecionado;

    try {
      await usuarioService.alterarStatus(usuario.id, { ativo: novoStatus });

      const usuarioAtualizado = { ...usuario, ativo: novoStatus };

      setUsuariosFiltrados((itensAtuais) =>
        itensAtuais.map((item) =>
          item.id === usuario.id ? usuarioAtualizado : item
        )
      );
      setUsuarios((itensAtuais) =>
        itensAtuais.map((item) =>
          item.id === usuario.id ? usuarioAtualizado : item
        )
      );

      setUsuarioStatusSelecionado(null);

      toast.success(
        novoStatus
          ? "Usuário ativado com sucesso."
          : "Usuário inativado com sucesso."
      );
    } catch (error) {
      console.error("Erro ao alterar status do usuário:", error);
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível alterar o status do usuário."
      );
    }
  }

  return {
    busca,
    setBusca,
    perfilFiltro,
    setPerfilFiltro,
    paginaAtual,
    setPaginaAtual,
    usuarios,
    usuariosFiltrados,
    loading,
    totalRegistros,
    modalNovoAberto,
    setModalNovoAberto,
    usuarioSelecionado,
    setUsuarioSelecionado,
    usuarioStatusSelecionado,
    setUsuarioStatusSelecionado,
    resumo,
    summaryCards,
    limparFiltros,
    handleUsuarioCadastrado,
    handleUsuarioAtualizado,
    abrirConfirmacaoStatus,
    confirmarStatusUsuario,
    itensPorPagina: ITENS_POR_PAGINA,
  };
}
