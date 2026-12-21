/**
 * Regras puras do espaço do expositor: os textos de estande, montagem,
 * contrato e credenciais que a tela mostra. Sem React e sem I/O.
 */
import { reais } from '../../shared/formato';
import type { Portal } from './modelo';

type Estande = Portal['estandes'][number];
type Membro = Portal['equipe'][number];
type Contrato = Portal['contratos'][number];

const SITUACAO_DO_ESTANDE: Readonly<Record<string, string>> = { reservado: 'Reservado para você', vendido: 'Vendido' };
const SITUACAO_DA_MONTAGEM: Readonly<Record<string, string>> = { pendente: 'faltam documentos', em_analise: 'em análise pela organização', aprovada: 'aprovada', recusada: 'recusada' };
const TIPO_DE_MONTAGEM: Readonly<Record<string, string>> = { basica: 'Montagem básica da feira', montadora_propria: 'Montadora própria', estande_diferente: 'Estande diferente' };

const formatoDoPrazo = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' });

/** "12 de nov., 18:00" sem o ponto da abreviação. */
export const prazo = (iso: string): string => formatoDoPrazo.format(new Date(iso)).replace('.', '');

const plural = (quantidade: number, singular: string, varios: string): string => `${quantidade} ${quantidade === 1 ? singular : varios}`;

/** O contrato que importa agora: o que espera assinatura, ou o já assinado. */
export const contratoAtual = (contratos: readonly Contrato[]): Contrato | null =>
  contratos.find((candidato) => candidato.situacao === 'enviado') ?? contratos.find((candidato) => candidato.situacao === 'assinado') ?? null;

export const temCredencial = (membro: Membro): boolean => Boolean(membro.credencialId && !membro.credencialRevogada);

export const tituloDoNivel = (resumo: Portal['resumo']): string => (resumo.nivel ? `Nível ${resumo.nivel}` : 'Ainda sem nível');

export const linhasDoNivel = (resumo: Portal['resumo']): readonly (string | null)[] => [
  resumo.estandes
    ? `${plural(resumo.estandes, 'estande vendido', 'estandes vendidos')}, ${resumo.areaM2} m², ${reais(resumo.investimentoCentavos)}.`
    : 'O nível é calculado pelos estandes vendidos, depois do contrato assinado.',
  resumo.proximoNivel ? `Faltam ${reais(resumo.proximoNivel.faltamCentavos)} em estandes para o nível ${resumo.proximoNivel.nome}.` : null,
];

export const linhasDoEstande = (estande: Estande): readonly (string | null)[] => [
  estande.tipo,
  SITUACAO_DO_ESTANDE[estande.situacao] ?? estande.situacao,
  estande.situacao === 'reservado' && estande.reservadoAte ? `Reserva vale até ${prazo(estande.reservadoAte)}. Sem contrato assinado, o estande volta a ficar livre.` : null,
  estande.valorCentavos !== null ? reais(estande.valorCentavos) : null,
];

export const textoDasCredenciais = (portal: Portal): string => {
  const direito = portal.resumo.credenciaisDireito;
  if (!direito) return 'As credenciais são liberadas quando o contrato for assinado.';
  const emitidas = portal.equipe.filter(temCredencial).length;
  return `${plural(direito, 'credencial', 'credenciais')}, ${plural(emitidas, 'usada', 'usadas')}.`;
};

export const linhasDaMontagem = (montagem: Portal['montagem']): readonly (string | null)[] => [
  montagem ? `${TIPO_DE_MONTAGEM[montagem.tipo] ?? montagem.tipo}: ${SITUACAO_DA_MONTAGEM[montagem.situacao] ?? montagem.situacao}.` : 'Ainda não informada.',
  montagem?.observacao ? `Observação da organização: ${montagem.observacao}` : null,
];

export const linhaDaMarca = (perfil: Portal['perfil']): string =>
  (perfil ? `${perfil.nomeExibicao} · ${perfil.publicado ? 'publicada' : 'ainda não publicada'}` : 'Ainda não montada.');

/** Só o responsável assina, e só o contrato aceito dentro do app. */
export const podeAssinar = (contrato: Contrato, responsavel: boolean): boolean => responsavel && contrato.situacao === 'enviado' && contrato.via === 'aceite_no_app';
