/** Regras puras de organização, evento, equipe e convite (feature 07, ADR 0025). Sem I/O. */
export { TIPOS_DE_EVENTO } from './campos-do-evento.ts';
export { PAPEIS_EVENTO, PAPEIS_ORGANIZACAO, validarConvite, validarEmailDeConvite, validarMembro, validarPapeis } from './equipe.ts';
export type { DadosConvite, DadosMembro, PapelEvento } from './equipe.ts';
export { validarAlteracaoDeEvento, validarNovoEvento, validarOrganizacao } from './evento.ts';
export { DESCRICAO_DOS_PAPEIS, NOMES_DOS_PAPEIS, textoDoConvite } from './papeis.ts';
export type { Convite } from './papeis.ts';
export { ARREDONDAMENTOS, FONTES, PALETA, validarTema } from './tema.ts';
export type { Tema } from './tema.ts';
export { validarTermos } from './termos.ts';
