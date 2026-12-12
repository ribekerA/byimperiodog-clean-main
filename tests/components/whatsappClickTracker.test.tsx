import { act, cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import WhatsAppClickTracker from "@/components/tracking/WhatsAppClickTracker";
import { acceptAllConsent, rejectAllConsent } from "@/lib/consent";
import { registerAdsAccount } from "@/lib/conversions";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

// Componentes compilados com o runtime classico procuram React no escopo global.
(globalThis as unknown as { React?: typeof React }).React = React;

const LINK_DO_CANIL = `https://wa.me/${WHATSAPP_NUMBER}?text=Ol%C3%A1`;

/**
 * O teste que existe para impedir a conversão dobrada.
 *
 * O Google Ads relatar duas conversões para o mesmo toque é um erro caro e
 * silencioso: o Lances Inteligentes passa a achar que o clique converte o dobro
 * e gasta mais por ele. As causas clássicas são todas de código — onClick de
 * medição somado a um ouvinte global, componente pai e filho medindo o mesmo
 * clique, gtag disparando junto com uma tag do GTM. Por isso aqui não se checa
 * "o evento saiu": checa-se QUANTAS VEZES saiu.
 */
let chamadasGtag: Array<{ nome: string; params: Record<string, unknown> }> = [];

function eventos(nome: string) {
  return chamadasGtag.filter((c) => c.nome === nome);
}

function eventosDataLayer(nome: string): Array<Record<string, unknown>> {
  const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
  return dataLayer.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null && (item as Record<string, unknown>).event === nome,
  );
}

function impedirNavegacao(evento: Event) {
  evento.preventDefault();
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  chamadasGtag = [];
  (window as unknown as { dataLayer: unknown[] }).dataLayer = [];

  (window as unknown as { gtag: (...args: unknown[]) => void }).gtag = (
    ...args: unknown[]
  ) => {
    if (args[0] === "event") {
      chamadasGtag.push({
        nome: String(args[1]),
        params: (args[2] ?? {}) as Record<string, unknown>,
      });
    }
  };

  acceptAllConsent();
  registerAdsAccount({
    adsId: "AW-123456789",
    leadLabel: "label-de-lead",
    whatsappLabel: "label-do-whatsapp",
    useGTM: false,
  });

  // Sem isto o ambiente de teste tenta navegar de verdade ao clicar no <a>.
  document.addEventListener("click", impedirNavegacao);
});

afterEach(() => {
  document.removeEventListener("click", impedirNavegacao);
  cleanup();
  delete (window as unknown as { gtag?: unknown }).gtag;
  delete (window as unknown as { dataLayer?: unknown }).dataLayer;
  registerAdsAccount({ adsId: null, leadLabel: null, whatsappLabel: null, useGTM: false });
});

