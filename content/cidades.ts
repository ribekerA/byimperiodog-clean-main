/**
 * Páginas por cidade (/filhotes/cidade/[cidade]), criadas em 10/12/2026.
 *
 * Regra: cada página fala só do que é verdade para quem mora na cidade — a
 * distância de estrada até o canil em Bragança Paulista e as rodovias do
 * caminho. Não promete entrega na cidade (REGRA_DE_ENTREGA vale igual em todas)
 * e não cita avião nem "todo o Brasil" (domain/public-truth).
 *
 * Distâncias e rodovias: rota de carro calculada em 10/12/2026 no OSRM
 * (OpenStreetMap), centro a centro, arredondadas. São aproximadas e o texto
 * diz isso.
 *
 * A capital paulista e a capital fluminense ficam de fora de propósito: as
 * páginas de estado (/filhotes/sao-paulo e /filhotes/rio-de-janeiro) já
 * respondem por elas, e duas páginas para a mesma busca disputam entre si.
 */
export type Cidade = {
  slug: string;
  nome: string;
  uf: "SP" | "RJ" | "MG" | "PR";
  /** Página do estado, quando existe. */
  estado?: { nome: string; href: string };
  km: number;
  /** Tempo de carro aproximado, em texto. */
  tempo: string;
  /** Frase com o caminho, sem promessa. */
  caminho: string;
  /** Região conhecida, para o texto. */
  regiao: string;
};

const SP = { nome: "São Paulo", href: "/filhotes/sao-paulo" };
const RJ = { nome: "Rio de Janeiro", href: "/filhotes/rio-de-janeiro" };
const MG = { nome: "Minas Gerais", href: "/filhotes/minas-gerais" };

