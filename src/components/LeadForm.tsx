"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { LEAD_FORM_COPY } from "@/components/lead-form-copy";
import { buttonVariants } from "@/components/ui/button";
import { getFirstTouch, getLastTouch } from "@/lib/attribution";
import { cn } from "@/lib/cn";
import { rememberLeadConversion, trackLeadAdsConversion } from "@/lib/conversions";
import { publicarTelefoneParaConversao } from "@/lib/enhanced-conversions";
import { trackLeadFormSubmit } from "@/lib/events";
import { getClickId } from "@/lib/gclid";
import { confirmedLeadId } from "@/lib/lead-confirmation";
import type { SiteLanguage } from "@/lib/site-language";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type LeadFormContext = {
  pageType?: string;
  slug?: string;
  color?: string;
  city?: string;
  intent?: string;
};

type Props = {
  context?: LeadFormContext;
  className?: string;
  language?: SiteLanguage;
};

// Validação do formulário (LGPD + campos de qualificação)
const buildSchema = (copy: (typeof LEAD_FORM_COPY)[SiteLanguage]) => z.object({
  nome: z.string().min(2, copy.nameError),
  telefone: z
    .string()
    .min(10, copy.phoneError)
    .regex(/^\d{10,11}$/, copy.digitsError),
  cidade: z.union([z.string().min(2, copy.cityError), z.literal("")]).optional(),
  estado: z.union([
    z.enum(["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"]),
    z.literal(""),
  ]).optional(),
  sexo_preferido: z
    .enum(["macho", "femea", "tanto_faz"], {
      error: copy.sexError,
    })
    .optional().or(z.literal("")).transform((value) => value || undefined),
  cor_preferida: z.string().optional(),
  prazo_aquisicao: z
    .enum(["imediato", "1_mes", "2_3_meses", "3_mais"], {
      error: copy.timeframeError,
    })
    .optional().or(z.literal("")).transform((value) => value || undefined),
  mensagem: z.string().optional(),
  gclid: z.string().optional(),
  consent_lgpd: z.literal(true, {
    error: copy.consentError,
  }),
});

type FormValues = z.infer<ReturnType<typeof buildSchema>>;
type FormInput = z.input<ReturnType<typeof buildSchema>>;
type SubmitStatus = "idle" | "success" | "error";

