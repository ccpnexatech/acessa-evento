/** Regras puras da fila de leituras do portão, iguais no credenciamento e no leitor por ponto. */
export type ConexaoDoPortao = 'online' | 'offline' | 'sincronizando';

export const filaPendente = (naFila: number, conexao: ConexaoDoPortao): boolean => naFila > 0 || conexao === 'offline';

export function textoDaFila(naFila: number, conexao: ConexaoDoPortao): string {
  const semInternet = conexao === 'offline';
  if (naFila === 0) return semInternet ? 'Sem internet. Nada na fila.' : 'Tudo enviado.';
  return `${naFila} na fila${semInternet ? '. Enviamos quando a internet voltar.' : '. Enviando…'}`;
}
