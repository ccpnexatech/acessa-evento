/** Regras puras do controle de acesso (feature 08, ADR 0026). Sem I/O. */
export { decidir } from './decisao.ts';
export { MAXIMO_POR_LOTE, validarLeituras } from './leituras.ts';
export type { CredencialDoLeitor, Decisao, Excecao, Leitura, MotivoNegado, Regra, SituacaoLeitura } from './tipos.ts';
export { CATEGORIAS_EMITIDAS, validarConferencia, validarEmissao, validarExcecao, validarMotivo, validarRegras } from './validacao.ts';

/** O documento que a equipe pede na entrada para cada motivo de meia-entrada. */
export const DOCUMENTO_DA_MEIA: Readonly<Record<string, string>> = {
  estudante: 'carteira de estudante',
  idoso: 'documento com foto e data de nascimento',
  pcd: 'documento que comprove a deficiência',
  acompanhante_pcd: 'estar com a pessoa que acompanha',
  jovem_baixa_renda: 'ID Jovem',
  professor: 'comprovante de vínculo como professor',
  doador_sangue: 'carteira de doador de sangue',
};