describe("medição de clique em WhatsApp", () => {
  it("A — abrir a página não converte nada", () => {
    render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    expect(chamadasGtag).toHaveLength(0);
  });

  it("B — um clique no CTA principal = 1 evento GA4 + 1 conversão do Ads", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    getByText("Fale pelo WhatsApp").click();

    expect(eventos("whatsapp_click")).toHaveLength(1);
    expect(eventos("conversion")).toHaveLength(1);
    expect(eventos("whatsapp_click")[0].params).toMatchObject({
      channel: "whatsapp",
      cta_location: "hero",
      page_path: "/",
      content_type: "home",
    });
    expect(eventos("conversion")[0].params).toEqual({
      send_to: "AW-123456789/label-do-whatsapp",
    });
  });

  it("C — clicar no ícone dentro do link não conta duas vezes", () => {
    const { getByTestId } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="footer">
          <span data-testid="icone">ícone</span> Fale pelo WhatsApp
        </a>
      </>,
    );

    getByTestId("icone").click();

    expect(eventos("whatsapp_click")).toHaveLength(1);
    expect(eventos("whatsapp_click")[0].params).toMatchObject({ cta_location: "footer" });
  });

  // Vários cards de filhote chamam stopPropagation para o clique no botão não
  // abrir o modal. Na fase de borbulha isso mataria a medição em silêncio.
  it("D — stopPropagation do card não apaga a medição", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <div onClick={(e) => e.stopPropagation()}>
          <a
            href={LINK_DO_CANIL}
            data-wa-placement="puppy_card"
            data-wa-puppy="spitz-alemao-anao-branco-femea"
            onClick={(e) => e.stopPropagation()}
          >
            Consulte disponibilidade
          </a>
        </div>
      </>,
    );

    getByText("Consulte disponibilidade").click();

    expect(eventos("whatsapp_click")).toHaveLength(1);
    expect(eventos("whatsapp_click")[0].params).toMatchObject({
      cta_location: "catalog_card",
      item_id: "spitz-alemao-anao-branco-femea",
    });
  });

  it("E — botão flutuante (não é <a>) conta uma vez por clique real", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <button type="button" data-wa-cta="true" data-wa-placement="floating_button">
          WhatsApp
        </button>
      </>,
    );

    getByText("WhatsApp").click();
    expect(eventos("whatsapp_click")).toHaveLength(1);

    getByText("WhatsApp").click();
    expect(eventos("whatsapp_click")).toHaveLength(2);
  });

  // Compartilhar um artigo não é iniciar atendimento: contar isso como conversão
  // encheria o Ads de gente que nunca falou com o canil.
  it("F — link de compartilhamento (wa.me sem número) não converte", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href="https://wa.me/?text=veja%20esse%20artigo">Compartilhar</a>
        <a href="/filhotes">Ver filhotes</a>
      </>,
    );

    getByText("Compartilhar").click();
    getByText("Ver filhotes").click();

    expect(chamadasGtag).toHaveLength(0);
  });

  it("G — sem consentimento nada é medido", () => {
    rejectAllConsent();

    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    getByText("Fale pelo WhatsApp").click();

    expect(chamadasGtag).toHaveLength(0);
  });

  it("H — não carrega o gclid nos parâmetros do evento", () => {
    window.history.replaceState({}, "", "/?gclid=EAIaIQobChMI-exemplo");

    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    getByText("Fale pelo WhatsApp").click();
    window.history.replaceState({}, "", "/");

    const [evento] = eventos("whatsapp_click");
    expect(JSON.stringify(evento.params)).not.toContain("EAIaIQobChMI");
    expect(evento.params).not.toHaveProperty("gclid");
  });

  it("I — nenhum parâmetro carrega dado pessoal", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="contact_section">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    getByText("Fale pelo WhatsApp").click();

    const chaves = Object.keys(eventos("whatsapp_click")[0].params).sort();
    expect(chaves).toEqual([
      "channel",
      "content_type",
      "cta_location",
      "page_path",
    ]);
  });

  it("J — com GTM, um clique publica um único whatsapp_click no dataLayer", () => {
    registerAdsAccount({
      adsId: "AW-123456789",
      whatsappLabel: "label-do-whatsapp",
      useGTM: true,
    });

    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );

    const link = getByText("Fale pelo WhatsApp");
    expect(link).toHaveAttribute("data-analytics", "whatsapp-click");
    link.click();

    expect(eventosDataLayer("whatsapp_click")).toEqual([
      {
        event: "whatsapp_click",
        channel: "whatsapp",
        cta_location: "hero",
        page_path: "/",
        content_type: "home",
      },
    ]);
    expect(eventosDataLayer("ads_conversion_sent")).toHaveLength(0);
    expect(chamadasGtag).toHaveLength(0);
  });

  it("K — reconhece o protocolo whatsapp:// somente para o número do canil", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={`whatsapp://send?phone=${WHATSAPP_NUMBER}`}>Abrir aplicativo</a>
        <a href="whatsapp://send?phone=5511000000000">Outro número</a>
      </>,
    );

    getByText("Abrir aplicativo").click();
    getByText("Outro número").click();

    expect(eventos("whatsapp_click")).toHaveLength(1);
  });
});

/**
 * O teste E acima usa um <button data-wa-cta> montado à mão, e por isso não
 * pegou o defeito real: o <WhatsAppFloat> de verdade media por conta própria.
 * Um toque saía como DOIS eventos de nomes diferentes — `whatsapp_click`, do
 * ouvinte delegado, e `lead_whatsapp`, do próprio componente. Marcar os dois
 * como conversão contaria uma pessoa como duas, e o segundo nome ainda
 * chamava de "lead" o que é apenas um clique.
 *
 * Aqui o componente real entra em cena. A regra que este bloco protege: quem
 * carrega `data-wa-cta` não mede nada sozinho — quem mede é o ouvinte.
 */
/**
 * O teste F acima cobre o link de compartilhamento — e por isso não pegou o
 * defeito real: o botão de compartilhar do blog não é <a>, é <button>. O
 * guarda `ehLinkDeContato` só rodava no ramo das âncoras, então o botão caía
 * no ramo que dispensa o href, bastava ter `data-wa-cta`. Resultado: um toque
 * em "Compartilhar" saía como `whatsapp_click` de `cta_location: "blog"` e
 * alimentava a conversão de WhatsApp no Ads com gente que nunca falou com o
 * canil.
 *
 * Como no bloco abaixo, aqui entra o componente real: o botão montado à mão é
 * justamente o que deixou passar.
 */
