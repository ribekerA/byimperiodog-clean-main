import type { SiteLanguage } from "@/lib/site-language";

// Bandeirinhas dos idiomas em SVG: emoji de bandeira não aparece no Windows.
export default function LanguageFlag({ language }: { language: SiteLanguage }) {
  const common = {
    viewBox: "0 0 30 20",
    width: 24,
    height: 16,
    "aria-hidden": true,
    focusable: false,
    className: "block rounded-[2px] shadow-[0_0_0_1px_#0000003d]",
  } as const;

  if (language === "pt-BR") {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#009c3b" />
        <path d="M15 2.5 27.5 10 15 17.5 2.5 10z" fill="#ffdf00" />
        <circle cx="15" cy="10" r="4.4" fill="#002776" />
        <path d="M10.8 9.2c2.8-.6 5.9-.3 8.4 1" stroke="#fff" strokeWidth=".8" fill="none" />
      </svg>
    );
  }

  if (language === "es") {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#aa151b" />
        <rect y="5" width="30" height="10" fill="#f1bf00" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect width="30" height="20" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 20) / 13} width="30" height={20 / 13} fill="#b22234" />
      ))}
      <rect width="13" height={(7 * 20) / 13} fill="#3c3b6e" />
      {[2, 5, 8, 11].map((x) =>
        [2, 4.5, 7, 9.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".55" fill="#fff" />),
      )}
    </svg>
  );
}
