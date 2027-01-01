/** O que dizer e o que guardar quando o pagamento falha. Regra pura. */
import { ErroApi } from '../../shared/api/cliente';

/** Sem internet a chave fica guardada, para a nova tentativa não cobrar duas vezes. */
export interface DesfechoDaFalha {
  readonly mensagem: string;
  readonly guardarChave: boolean;
  readonly esgotou: boolean;
}

export function desfechoDaFalha(falha: unknown): DesfechoDaFalha {
  if (falha instanceof ErroApi && falha.status === 0) {
    return { mensagem: 'Sem internet. Seu pedido está guardado: toque de novo quando a conexão voltar. Não cobramos duas vezes.', guardarChave: true, esgotou: false };
  }
  const mensagem = falha instanceof ErroApi ? falha.message : 'Algo deu errado. Tente de novo.';
  return { mensagem, guardarChave: false, esgotou: falha instanceof ErroApi && falha.codigo === 'esgotado' };
}
