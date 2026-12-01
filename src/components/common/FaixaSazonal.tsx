import Link from "next/link";

import { LOCALIZED_PAGES, type SiteLanguage } from "@/lib/site-language";

// Faixa do tema de Natal, no alto de todas as páginas públicas. Sai sempre no
// HTML, mas fica escondida pelo CSS; só aparece com `data-tema="natal"` no
// <html>, que o script de src/lib/temporada.ts põe antes da primeira pintura.
// Por isso ela não empurra a página depois de carregada.
//
// As frases não prometem data de entrega: isso o canil ainda não confirmou.

function Estrela() {
  return (
    <svg className="faixa-natal-estrela" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2l2.6 6.9L22 9.3l-5.8 4.6 2 7.1L12 17l-6.2 4 2-7.1L2 9.3l7.4-.4z" fill="currentColor" />
    </svg>
  );
}

function PapaiNoel() {
  return (
    <svg className="faixa-natal-papai-noel" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M8 43c1-8 6-12 16-12s15 4 16 12" fill="#842030" stroke="#f6dc9a" strokeWidth="1.5" />
      <path d="M11 29c0-9 5-14 13-14s13 5 13 14v4H11z" fill="#f1c49f" />
      <path d="M12 28c2-3 5-5 12-5s10 2 12 5c1 6-1 13-5 16-2 2-5 3-7 3s-5-1-7-3c-4-3-6-10-5-16z" fill="#fff8ec" />
      <path d="M9 22C10 12 16 6 25 5c8-1 14 4 16 13-5 0-9-2-12-5-4 4-10 7-20 9z" fill="#a51f2d" />
      <path d="M9 21c8-4 23-6 32-1l-1 6c-9-3-21-2-31 2z" fill="#fff8ec" stroke="#e8c56f" strokeWidth="1" />
      <circle cx="37" cy="8" r="5" fill="#fff8ec" stroke="#e8c56f" strokeWidth="1" />
      <circle cx="20" cy="28" r="1" fill="#50101c" />
      <circle cx="28" cy="28" r="1" fill="#50101c" />
      <path d="M16 32c2-4 5-5 8-2 3-3 6-2 8 2-2 2-5 3-8 3s-6-1-8-3z" fill="#fff" />
      <circle cx="24" cy="31" r="2" fill="#e69a75" />
    </svg>
  );
}

export default function FaixaSazonal({ language = "pt-BR" }: { language?: SiteLanguage }) {

  return (
    <div className="faixa-natal" role="region" aria-label={{ "pt-BR": "Recado de fim de ano", en: "Holiday message", es: "Mensaje de fin de año" }[language]}>
      <p className="faixa-natal-familia">
        <PapaiNoel />
        <Estrela />
        <Link href={LOCALIZED_PAGES.puppies[language]}>
          {{
            "pt-BR": <><strong>Feliz Natal!</strong> Que sua casa se encha de amor, alegria e patinhas felizes.</>,
            en: <><strong>Merry Christmas!</strong> May your home be filled with love, joy and happy paws.</>,
            es: <><strong>¡Feliz Navidad!</strong> Que tu hogar se llene de amor, alegría y patitas felices.</>,
          }[language]}
        </Link>
        <Estrela />
        <PapaiNoel />
      </p>
      <p className="faixa-natal-festas">
        <PapaiNoel />
        <Estrela />
        <span>
          {{
            "pt-BR": <><strong>Boas festas!</strong> Que o novo ano traga saúde, união e muitos momentos felizes.</>,
            en: <><strong>Happy holidays!</strong> May the new year bring health, togetherness and many joyful moments.</>,
            es: <><strong>¡Felices fiestas!</strong> Que el nuevo año traiga salud, unión y muchos momentos felices.</>,
          }[language]}
        </span>
        <Estrela />
        <PapaiNoel />
      </p>
    </div>
  );
}
