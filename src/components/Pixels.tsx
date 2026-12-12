import PixelsByConsent from "@/components/PixelsByConsent";
import {
  getPixelsSettings,
  resolveActiveEnvironment,
  type PixelsSettings,
} from "@/lib/pixels";

/**
 * Codigo guardado no servidor (variaveis da Cloudflare), lido em tempo de
 * execucao. A chave montada evita que o build troque o valor por um fixo.
 * So Analytics e Tag Manager: pixels de Meta e TikTok continuam so pelo painel.
 */
function codigoDoServidor(nome: "GA4_ID" | "GTM_ID"): string | undefined {
  const chave = ["NEXT", "PUBLIC", nome].join("_");
  const valor = (process.env[chave] ?? "").trim();
  // "G-XXXXXXXXXX" e afins sao exemplos, nao codigos reais.
  if (!valor || /^(G|GTM)-X+$/i.test(valor)) return undefined;
  return valor;
}

type PixelsProps = {
  isAdminRoute: boolean;
  settings?: PixelsSettings;
};

export async function Pixels({ isAdminRoute, settings }: PixelsProps) {
  if (isAdminRoute) return null;

  const data = settings ?? (await getPixelsSettings());
  const { config } = resolveActiveEnvironment(data);

  // O painel manda; quando ele vem vazio, vale o codigo guardado na Cloudflare.
  const gtmId = config.gtmId || codigoDoServidor("GTM_ID");
  const ga4Id = config.ga4Id || codigoDoServidor("GA4_ID");
  const useGTM = Boolean(gtmId);

  return (
    <PixelsByConsent
      isAdminRoute={false}
      useGTM={useGTM}
      GTM_ID={gtmId ?? undefined}
      GA4_ID={ga4Id ?? undefined}
      FB_ID={config.metaPixelId ?? undefined}
      TT_ID={config.tiktokPixelId ?? undefined}
      PIN_ID={config.pinterestId ?? undefined}
      HOTJAR_ID={config.hotjarId ?? undefined}
      CLARITY_ID={config.clarityId ?? undefined}
      ADS_ID={config.googleAdsId ?? undefined}
      ADS_LABEL={config.googleAdsConversionLabel ?? undefined}
      ADS_WHATSAPP_LABEL={config.googleAdsWhatsAppLabel ?? undefined}
    />
  );
}

export default Pixels;
