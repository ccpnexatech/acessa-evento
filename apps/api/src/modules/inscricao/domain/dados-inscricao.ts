/** Validação do corpo da inscrição: ingresso, recursos, método e cartão. */
import { ErroInscricao } from './erro-inscricao.ts';
import type { DadosInscricao } from './pedido.ts';
import { MOTIVOS_MEIA, RECURSOS_PEDIDO } from './vocabulario.ts';
import type { MotivoMeia, RecursoPedido } from './vocabulario.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Algoritmo de Luhn: pega erro de digitação antes de ir ao provedor. */
export function luhnValido(numero: string): boolean {
  let soma = 0;
  for (let posicao = 0; posicao < numero.length; posicao++) {
    let digito = Number(numero[numero.length - 1 - posicao]);
    if (posicao % 2 === 1) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    soma += digito;
  }
  return soma % 10 === 0;
}

const objeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);

export function validarInscricao(corpo: unknown): DadosInscricao {
  if (!objeto(corpo)) throw new ErroInscricao('dados_invalidos', 'Envie os dados da inscrição.');
  const { tipoIngressoId, recursos = [], metodo, cartao, motivoMeia = null } = corpo;
  if (motivoMeia !== null && !(MOTIVOS_MEIA as readonly unknown[]).includes(motivoMeia)) {
    throw new ErroInscricao('dados_invalidos', 'Escolha o motivo da meia-entrada.', 'motivoMeia');
  }
  if (typeof tipoIngressoId !== 'string' || !UUID.test(tipoIngressoId)) {
    throw new ErroInscricao('dados_invalidos', 'Escolha um tipo de ingresso.', 'tipoIngressoId');
  }
  if (!Array.isArray(recursos) || recursos.some((recurso) => !(RECURSOS_PEDIDO as readonly unknown[]).includes(recurso))) {
    throw new ErroInscricao('dados_invalidos', 'Recurso de acessibilidade desconhecido.', 'recursos');
  }
  if (metodo !== 'pix' && metodo !== 'cartao') throw new ErroInscricao('dados_invalidos', 'Escolha Pix ou cartão.', 'metodo');
  let dadosCartao: DadosInscricao['cartao'] = null;
  if (metodo === 'cartao') {
    const numero = objeto(cartao) && typeof cartao['numero'] === 'string' ? cartao['numero'].replace(/[\s.-]/g, '') : '';
    if (!/^[0-9]{13,19}$/.test(numero) || !luhnValido(numero)) {
      throw new ErroInscricao('dados_invalidos', 'Número de cartão inválido. Confira os dígitos.', 'cartao.numero');
    }
    dadosCartao = { numero };
  }
  return { tipoIngressoId, recursos: [...new Set(recursos as RecursoPedido[])], metodo, cartao: dadosCartao, motivoMeia: motivoMeia as MotivoMeia | null };
}
