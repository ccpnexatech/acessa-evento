/**
 * Pagamento com chave de idempotência: a chave nasce na primeira tentativa e é
 * mantida enquanto o resultado é desconhecido (sem internet), então tocar em
 * "Pagar" de novo não cobra duas vezes. Resposta definitiva ou troca de forma
 * de pagamento gera outra chave.
 */
import { useRef, useState } from 'react';
import type { ApiInscricao, PedidoInscricao } from './api';
import { formatarCartao, luhnValido } from './pagamento';
import type { Ingresso } from './modelo';
import type { Metodo } from './pagamento';
import { desfechoDaFalha } from './regrasDaInscricao';

interface Opcoes {
  readonly slug: string;
  readonly api: ApiInscricao;
  readonly gerarChave: () => string;
  readonly aoEsgotar: () => void;
  readonly aoConcluir: (ingresso: Ingresso) => void;
}

export function usePagamento({ slug, api, gerarChave, aoEsgotar, aoConcluir }: Opcoes) {
  const [metodo, setMetodo] = useState<Metodo>('pix');
  const [cartao, setCartao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const chave = useRef<string | null>(null);

  const trocarMetodo = (novo: Metodo) => {
    setMetodo(novo);
    setErro(null);
    chave.current = null;
  };
  const digitarCartao = (texto: string) => {
    setCartao(formatarCartao(texto));
    chave.current = null;
  };
  const pagar = async (pedido: PedidoInscricao) => {
    if (metodo === 'cartao' && !luhnValido(cartao)) return setErro('Número de cartão inválido. Confira os dígitos.');
    setErro(null);
    setEnviando(true);
    chave.current ??= gerarChave();
    try {
      const ingresso = await api.inscrever(slug, chave.current, pedido);
      chave.current = null;
      aoConcluir(ingresso);
    } catch (falha) {
      const desfecho = desfechoDaFalha(falha);
      if (!desfecho.guardarChave) chave.current = null;
      if (desfecho.esgotou) aoEsgotar();
      setErro(desfecho.mensagem);
    } finally {
      setEnviando(false);
    }
  };
  return { metodo, cartao, erro, setErro, enviando, trocarMetodo, digitarCartao, pagar };
}