export default function LeadForm({ context, className, language = "pt-BR" }: Props) {
  const copy = LEAD_FORM_COPY[language];
  const schema = useMemo(() => buildSchema(copy), [copy]);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<FormInput, undefined, FormValues>({
    resolver: zodResolver(schema),
  });

  const whatsappUTMs = useMemo(
    () => ({
      utmSource: "lead_form",
      utmMedium: "form_main",
      utmCampaign: context?.color
        ? `filhotes_cor_${context.color}`
        : context?.city
          ? `filhotes_cidade_${context.city}`
          : "filhotes",
      utmContent: context?.slug ? `lead_${context.slug}` : "lead_geral",
    }),
    [context?.city, context?.color, context?.slug]
  );

  useEffect(() => {
    // O gclid vai para o banco junto com o lead — é ali que a origem do
    // contato fica registrada. Ele NÃO entra na mensagem do WhatsApp: o
    // cliente não precisa ver identificador de anúncio na própria mensagem.
    // Nos botões de WhatsApp o que vai é um código curto que aponta para o
    // gclid no banco (src/lib/whatsapp-ref.ts).
    setValue("gclid", getClickId() ?? "");
  }, [setValue]);

  const onSubmit = async (data: FormValues) => {
    setStatus("idle");
    setErrorMessage(null);

    try {
      const payload = {
        ...data,
        page: window.location.pathname,
        utm_source: getLastTouch()?.utm_source ?? getFirstTouch()?.utm_source,
        utm_medium: getLastTouch()?.utm_medium ?? getFirstTouch()?.utm_medium,
        utm_campaign: getLastTouch()?.utm_campaign ?? getFirstTouch()?.utm_campaign,
        first_landing_page: getFirstTouch()?.landing_page,
        // Releitura no envio: uma revogação após abrir o formulário deve valer aqui.
        gclid: getClickId(),
        consent_timestamp: new Date().toISOString(),
        consent_version: "1.0",
        page_type: context?.pageType,
        page_slug: context?.slug,
        page_color: context?.color,
        page_city: context?.city,
        page_intent: context?.intent,
      };

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const payloadError = await response.json().catch(() => ({}));
        throw new Error(language !== "pt-BR" ? copy.retry : payloadError?.error || copy.retry);
      }

      // Este é o momento em que o lead existe de verdade — e por isso o único
      // lugar onde a conversão do Ads pode disparar. O id devolvido pela API
      // vai como transaction_id para o Ads reconhecer o mesmo lead caso ele
      // seja contado de novo por outro caminho.
      const leadId = await confirmedLeadId(response);

      // Telefone em hash para as conversões otimizadas do Ads; só com aceite
      // de marketing (ver src/lib/enhanced-conversions.ts).
      await publicarTelefoneParaConversao(data.telefone);
      trackLeadFormSubmit("lead-form-main", leadId);
      trackLeadAdsConversion({ transactionId: leadId });
      rememberLeadConversion(leadId);

      setStatus("success");
      reset();

      setTimeout(() => {
        const initialMessage = {
          "pt-BR": `Olá! Acabei de preencher o formulário no site. Meu nome é *${data.nome}* e estou interessado(a) em conhecer as opções atuais.`,
          en: `Hello! I just submitted the form on your website. My name is *${data.nome}* and I would like to learn about your current options.`,
          es: `¡Hola! Acabo de completar el formulario del sitio. Mi nombre es *${data.nome}* y quisiera conocer las opciones actuales.`,
        };
        const notesLabel = { "pt-BR": "Minhas observações", en: "My notes", es: "Mis comentarios" };
        const mensagemWhatsApp = initialMessage[language] + (data.mensagem ? `\n\n${notesLabel[language]}: ${data.mensagem}` : "");

        const whatsappURL = buildWhatsAppLink({
          message: mensagemWhatsApp,
          ...whatsappUTMs,
        });
        window.open(whatsappURL, "_blank");
      }, 1200);
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        language !== "pt-BR" ? copy.retry : error instanceof Error ? error.message : copy.unexpected
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn(
        "mt-4 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm",
        className
      )}
      noValidate
      aria-live="polite"
    >
      <input type="hidden" {...register("gclid")} />

      {/* Crítica de design de 17/11/2026: os rótulos eram maiúsculas espaçadas, o
          único lugar do site assim, e só cidade e estado diziam "(opcional)".
          Agora todo campo fora nome e WhatsApp avisa que é opcional, e o exemplo
          do WhatsApp deixou de parecer um número já digitado. */}
      {/* Nome e WhatsApp */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contato-nome" className="text-sm font-semibold text-[var(--text)]">
            {copy.name} *
          </label>
          <input
            id="contato-nome"
            type="text"
            autoComplete="name"
            {...register("nome")}
            aria-invalid={errors.nome ? "true" : "false"}
            aria-required="true"
            aria-describedby={errors.nome ? "erro-nome" : undefined}
            className="w-full rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
            placeholder={copy.nameExample}
          />
          {errors.nome && (
            <p id="erro-nome" className="text-sm text-rose-600" role="alert">
              {errors.nome.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contato-telefone"
            className="text-sm font-semibold text-[var(--text)]"
          >
            WhatsApp *
          </label>
          <input
            id="contato-telefone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...register("telefone")}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
              setValue("telefone", digits, { shouldValidate: true });
            }}
            aria-invalid={errors.telefone ? "true" : "false"}
            aria-required="true"
            aria-describedby={errors.telefone ? "erro-telefone" : undefined}
            className="w-full rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
            placeholder={copy.phoneExample}
            maxLength={11}
          />
          <p className="text-xs text-[var(--text-muted)]" aria-live="polite">
            {copy.phoneHint} <span className="font-mono">11999887766</span>
          </p>
          {errors.telefone && (
            <p id="erro-telefone" className="text-sm text-rose-600" role="alert">
              {errors.telefone.message}
            </p>
          )}
        </div>
      </div>

      {/* Cidade e Estado */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contato-cidade" className="text-sm font-semibold text-[var(--text)]">
            {copy.city}
          </label>
          <input
            id="contato-cidade"
            type="text"
            autoComplete="address-level2"
            {...register("cidade")}
            aria-invalid={errors.cidade ? "true" : "false"}
            className="w-full rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
            placeholder={copy.cityExample}
          />
          {errors.cidade && (
            <p className="text-sm text-rose-600" role="alert">
              {errors.cidade.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contato-estado" className="text-sm font-semibold text-[var(--text)]">
            {copy.state}
          </label>
          <select
            id="contato-estado"
            autoComplete="address-level1"
            {...register("estado")}
            aria-invalid={errors.estado ? "true" : "false"}
            className="w-full select-styled rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
            defaultValue=""
          >
            <option value="">{copy.omit}</option>
            {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map((uf) => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </select>
          {errors.estado && (
            <p className="text-sm text-rose-600" role="alert">
              {errors.estado.message}
            </p>
          )}
        </div>
      </div>

      {/* Preferências */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contato-sexo" className="text-sm font-semibold text-[var(--text)]">
            {copy.sex}
          </label>
          <select
            id="contato-sexo"
            {...register("sexo_preferido")}
            className="w-full select-styled rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
          >
            <option value="">{copy.choose}</option>
            <option value="macho">{copy.male}</option>
            <option value="femea">{copy.female}</option>
            <option value="tanto_faz">{copy.either}</option>
          </select>
          {errors.sexo_preferido && (
            <p className="text-sm text-rose-600" role="alert">
              {errors.sexo_preferido.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contato-cor" className="text-sm font-semibold text-[var(--text)]">
            {copy.color}
          </label>
          <input
            id="contato-cor"
            type="text"
            {...register("cor_preferida")}
            className="w-full rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
            placeholder={copy.colorExample}
          />
        </div>
      </div>

      {/* Prazo de aquisição */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contato-prazo" className="text-sm font-semibold text-[var(--text)]">
          {copy.timeframe}
        </label>
        <select
          id="contato-prazo"
          {...register("prazo_aquisicao")}
          className="w-full select-styled rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
        >
          <option value="">{copy.choose}</option>
          <option value="imediato">{copy.soon}</option>
          <option value="1_mes">{copy.oneMonth}</option>
          <option value="2_3_meses">{copy.threeMonths}</option>
          <option value="3_mais">{copy.later}</option>
        </select>
        {errors.prazo_aquisicao && (
          <p className="text-sm text-rose-600" role="alert">
            {errors.prazo_aquisicao.message}
          </p>
        )}
      </div>

      {/* Mensagem */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contato-mensagem" className="text-sm font-semibold text-[var(--text)]">
          {copy.details}
        </label>
        <textarea
          id="contato-mensagem"
          rows={4}
          {...register("mensagem")}
          className="w-full rounded-xl border border-[var(--border)] bg-white/90 px-3 py-2 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40"
          placeholder={copy.detailsExample}
          aria-describedby={errors.mensagem ? "erro-mensagem" : undefined}
        />
        {errors.mensagem && (
          <p id="erro-mensagem" className="text-sm text-rose-600" role="alert">
            {errors.mensagem.message}
          </p>
        )}
      </div>

      {/* Consentimento LGPD */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <input
            id="contato-consent"
            type="checkbox"
            {...register("consent_lgpd")}
            aria-invalid={errors.consent_lgpd ? "true" : "false"}
            aria-required="true"
            aria-describedby="consent-description"
            className="mt-0.5 h-4 w-4 rounded border-[var(--border)] text-[var(--marca-texto)] focus:ring-2 focus:ring-[var(--brand)]/40"
          />
          <label htmlFor="contato-consent" className="text-xs leading-relaxed text-[var(--text-muted)]" id="consent-description">
            {copy.consentStart}{" "}
            <a
              href="/politica-de-privacidade"
              hrefLang="pt-BR"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--marca-texto)] underline hover:no-underline"
            >
              {copy.privacy}
            </a>{" "}
            {copy.consentEnd} *
          </label>
        </div>
        {errors.consent_lgpd && (
          <p className="text-sm text-rose-600" role="alert">
            {errors.consent_lgpd.message}
          </p>
        )}
      </div>

      {/* Prova social + garantia de resposta (CRO: reduz ansiedade antes do clique) */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-xl bg-emerald-50 px-3 py-2">
        <span className="flex items-center gap-1 text-xs text-emerald-800">
          <span aria-hidden="true">⚡</span> {copy.assistance}
        </span>
        <span className="hidden text-emerald-300 sm:inline" aria-hidden="true">·</span>
        <span className="flex items-center gap-1 text-xs text-emerald-800">
          <span aria-hidden="true">🐾</span> {copy.delivery}
        </span>
      </div>

      {/* Submit e feedback */}
      <div className="space-y-3">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className={cn(
            buttonVariants({ variant: "solid", size: "lg" }),
            // `!whitespace-normal`: o buttonVariants traz `whitespace-nowrap`,
            // pensado para rótulos curtos. Aqui o rótulo tem 38 caracteres e,
            // sem quebra, o mínimo intrínseco do botão era 288px — mais do que
            // cabe dentro do padding do formulário em tela de 320px, e a página
            // inteira ia para 350px de largura. O `!` é necessário porque o
            // `cn` deste projeto só concatena (não é tailwind-merge), então sem
            // ele o `nowrap` venceria pela ordem do CSS gerado.
            "w-full !whitespace-normal justify-center gap-2 rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] shadow-md transition hover:brightness-110 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-70"
          )}
        >
          {isSubmitting && (
            <svg
              className="animate-spin-fast h-4 w-4 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          )}
          {isSubmitting ? copy.sending : copy.submit}
        </button>

        <div className="text-xs text-[var(--text-muted)]" aria-live="polite">
          {status === "success" && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-emerald-900">
              {copy.success}
            </p>
          )}
          {status === "error" && errorMessage && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-rose-600">
              {copy.failure} {errorMessage}
            </p>
          )}
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          {copy.data}
        </p>
      </div>
    </form>
  );
}
