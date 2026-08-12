import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { LegalFooter } from "@/components/LegalFooter";

export const Route = createFileRoute("/back1/")({
  head: () => ({
    meta: [
      { title: "Oferta especial — Economigo" },
      {
        name: "description",
        content:
          "Antes de ir embora: compartilhe este site com 5 amigos no WhatsApp e participe da proposta especial do Economigo.",
      },
      { property: "og:title", content: "Oferta especial — Economigo" },
      {
        property: "og:description",
        content: "Compartilhe com 5 amigos no WhatsApp e aproveite a proposta especial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Back1,
});

function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.replace(/^(\d{0,2})/, "($1");
  if (d.length <= 6) return d.replace(/^(\d{2})(\d{0,4})/, "($1) $2");
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  return d.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
}

function Back1() {
  const [rootUrl, setRootUrl] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // O link compartilhado é exatamente o link raiz que a pessoa acessou.
    setRootUrl(window.location.origin + "/");
  }, []);

  const shareText = `Olha esse site que pode te ajudar a encontrar a melhor opção de empréstimo: ${rootUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  async function copyLink() {
    if (!rootUrl) return;
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-brand-navy px-4 py-6 text-center">
        <span className="text-2xl font-extrabold tracking-tight text-brand-navy-foreground">
          Econo<span className="text-brand-green">migo</span>
        </span>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-5 py-10">
        {!submitted ? (
          <>
            <div className="rounded-xl border border-brand-green/40 bg-brand-green/10 p-5 text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-green-dark">
                Espere! Não vá embora
              </p>
              <p className="mt-1 text-lg font-extrabold text-brand-navy">
                Temos uma proposta especial para você
              </p>
            </div>

            <h1 className="mt-8 text-2xl font-extrabold leading-tight text-brand-navy sm:text-3xl">
              Compartilhe o link com 5 amigos e participe
            </h1>

            <p className="mt-4 text-base leading-relaxed text-foreground">
              Quer acessar a proposta especial do Economigo sem custo? É simples:{" "}
              <strong>envie o link deste site para pelo menos 5 amigos no WhatsApp</strong>. O link é
              exatamente o mesmo que você acessou agora — basta tocar no botão abaixo e compartilhar.
            </p>

            <div className="mt-6 rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Seu link de compartilhamento
              </p>
              <p className="mt-2 break-all rounded-lg bg-muted/50 px-3 py-2 text-sm text-foreground">
                {rootUrl || "carregando..."}
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-xl bg-brand-green px-6 py-4 text-center text-base font-bold text-brand-green-foreground transition-opacity hover:opacity-90"
                >
                  Enviar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={copyLink}
                  className="w-full rounded-xl bg-brand-teal px-6 py-4 text-base font-bold text-brand-navy-foreground transition-opacity hover:opacity-90"
                >
                  {copied ? "Link copiado ✓" : "Copiar link"}
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm font-semibold text-brand-navy">
              Depois de enviar, confirme seu contato para concluir:
            </p>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                E-mail
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.slice(0, 120))}
                  placeholder="voce@email.com"
                  maxLength={120}
                  className="rounded-lg border border-border bg-card px-4 py-3 text-base font-normal text-foreground outline-none focus:border-brand-teal"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                Número de celular
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(maskPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  className="rounded-lg border border-border bg-card px-4 py-3 text-base font-normal text-foreground outline-none focus:border-brand-teal"
                />
              </label>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-brand-green px-6 py-5 text-lg font-bold text-brand-green-foreground transition-opacity hover:opacity-90"
              >
                Confirmar participação
              </button>
            </form>
          </>
        ) : (
          <div className="rounded-xl border border-brand-green/40 bg-brand-green/10 p-8 text-center">
            <p className="text-3xl font-extrabold text-brand-green-dark">✓ Tudo certo!</p>
            <p className="mt-4 text-base leading-relaxed text-foreground">
              Registramos sua participação. Lembre-se de enviar o link para pelo menos 5 amigos no
              WhatsApp para garantir a proposta especial.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Entraremos em contato pelo e-mail e celular informados.
            </p>
          </div>
        )}
      </main>

      <LegalFooter />
    </div>
  );
}
