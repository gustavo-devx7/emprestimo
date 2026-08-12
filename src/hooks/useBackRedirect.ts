import { useEffect } from "react";

import { captureTracking, trackingSearch } from "@/lib/tracking";

/**
 * Back redirect: quando o usuário aperta "voltar" no navegador, em vez de sair
 * do site ele é levado para a página de retenção /back1.
 *
 * Implementado com history.pushState + popstate (compatível com SPA/TanStack
 * Router). Preserva os parâmetros de rastreamento (utm, src, sck, etc).
 *
 * @param enabled - permite desativar condicionalmente (ex.: em testes de UTM).
 */
export function useBackRedirect(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    // Não roda na própria página de retenção para evitar loop.
    if (window.location.pathname.startsWith("/back1")) return;

    const tracking = captureTracking(window.location.search);
    const search = trackingSearch(tracking);
    const target = `/back1${search ? `?${search}` : ""}`;

    // Empilha um estado extra para "capturar" o primeiro clique em voltar.
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      window.location.href = target;
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [enabled]);
}