describe("compartilhar do blog — compartilhar não é atendimento", () => {
  it("manda o artigo para quem o visitante escolher, sem virar lead", async () => {
    const { default: ShareButtons } = await import("@/components/blog/ShareButtons");
    const abrir = vi.fn();
    vi.stubGlobal("open", abrir);

    const { getByLabelText } = render(
      <>
        <WhatsAppClickTracker />
        <ShareButtons
          title="Preço do Spitz Alemão Anão"
          url="https://byimperiodog.com.br/blog/preco-spitz-alemao-anao"
        />
      </>,
    );

    const botao = getByLabelText("Compartilhar no WhatsApp");

    // O ouvinte delegado anota todo CTA de contato que encontra. Se este botão
    // aparecer anotado, ele voltou a ser contado como atendimento.
    expect(botao).not.toHaveAttribute("data-analytics", "whatsapp-click");

    botao.click();

    // Compartilhar é compartilhar: nenhum clique de WhatsApp, nenhuma conversão.
    expect(eventos("whatsapp_click")).toHaveLength(0);
    expect(eventos("conversion")).toHaveLength(0);

    // O que sai é um evento de compartilhamento, e só.
    expect(eventos("share")).toHaveLength(1);
    expect(eventos("share")[0].params).toMatchObject({ method: "whatsapp" });

    // E o destino é o seletor de contatos, não a conversa com o canil.
    expect(abrir).toHaveBeenCalledTimes(1);
    const destino = String(abrir.mock.calls[0][0]);
    expect(destino.startsWith("https://wa.me/?text=")).toBe(true);
    expect(destino).not.toContain(WHATSAPP_NUMBER);

    vi.unstubAllGlobals();
  });

  it("um botão que se declara compartilhamento não conta, mesmo com data-wa-cta", () => {
    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <button type="button" data-wa-cta="true" data-track-event="share_whatsapp">
          Compartilhar
        </button>
        <button type="button" data-wa-cta="true" data-wa-placement="floating_button">
          Falar com a criadora
        </button>
      </>,
    );

    getByText("Compartilhar").click();
    expect(eventos("whatsapp_click")).toHaveLength(0);

    // O CTA de verdade continua contando — o guarda não pode ter levado junto.
    getByText("Falar com a criadora").click();
    expect(eventos("whatsapp_click")).toHaveLength(1);
    expect(eventos("whatsapp_click")[0].params).toMatchObject({
      cta_location: "floating_button",
    });
  });
});

describe("botão flutuante real — um toque, um evento", () => {
  it("não emite nenhum evento próprio além do whatsapp_click do ouvinte", async () => {
    const { default: WhatsAppFloat } = await import("@/components/WhatsAppFloat");
    const abrir = vi.fn();
    vi.stubGlobal("open", abrir);

    const { container } = render(
      <>
        <WhatsAppClickTracker />
        <WhatsAppFloat />
      </>,
    );

    // O botão só aparece 3 s depois da carga, de propósito: entrar antes
    // mexeria no CLS. Sem avançar o relógio não há o que clicar.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 3200));
    });

    const botao = container.querySelector<HTMLElement>('[data-wa-cta="true"]');
    expect(botao).not.toBeNull();

    botao!.click();

    // Um toque = um evento de GA4 + uma conversão do Ads. Nada além disso:
    // qualquer terceiro evento aqui é o mesmo toque contado de novo.
    expect(eventos("whatsapp_click")).toHaveLength(1);
    expect(eventos("whatsapp_click")[0].params.cta_location).toBe("floating_button");
    expect(eventos("conversion")).toHaveLength(1);
    expect(chamadasGtag).toHaveLength(2);

    // Os nomes que confundiam clique com lead não podem voltar.
    expect(eventos("lead_whatsapp")).toHaveLength(0);
    expect(eventos("wa_float_click")).toHaveLength(0);

    // O atendimento continua abrindo: medição não pode ter engolido o clique.
    expect(abrir).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  }, 10_000);
});

describe("código curto na mensagem do WhatsApp", () => {
  it("veio de anúncio: o link clicado leva o código; sem anúncio, o link fica igual", async () => {
    const { captureClickId } = await import("@/lib/gclid");
    Object.defineProperty(navigator, "sendBeacon", { value: vi.fn(() => true), configurable: true });

    const { getByText } = render(
      <>
        <WhatsAppClickTracker />
        <a href={LINK_DO_CANIL} data-wa-placement="hero">
          Fale pelo WhatsApp
        </a>
      </>,
    );
    const link = getByText("Fale pelo WhatsApp") as HTMLAnchorElement;

    link.click();
    // Sem anúncio: só o código de origem legível (qual página), sem código curto.
    expect(new URL(link.href).searchParams.get("text")).toBe("Olá [ref: pág. home]");

    window.history.replaceState(null, "", "/?gclid=Cj0KCQabc_DEF-123");
    captureClickId();
    window.history.replaceState(null, "", "/");

    link.click();
    const texto = new URL(link.href).searchParams.get("text") ?? "";
    expect(texto).toMatch(/\(cód\. [2-9A-Z]{5}\)/);
    expect(texto).toContain("[ref: pág. home]");
    expect(link.href).not.toContain("Cj0KCQ");
    // O código não mexe na contagem: dois cliques, duas medições.
    expect(eventos("whatsapp_click")).toHaveLength(2);
  });
});
