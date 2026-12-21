/**
 * Validação declarativa dos cadastros do organizador (ADR 0029). Cada cadastro
 * descreve seus campos uma vez; daqui saem a validação, a mensagem para a
 * pessoa e, no adaptador, a coluna. Puro, sem I/O.
 */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { invalido } from './tipos-de-campo.ts';
import type { Campos, Valor, Valores } from './tipos-de-campo.ts';
import { validar } from './validar.ts';

export { cnpjValido } from './cnpj.ts';
export type { Campo, Campos, Valor, Valores } from './tipos-de-campo.ts';

/**
 * Confere o corpo contra os campos. Ao criar, exige os obrigatórios; ao
 * alterar, aceita qualquer subconjunto não vazio. Campo desconhecido é erro:
 * silêncio aqui esconderia um erro de digitação da tela.
 */
export function validarCampos(campos: Campos, corpo: unknown, modo: 'criar' | 'alterar'): Valores {
  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroDominio('dados_invalidos', 'Envie os dados em JSON.');
  }
  const entrada = corpo as Record<string, unknown>;
  for (const chave of Object.keys(entrada)) {
    if (!Object.hasOwn(campos, chave)) throw new ErroDominio('dados_invalidos', `Campo desconhecido: ${chave}.`);
  }
  const saida: Record<string, Valor> = {};
  for (const [nome, campo] of Object.entries(campos)) {
    const bruto = entrada[nome];
    if (bruto === undefined) {
      if (modo === 'criar' && campo.obrigatorio) throw invalido(campo, 'preencha este campo.');
      continue;
    }
    // Texto vazio em campo opcional é o jeito de a tela dizer "sem valor".
    const vazio = bruto === null || (campo.tipo === 'texto' && typeof bruto === 'string' && bruto.trim() === '');
    if (vazio) {
      if (campo.obrigatorio) throw invalido(campo, 'preencha este campo.');
      saida[nome] = null;
      continue;
    }
    saida[nome] = validar(campo, bruto);
  }
  if (modo === 'alterar' && Object.keys(saida).length === 0) throw new ErroDominio('dados_invalidos', 'Nada para alterar.');
  return saida;
}
