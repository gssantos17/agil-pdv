import { ConfirmStatusModal } from "../../../components/ModalConfirmacaoStatus";

import type { Usuario } from "../../../types";

interface ConfirmarStatusUsuarioModalProps {
  aberto: boolean;
  usuario: Usuario | null;
  novoStatus: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmarStatusUsuarioModal({
  aberto,
  usuario,
  novoStatus,
  onClose,
  onConfirm,
}: ConfirmarStatusUsuarioModalProps) {
  if (!usuario) {
    return null;
  }

  return (
    <ConfirmStatusModal
      aberto={aberto}
      titulo={novoStatus ? "Ativar usuário" : "Desativar usuário"}
      descricao={
        novoStatus
          ? "Permita que este usuário volte a acessar o sistema."
          : "Impede que este usuário continue acessando o sistema até ser reativado."
      }
      entidade={usuario.nome}
      statusAtual={usuario.ativo ? "Ativo" : "Inativo"}
      proximoStatus={novoStatus ? "Ativo" : "Inativo"}
      statusAtualAtivo={usuario.ativo}
      proximoStatusAtivo={novoStatus}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
