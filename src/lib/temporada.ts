// Tema de Natal: liga sozinho em 1º/12 e sai em 1º/1 (pedido de 17/11/2026,
// que trocou o fim em 6/1 aprovado antes no mesmo dia), no horário de Brasília. Mudar as datas é mudar
// só as duas constantes abaixo; o resto do site lê daqui.
//
// Duas fases:
// - "familia" (1º a 25/12): faixa "Família nova";
// - "festas" (26/12 a 31/12): a faixa vira "Boas festas".
//
// Quem decide o visual é o atributo `data-tema="natal"` no <html>, posto pelo
// script SCRIPT_DO_TEMA antes da primeira pintura, em todas as páginas, inclusive
// as estáticas. Sem script (ou fora da data), o site fica como sempre foi.
//
// Prévia fora da data: abra qualquer página com `?tema=natal` (ou `?tema=festas`).
// A prévia vale no endereço que contém `?tema=`; o endereço normal segue o calendário.

export const NATAL_INICIO = { mes: 12, dia: 1 } as const;
/** Último dia com tema. Em 1º/1 o site já amanhece sem a faixa. */
export const NATAL_FIM = { mes: 12, dia: 31 } as const;
/** Último dia da fase "Família nova". Do dia seguinte até NATAL_FIM, "Boas festas". */
export const NATAL_VIRADA = { mes: 12, dia: 25 } as const;

export type FaseDoNatal = "familia" | "festas" | null;

const FUSO = "America/Sao_Paulo";
const md = (d: { mes: number; dia: number }) => d.mes * 100 + d.dia;
const INICIO = md(NATAL_INICIO);
const FIM = md(NATAL_FIM);
const VIRADA = md(NATAL_VIRADA);

/**
 * Fase do Natal num mês/dia (MMDD). Funciona com o fim no mesmo ano (31/12) ou
 * depois da virada (ex.: 6/1), para a data poder voltar a mudar só na constante.
 */
export function faseNoDia(mmdd: number): FaseDoNatal {
  if (mmdd >= INICIO && mmdd <= VIRADA) return "familia";
  if (FIM >= INICIO ? mmdd > VIRADA && mmdd <= FIM : mmdd > VIRADA || mmdd <= FIM) return "festas";
  return null;
}

/** Fase do Natal agora, no horário de Brasília. */
export function faseDoNatal(agora: Date = new Date()): FaseDoNatal {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO,
    month: "numeric",
    day: "numeric",
  }).formatToParts(agora);
  const mes = Number(partes.find((p) => p.type === "month")?.value);
  const dia = Number(partes.find((p) => p.type === "day")?.value);
  return faseNoDia(mes * 100 + dia);
}

// A mesma regra de faseNoDia, em JavaScript puro, para rodar no <head>.
// `faseNoDia` e este texto precisam concordar: o teste em
// tests/unit/temporada.test.ts executa os dois e compara dia a dia.
export const SCRIPT_DO_TEMA = `(() => {
  const relogio = new Intl.DateTimeFormat("en-US", {
    timeZone: "${FUSO}", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23",
  });
  const html = document.documentElement;
  let timer;

  function atualizar() {
    clearTimeout(timer);
    const agora = new Date();
    const { month, day, hour, minute, second } = Object.fromEntries(
      relogio.formatToParts(agora).map(({ type, value }) => [type, Number(value)])
    );
    const n = month * 100 + day;
    const fase = n >= ${INICIO} && n <= ${VIRADA} ? "familia"
      : (${FIM >= INICIO ? `n > ${VIRADA} && n <= ${FIM}` : `n > ${VIRADA} || n <= ${FIM}`}) ? "festas" : "normal";
    const previa = new URLSearchParams(location.search).get("tema");
    const tema = previa === "natal" ? "familia"
      : ["familia", "festas", "normal"].includes(previa) ? previa : fase;

    if (tema === "normal") {
      html.removeAttribute("data-tema");
      html.removeAttribute("data-natal-fase");
    } else {
      html.setAttribute("data-tema", "natal");
      html.setAttribute("data-natal-fase", tema);
    }

    const decorrido = ((hour * 60 + minute) * 60 + second) * 1000 + agora.getMilliseconds();
    timer = setTimeout(atualizar, 86_400_000 - decorrido + 25);
  }

  atualizar();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) atualizar();
  });
  window.addEventListener("pageshow", atualizar);
  window.addEventListener("popstate", atualizar);
})();`;
