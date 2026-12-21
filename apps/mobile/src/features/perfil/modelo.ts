/** Regras da Ajuda, sem tela: o que avisar antes de sair da conta. */

/** Texto da confirmação de saída. Com fila pendente, diz quantas entradas se perdem (relatório U4). */
export function avisoDeSaida(pendentes: number): { titulo: string; mensagem: string; confirmar: string } {
  if (pendentes > 0) {
    const quantas = pendentes === 1 ? '1 entrada registrada neste celular ainda não foi enviada' : `${pendentes} entradas registradas neste celular ainda não foram enviadas`;
    return {
      titulo: 'Há entradas na fila',
      mensagem: `${quantas}. Se sair agora, elas se perdem. Conecte à internet e espere a fila zerar antes de sair.`,
      confirmar: 'Sair e perder a fila',
    };
  }
  return { titulo: 'Sair da conta?', mensagem: 'Seu ingresso e as listas da equipe saem deste celular. Para voltar, basta entrar de novo com o seu e-mail.', confirmar: 'Sair' };
}


/** O que o leitor de tela ouve no cartão da conta: o e-mail só quando é diferente do nome. */
export function rotuloDaConta(nome: string, email?: string): string {
  if (!nome) return 'Você entrou.';
  return `Você entrou como ${nome}${email && email !== nome ? `, ${email}` : ''}.`;
}

/** Mensagem da falha que a pessoa entende, com um texto padrão quando o erro não diz nada. */
export const mensagemDoErro = (erro: unknown, padrao: string): string => (erro instanceof Error && erro.message ? erro.message : padrao);
