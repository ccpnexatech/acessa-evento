/** O começo de cada aviso: a pessoa só completa. */
interface ModeloDeAviso { readonly rotulo: string; readonly titulo: string; readonly dica: string; readonly urgente: boolean }

export const MODELOS_DE_AVISO: readonly [ModeloDeAviso, ...ModeloDeAviso[]] = [
  { rotulo: 'Mudou a sala', titulo: 'Mudou a sala', dica: 'Ex.: a abertura agora é na Sala 4, no mesmo horário', urgente: true },
  { rotulo: 'Vai atrasar', titulo: 'Vai atrasar um pouco', dica: 'Ex.: começa às 10h30', urgente: true },
  { rotulo: 'Já pode entrar', titulo: 'Já pode entrar', dica: 'Ex.: o portão B está aberto', urgente: false },
  { rotulo: 'Outro', titulo: '', dica: 'Conte em uma ou duas frases', urgente: false },
];
