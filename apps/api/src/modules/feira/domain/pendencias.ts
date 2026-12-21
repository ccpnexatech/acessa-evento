/** O que falta ao expositor, em ordem: é a lista de "o que fazer agora" do portal. */

type Linha = Readonly<Record<string, unknown>>;

export interface EspacoDoExpositor {
  readonly estandes: readonly Linha[];
  readonly perfil: Linha | null;
  readonly montagem: Linha | null;
  readonly contratos: readonly Linha[];
}

function pendenciaDaMontagem(montagem: Linha | null): string[] {
  if (!montagem) return ['Informe como será a montagem.'];
  return montagem['situacao'] === 'pendente' ? ['Envie o projeto, a ART ou RRT e aceite o termo de responsabilidade.'] : [];
}

function pendenciaDoContrato(contratos: readonly Linha[]): string[] {
  if (contratos.some((contrato) => contrato['situacao'] === 'assinado')) return [];
  return [contratos.some((contrato) => contrato['situacao'] === 'enviado') ? 'Leia e assine o contrato.' : 'Aguarde o contrato da organização.'];
}

export const pendenciasDoExpositor = ({ estandes, perfil, montagem, contratos }: EspacoDoExpositor): string[] => [
  ...(estandes.length === 0 ? ['Escolha seu estande no mapa.'] : []),
  ...(!perfil ? ['Monte a sua marca no app.'] : []),
  ...pendenciaDaMontagem(montagem),
  ...pendenciaDoContrato(contratos),
];
