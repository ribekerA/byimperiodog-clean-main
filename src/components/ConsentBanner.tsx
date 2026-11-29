'use client';
import { Cookie, Settings, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import {
  getCurrentConsent,
  hasConsent,
  OPEN_CONSENT_EVENT,
  requiresConsentReload,
  saveConsent,
  type ConsentPreferences,
} from '@/lib/consent';
import type { SiteLanguage } from '@/lib/site-language';

const COOKIE_COPY = {
  "pt-BR": {
    title: "Cookies e privacidade",
    intro: "Cookies opcionais de análise e marketing só com sua escolha. Aceite, rejeite ou personalize.",
    learn: "Saiba mais",
    prefs: "Preferências",
    reject: "Rejeitar",
    accept: "Aceitar Todos",
    settingsTitle: "Preferências de Cookies",
    close: "Fechar configurações",
    settingsIntro: "Você pode mudar sua escolha a qualquer momento. Alterar permissões de tags já carregadas recarrega a página para aplicar a preferência.",
    necessary: "Necessários",
    always: "Sempre ativo",
    necessaryHint: "Essenciais para o funcionamento do site (autenticação, carrinho, segurança).",
    necessaryLabel: "Cookies necessários sempre ativos",
    functional: "Funcionais",
    functionalHint: "Lembram suas preferências (tema, idioma) para melhorar sua experiência.",
    analytics: "Analytics",
    analyticsHint: "Nos ajudam a entender como você usa o site (Google Analytics, Hotjar, Clarity).",
    marketing: "Marketing",
    marketingHint: "Permitem anúncios personalizados (Facebook, TikTok, Pinterest, LinkedIn).",
    rejectAll: "Rejeitar Todos",
    save: "Salvar Preferências",
    functionalLabel: "Cookies funcionais",
    analyticsLabel: "Cookies de analytics",
    marketingLabel: "Cookies de marketing",
    enabled: "ativados",
    disabled: "desativados",
  },
  en: {
    title: "Cookies and privacy",
    intro: "You can accept, reject, or customize optional analytics and marketing cookies.",
    learn: "Privacy policy (Portuguese)",
    prefs: "Preferences",
    reject: "Reject",
    accept: "Accept all",
    settingsTitle: "Cookie preferences",
    close: "Close settings",
    settingsIntro: "You can change your choice at any time. The page reloads if a change affects tags that have already loaded.",
    necessary: "Necessary",
    always: "Always on",
    necessaryHint: "Essential for the website to work securely.",
    necessaryLabel: "Necessary cookies are always on",
    functional: "Functional",
    functionalHint: "Remember preferences and support optional site features.",
    analytics: "Analytics",
    analyticsHint: "Help us understand how people use the website (Google Analytics, Hotjar, and Clarity).",
    marketing: "Marketing",
    marketingHint: "Support personalized ads (Facebook, TikTok, Pinterest, and LinkedIn).",
    rejectAll: "Reject all",
    save: "Save preferences",
    functionalLabel: "Functional cookies",
    analyticsLabel: "Analytics cookies",
    marketingLabel: "Marketing cookies",
    enabled: "enabled",
    disabled: "disabled",
  },
  es: {
    title: "Cookies y privacidad",
    intro: "Puedes aceptar, rechazar o configurar las cookies opcionales de análisis y marketing.",
    learn: "Política de privacidad (portugués)",
    prefs: "Preferencias",
    reject: "Rechazar",
    accept: "Aceptar todo",
    settingsTitle: "Preferencias de cookies",
    close: "Cerrar configuración",
    settingsIntro: "Puedes cambiar tu elección en cualquier momento. Si el cambio afecta a etiquetas ya cargadas, la página se volverá a cargar.",
    necessary: "Necesarias",
    always: "Siempre activas",
    necessaryHint: "Son esenciales para que el sitio funcione de forma segura.",
    necessaryLabel: "Cookies necesarias siempre activas",
    functional: "Funcionales",
    functionalHint: "Recuerdan tus preferencias y permiten funciones opcionales del sitio.",
    analytics: "Análisis",
    analyticsHint: "Nos ayudan a entender cómo se usa el sitio (Google Analytics, Hotjar y Clarity).",
    marketing: "Marketing",
    marketingHint: "Permiten la publicidad personalizada (Facebook, TikTok, Pinterest y LinkedIn).",
    rejectAll: "Rechazar todo",
    save: "Guardar preferencias",
    functionalLabel: "Cookies funcionales",
    analyticsLabel: "Cookies de análisis",
    marketingLabel: "Cookies de marketing",
    enabled: "activadas",
    disabled: "desactivadas",
  },
};

export default function ConsentBanner({ language = "pt-BR" }: { language?: SiteLanguage }) {
  const copy = COOKIE_COPY[language];
  const bannerRef = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    functional: true,
  });

  useEffect(() => {
    const hydrationTimer = setTimeout(() => {
      // A leitura acontece depois da hidratação para que o HTML do servidor não
      // dependa do localStorage e permaneça igual ao primeiro render do cliente.
      setShow(!hasConsent());
      setPreferences(getCurrentConsent());
    }, 0);

    return () => clearTimeout(hydrationTimer);
  }, []);

  // Permite reabrir o painel a qualquer momento (link "Preferências de cookies"
  // no rodapé). É o que sustenta a promessa de revogação na política de privacidade.
  useEffect(() => {
    const reopen = () => {
      setPreferences(getCurrentConsent());
      setShow(true);
      setShowSettings(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  useEffect(() => {
    const element = bannerRef.current;
    if (!show || !element) return;
    const update = () => document.documentElement.style.setProperty('--consent-banner-height', `${element.getBoundingClientRect().height}px`);
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(element);
    return () => { observer?.disconnect(); document.documentElement.style.removeProperty('--consent-banner-height'); };
  }, [show, showSettings]);

  const applyPreferences = (next: ConsentPreferences) => {
    const reload = requiresConsentReload(getCurrentConsent(), next);
    saveConsent(next);
    setShow(false);
    setShowSettings(false);
    if (reload) window.location.reload();
  };

  const handleAcceptAll = () => applyPreferences({ necessary: true, analytics: true, marketing: true, functional: true });
  const handleRejectAll = () => applyPreferences({ necessary: true, analytics: false, marketing: false, functional: false });

  const handleSavePreferences = () => {
    applyPreferences(preferences);
  };

  const toggleCategory = (category: keyof ConsentPreferences) => {
    if (category === 'necessary') return; // Não pode desabilitar necessários

    setPreferences((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  if (!show) return null;

  return (
      <div
        ref={bannerRef}
        className="fixed bottom-0 left-0 right-0 z-[9999] max-h-[85dvh] overflow-y-auto bg-white border-t border-zinc-200 shadow-2xl"
        role="dialog"
        aria-labelledby="consent-title"
        aria-describedby="cookie-consent-description"
      >
        <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 sm:py-4 lg:px-8">
          {!showSettings ? (
            // Banner simples. No celular ele cobria um quarto da primeira tela, em
            // cima dos filhotes e do preço (17/11/2026): lá o ícone e o título
            // saem da vista (o título continua para o leitor de tela, que é quem
            // usa o aria-labelledby) e o texto ocupa a largura toda. Em telas de
            // 375 px ou menos os três botões quebravam em duas linhas e o banner
            // media 154 px; agora dividem uma linha só (a engrenagem sai abaixo
            // de sm) para o banner ficar em até 110 px.
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-start gap-3 flex-1">
                <Cookie className="hidden h-6 w-6 text-brand shrink-0 mt-1 sm:block" aria-hidden="true" />
                <div>
                  <h2 id="consent-title" className="sr-only text-lg font-semibold text-zinc-900 sm:not-sr-only">
                    {copy.title}
                  </h2>
                  <p id="cookie-consent-description" className="text-sm text-zinc-600 leading-snug sm:mt-1 sm:leading-relaxed">
                    {copy.intro}{' '}
                    <Link
                      href="/politica-de-privacidade"
                      hrefLang="pt-BR"
                      prefetch={false}
                      className="underline hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 rounded"
                    >
                      {copy.learn}
                    </Link>
                  </p>
                </div>
              </div>

              <div className="grid w-full grid-cols-3 items-center gap-2 sm:flex sm:w-auto sm:gap-3">
                <button
                  onClick={() => setShowSettings(true)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap px-2 py-2 sm:px-4 text-sm max-[359px]:px-1 max-[359px]:text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 transition"
                >
                  <Settings className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                  {copy.prefs}
                </button>
                <button
                  onClick={handleRejectAll}
                  className="min-h-10 whitespace-nowrap px-2 py-2 sm:px-4 text-sm max-[359px]:px-1 max-[359px]:text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 transition"
                >
                  {copy.reject}
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="min-h-10 whitespace-nowrap px-2 py-2 sm:px-4 text-sm max-[359px]:px-1 max-[359px]:text-xs font-semibold text-white bg-brand rounded-lg hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 transition shadow-sm"
                >
                  {copy.accept}
                </button>
              </div>
            </div>
          ) : (
            // Configurações detalhadas
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 id="consent-title" className="text-lg font-semibold text-zinc-900">
                  {copy.settingsTitle}
                </h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-2 text-zinc-500 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  aria-label={copy.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p id="cookie-consent-description" className="text-sm text-zinc-600">{copy.settingsIntro}</p>
              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                {/* Necessários */}
                <div className="flex items-start justify-between p-4 bg-zinc-50 rounded-lg border border-zinc-200">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-zinc-900">{copy.necessary}</h3>
                      <span className="text-xs px-2 py-0.5 bg-zinc-200 text-zinc-700 rounded-full">
                        {copy.always}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-600">
                      {copy.necessaryHint}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={true}
                    disabled
                    className="mt-1 h-5 w-5 rounded text-brand cursor-not-allowed opacity-50"
                    aria-label={copy.necessaryLabel}
                  />
                </div>

                {/* Funcionais */}
                <div className="flex items-start justify-between p-4 bg-white rounded-lg border border-zinc-200">
                  <div className="flex-1">
                    <h3 className="font-semibold text-zinc-900">{copy.functional}</h3>
                    <p className="mt-1 text-sm text-zinc-600">
                      {copy.functionalHint}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCategory('functional')}
                    className="mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                    aria-label={`${copy.functionalLabel} ${preferences.functional ? copy.enabled : copy.disabled}`}
                  >
                    <div
                      className={`relative w-11 h-6 rounded-full transition ${
                        preferences.functional ? 'bg-brand' : 'bg-zinc-300'
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          preferences.functional ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                </div>

                {/* Analytics */}
                <div className="flex items-start justify-between p-4 bg-white rounded-lg border border-zinc-200">
                  <div className="flex-1">
                    <h3 className="font-semibold text-zinc-900">{copy.analytics}</h3>
                    <p className="mt-1 text-sm text-zinc-600">
                      {copy.analyticsHint}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCategory('analytics')}
                    className="mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                    aria-label={`${copy.analyticsLabel} ${preferences.analytics ? copy.enabled : copy.disabled}`}
                  >
                    <div
                      className={`relative w-11 h-6 rounded-full transition ${
                        preferences.analytics ? 'bg-brand' : 'bg-zinc-300'
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          preferences.analytics ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                </div>

                {/* Marketing */}
                <div className="flex items-start justify-between p-4 bg-white rounded-lg border border-zinc-200">
                  <div className="flex-1">
                    <h3 className="font-semibold text-zinc-900">{copy.marketing}</h3>
                    <p className="mt-1 text-sm text-zinc-600">
                      {copy.marketingHint}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCategory('marketing')}
                    className="mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                    aria-label={`${copy.marketingLabel} ${preferences.marketing ? copy.enabled : copy.disabled}`}
                  >
                    <div
                      className={`relative w-11 h-6 rounded-full transition ${
                        preferences.marketing ? 'bg-brand' : 'bg-zinc-300'
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          preferences.marketing ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-zinc-200">
                <button
                  onClick={handleRejectAll}
                  className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 transition"
                >
                  {copy.rejectAll}
                </button>
                <button
                  onClick={handleSavePreferences}
                  className="px-4 py-2 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 transition shadow-sm"
                >
                  {copy.save}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}