export const CIDADES: readonly Cidade[] = [
  {
    slug: "campinas",
    nome: "Campinas",
    uf: "SP",
    estado: SP,
    km: 66,
    tempo: "cerca de 1 hora",
    caminho: "pela Rodovia Dom Pedro I (SP-065)",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "sao-jose-dos-campos",
    nome: "São José dos Campos",
    uf: "SP",
    estado: SP,
    km: 135,
    tempo: "cerca de 2 horas",
    caminho: "pela Rodovia Dom Pedro I (SP-065)",
    regiao: "região do Vale do Paraíba",
  },
  {
    slug: "sorocaba",
    nome: "Sorocaba",
    uf: "SP",
    estado: SP,
    km: 143,
    tempo: "cerca de 2 horas",
    caminho: "pelas rodovias SP-063, SP-360 e SP-300, passando por Jundiaí e Itu",
    regiao: "Região Metropolitana de Sorocaba",
  },
  // 12/12/2026: Boituva, Extrema e Camanducaia, pedidas pela responsável.
  // Rota OSRM calculada no mesmo dia, centro a centro, arredondada.
  {
    slug: "boituva",
    nome: "Boituva",
    uf: "SP",
    estado: SP,
    km: 155,
    tempo: "cerca de 2 horas e 15 minutos",
    caminho: "pelas rodovias SP-063, SP-360 e SP-300, passando por Jundiaí e Itu",
    regiao: "Região Metropolitana de Sorocaba",
  },
  {
    slug: "santos",
    nome: "Santos",
    uf: "SP",
    estado: SP,
    km: 155,
    tempo: "cerca de 2 horas e meia",
    caminho: "pela Rodovia Fernão Dias até a capital e depois pela Rodovia Anchieta",
    regiao: "Baixada Santista",
  },
  {
    slug: "ribeirao-preto",
    nome: "Ribeirão Preto",
    uf: "SP",
    estado: SP,
    km: 287,
    tempo: "cerca de 4 horas",
    caminho: "pela Rodovia Dom Pedro I até Campinas e depois pela Rodovia Anhanguera",
    regiao: "região do interior paulista",
  },
  // 11/12/2026: cidades próximas pedidas pela responsável. Rota OSRM
  // calculada no mesmo dia, centro a centro, arredondada.
  {
    slug: "atibaia",
    nome: "Atibaia",
    uf: "SP",
    estado: SP,
    km: 25,
    tempo: "cerca de 25 minutos",
    caminho: "pela Rodovia Fernão Dias (BR-381)",
    regiao: "região bragantina",
  },
  {
    slug: "amparo",
    nome: "Amparo",
    uf: "SP",
    estado: SP,
    km: 43,
    tempo: "cerca de 45 minutos",
    caminho: "pela Rodovia SP-095, passando por Tuiuti",
    regiao: "região do Circuito das Águas Paulista",
  },
  {
    slug: "itatiba",
    nome: "Itatiba",
    uf: "SP",
    estado: SP,
    km: 38,
    tempo: "cerca de 40 minutos",
    caminho: "pela Rodovia Alkindar Monteiro Junqueira (SP-063)",
    regiao: "região do Circuito das Frutas",
  },
  {
    slug: "vinhedo",
    nome: "Vinhedo",
    uf: "SP",
    estado: SP,
    km: 55,
    tempo: "cerca de 1 hora",
    caminho: "pela Rodovia Alkindar Monteiro Junqueira (SP-063), passando por Itatiba",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "valinhos",
    nome: "Valinhos",
    uf: "SP",
    estado: SP,
    km: 58,
    tempo: "cerca de 1 hora",
    caminho: "pela Rodovia Alkindar Monteiro Junqueira (SP-063), passando por Itatiba",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "igarata",
    nome: "Igaratá",
    uf: "SP",
    estado: SP,
    km: 71,
    tempo: "cerca de 1 hora",
    caminho: "pela Rodovia Dom Pedro I (SP-065) e pela Rodovia Fernão Dias (BR-381)",
    regiao: "região do Vale do Paraíba",
  },
  {
    slug: "jaguariuna",
    nome: "Jaguariúna",
    uf: "SP",
    estado: SP,
    km: 87,
    tempo: "cerca de 1 hora e 15 minutos",
    caminho: "pela Rodovia Campinas–Mogi Mirim (SP-340) e pela Rodovia Dom Pedro I (SP-065)",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "holambra",
    nome: "Holambra",
    uf: "SP",
    estado: SP,
    km: 98,
    tempo: "cerca de 1 hora e meia",
    caminho: "pela Rodovia Campinas–Mogi Mirim (SP-340) e pela Rodovia Dom Pedro I (SP-065)",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "indaiatuba",
    nome: "Indaiatuba",
    uf: "SP",
    estado: SP,
    km: 98,
    tempo: "cerca de 1 hora e meia",
    caminho: "pela Rodovia Santos Dumont (SP-075) e pela Rodovia Dom Pedro I (SP-065)",
    regiao: "Região Metropolitana de Campinas",
  },
  {
    slug: "sao-caetano-do-sul",
    nome: "São Caetano do Sul",
    uf: "SP",
    estado: SP,
    km: 91,
    tempo: "cerca de 1 hora e meia",
    caminho: "pela Rodovia Fernão Dias (BR-381), passando pela capital",
    regiao: "região do Grande ABC",
  },
  {
    slug: "santana-de-parnaiba",
    nome: "Santana de Parnaíba",
    uf: "SP",
    estado: SP,
    km: 95,
    tempo: "cerca de 1 hora e meia",
    caminho: "pelo Rodoanel e pela Rodovia Fernão Dias (BR-381)",
    regiao: "região de Alphaville, na Grande São Paulo",
  },
  {
    slug: "barueri",
    nome: "Barueri",
    uf: "SP",
    estado: SP,
    km: 110,
    tempo: "cerca de 1 hora e meia",
    caminho: "pela Rodovia Castello Branco (SP-280), o Rodoanel e a Rodovia Fernão Dias (BR-381)",
    regiao: "região de Alphaville, na Grande São Paulo",
  },
  {
    slug: "cotia",
    nome: "Cotia",
    uf: "SP",
    estado: SP,
    km: 111,
    tempo: "cerca de 1 hora e 50 minutos",
    caminho: "pela Rodovia Raposo Tavares (SP-270), o Rodoanel e a Rodovia Fernão Dias (BR-381)",
    regiao: "região da Granja Viana, na Grande São Paulo",
  },
  {
    slug: "niteroi",
    nome: "Niterói",
    uf: "RJ",
    estado: RJ,
    km: 460,
    tempo: "cerca de 6 horas",
    caminho: "pela Rodovia Dom Pedro I e pela Via Dutra (BR-116)",
    regiao: "Região Metropolitana do Rio de Janeiro",
  },
  {
    slug: "petropolis",
    nome: "Petrópolis",
    uf: "RJ",
    estado: RJ,
    km: 495,
    tempo: "cerca de 6 horas e meia",
    caminho: "pela Via Dutra (BR-116), o Arco Metropolitano e a BR-040",
    regiao: "Região Serrana do Rio de Janeiro",
  },
  {
    slug: "extrema",
    nome: "Extrema",
    uf: "MG",
    estado: MG,
    km: 32,
    tempo: "cerca de 35 minutos",
    caminho: "pela Rodovia Fernão Dias (BR-381)",
    regiao: "região do Sul de Minas",
  },
  {
    slug: "camanducaia",
    nome: "Camanducaia",
    uf: "MG",
    estado: MG,
    km: 57,
    tempo: "cerca de 50 minutos",
    caminho: "pela Rodovia Fernão Dias (BR-381), passando por Extrema",
    regiao: "região do Sul de Minas, na Serra da Mantiqueira",
  },
  {
    slug: "belo-horizonte",
    nome: "Belo Horizonte",
    uf: "MG",
    estado: MG,
    km: 506,
    tempo: "cerca de 7 horas",
    caminho: "pela Rodovia Fernão Dias (BR-381), que passa por Bragança Paulista",
    regiao: "capital mineira",
  },
  {
    slug: "uberlandia",
    nome: "Uberlândia",
    uf: "MG",
    estado: MG,
    km: 562,
    tempo: "cerca de 7 horas",
    caminho: "pela Rodovia Anhanguera e pela BR-050",
    regiao: "região do Triângulo Mineiro",
  },
  {
    slug: "juiz-de-fora",
    nome: "Juiz de Fora",
    uf: "MG",
    estado: MG,
    km: 480,
    tempo: "cerca de 7 horas",
    caminho: "pela Rodovia Dom Pedro I e pela Via Dutra (BR-116)",
    regiao: "Zona da Mata mineira",
  },
  {
    slug: "curitiba",
    nome: "Curitiba",
    uf: "PR",
    km: 481,
    tempo: "cerca de 7 horas",
    caminho: "pela Rodovia Fernão Dias, o Rodoanel e a Rodovia Régis Bittencourt (BR-116)",
    regiao: "capital paranaense",
  },
];

export function cidadePorSlug(slug: string): Cidade | undefined {
  return CIDADES.find((c) => c.slug === slug);
}
