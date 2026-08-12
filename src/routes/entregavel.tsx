import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

import { LegalFooter } from "@/components/LegalFooter";
import { createPixCharge, getPixStatus, type PixCharge } from "@/lib/pix.functions";

export const Route = createFileRoute("/entregavel")({
  head: () => ({
    meta: [
      { title: "Pagamento confirmado — sua solicitação está na fila | Economigo" },
      {
        name: "description",
        content:
          "Recebemos seu pagamento. Devido à alta demanda, sua solicitação entrou em fila com prazo estimado de 27 dias — ou pule a fila pagando a taxa de prioridade via PIX.",
      },
      { property: "og:title", content: "Pagamento confirmado — sua solicitação está na fila" },
      {
        property: "og:description",
        content: "Prazo estimado de 27 dias na fila. Pule a fila e receba com prioridade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Entregavel,
});

const formatCents = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function maskCPF(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
}

function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.replace(/^(\d{0,2})/, "($1");
  if (d.length <= 6) return d.replace(/^(\d{2})(\d{0,4})/, "($1) $2");
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  return d.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
}

const fields = [
  { key: "name", label: "Nome completo", type: "text", placeholder: "João da Silva", maxLength: 80, inputMode: undefined, mask: undefined },
  { key: "email", label: "E-mail", type: "email", placeholder: "voce@email.com", maxLength: 120, inputMode: undefined, mask: undefined },
  { key: "document", label: "CPF", type: "text", placeholder: "000.000.000-00", maxLength: 14, inputMode: "numeric" as const, mask: maskCPF },
  { key: "phone", label: "Telefone com DDD", type: "tel", placeholder: "(11) 99999-9999", maxLength: 15, inputMode: "tel" as const, mask: maskPhone },
];

function Entregavel() {
  const generate = useServerFn(createPixCharge);
  const checkStatus = useServerFn(getPixStatus);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", document: "", phone: "" });
  const [charge, setCharge] = useState<PixCharge | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    if (!charge || approved) return;
    const interval = setInterval(async () => {
      try {
        const result = await checkStatus({
          data: { transactionId: charge.transactionId, offer: "up1" },
        });
        if (result.status === "approved") {
          setApproved(true);
          if (result.upsellUrl) window.location.href = result.upsellUrl;
        }
      } catch {
        /* keep polling */
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [charge, approved, checkStatus]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setCharge(await generate({ data: { ...form, offer: "up1" } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível gerar o PIX.");
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    if (!charge) return;
    await navigator.clipboard.writeText(charge.qrCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-brand-navy px-4 py-6 text-center">
        <span className="text-2xl font-extrabold tracking-tight text-brand-navy-foreground">
          Econo<span className="text-brand-green">migo</span>
        </span>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-5 py-10">
        {!charge ? (
          <>
            <div className="rounded-xl border border-brand-green/40 bg-brand-green/10 p-5 text-center">
              <p className="text-lg font-extrabold text-brand-navy">Pagamento recebido ✓</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Sua taxa de adesão foi confirmada e sua solicitação já está registrada.
              </p>
            </div>

            <h1 className="mt-8 text-center text-2xl font-extrabold text-brand-navy">
              Sua solicitação entrou na fila de análise
            </h1>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              Devido à grande demanda, nosso sistema está congestionado neste momento. Sua
              solicitação será processada por ordem de chegada.
            </p>

            <div className="mt-6 rounded-xl border border-border bg-card p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tempo estimado até a conclusão
              </p>
              <p className="mt-1 text-4xl font-extrabold text-brand-navy">27 dias</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Posição na fila sujeita ao volume de solicitações.
              </p>
            </div>

            <div className="mt-8 rounded-xl border border-brand-teal/40 bg-muted/40 p-5">
              <p className="text-base font-bold text-brand-navy">Quer receber antes?</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Com a taxa de prioridade você pula a fila e sua solicitação é analisada com
                atendimento preferencial, sem esperar os 27 dias.
              </p>
            </div>

            {!showForm ? (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-6 w-full rounded-xl bg-brand-green px-6 py-5 text-lg font-bold text-brand-green-foreground transition-opacity hover:opacity-90"
              >
                Pular a fila agora
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
                {fields.map((field) => (
                  <label
                    key={field.key}
                    className="flex flex-col gap-2 text-sm font-semibold text-foreground"
                  >
                    {field.label}
                    <input
                      required
                      type={field.type}
                      placeholder={field.placeholder}
                      maxLength={field.maxLength}
                      inputMode={field.inputMode}
                      value={form[field.key as keyof typeof form]}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const value = field.mask ? field.mask(raw) : raw.slice(0, field.maxLength);
                        setForm((prev) => ({ ...prev, [field.key]: value }));
                      }}
                      className="rounded-lg border border-border bg-card px-4 py-3 text-base font-normal text-foreground outline-none focus:border-brand-teal"
                    />
                  </label>
                ))}

                {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full rounded-xl bg-brand-green px-6 py-5 text-lg font-bold text-brand-green-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-step-idle disabled:text-muted-foreground"
                >
                  {loading ? "Gerando PIX..." : "Gerar PIX da taxa de prioridade"}
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            <h1 className="text-center text-2xl font-extrabold text-brand-navy">
              {approved ? "Prioridade confirmada!" : "Pague com PIX para pular a fila"}
            </h1>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {approved
                ? "Recebemos seu pagamento. Estamos te redirecionando..."
                : `Escaneie o QR Code ou use o código copia e cola. Valor: ${formatCents(charge.amount)}`}
            </p>

            {!approved && (
              <>
                {charge.qrCode && (
                  <div className="mt-8 flex justify-center">
                    <div className="rounded-xl border border-border bg-white p-3">
                      <QRCodeSVG
                        value={charge.qrCode}
                        size={232}
                        level="M"
                        title="QR Code PIX da taxa de prioridade na fila"
                      />
                    </div>
                  </div>
                )}

                <p className="mt-8 text-sm font-semibold text-foreground">PIX copia e cola</p>
                <p className="mt-2 break-all rounded-lg border border-border bg-muted/50 p-4 text-xs text-muted-foreground">
                  {charge.qrCode}
                </p>

                <button
                  type="button"
                  onClick={copyCode}
                  className="mt-4 w-full rounded-xl bg-brand-teal px-6 py-4 text-base font-bold text-brand-navy-foreground transition-opacity hover:opacity-90"
                >
                  {copied ? "Código copiado ✓" : "Copiar código PIX"}
                </button>

                <p className="mt-4 text-center text-xs text-muted-foreground">
                  Aguardando confirmação do pagamento
                  {charge.expiresAt ? ` — expira em ${charge.expiresAt}` : ""}.
                </p>
              </>
            )}
          </>
        )}
      </main>

      <LegalFooter />
    </div>
  );
}
