import { registerSW } from "virtual:pwa-register";
import { toast } from "sonner";

export function registrarServiceWorker() {
  const atualizarServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      toast("Atualização disponível", {
        description:
          "Atualize quando terminar o atendimento para carregar a nova versão.",
        duration: Infinity,
        action: {
          label: "Atualizar",
          onClick: () => {
            void atualizarServiceWorker(true);
          },
        },
      });
    },
    onOfflineReady() {
      toast.info("Aplicativo preparado para abrir sem conexão.", {
        description:
          "As operações que dependem da API ainda exigem conexão.",
      });
    },
    onRegisterError(error) {
      console.error("Erro ao registrar o service worker:", error);
    },
  });
}
