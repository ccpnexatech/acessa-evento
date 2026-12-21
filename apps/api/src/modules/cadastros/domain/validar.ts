/** Escolhe o validador pelo tipo do campo. Puro. */
import type { Campo, Valor } from './tipos-de-campo.ts';
import { validarBooleano, validarCnpj, validarData, validarInstante, validarOpcao, validarOpcoes, validarUrl, validarUuid } from './valores-de-formato.ts';
import { validarNumero, validarTexto, validarTextos } from './valores-livres.ts';

export function validar(campo: Campo, bruto: unknown): Valor {
  switch (campo.tipo) {
    case 'texto': return validarTexto(campo, bruto);
    case 'inteiro':
    case 'numero': return validarNumero(campo, bruto);
    case 'booleano': return validarBooleano(campo, bruto);
    case 'uuid': return validarUuid(campo, bruto);
    case 'instante': return validarInstante(campo, bruto);
    case 'data': return validarData(campo, bruto);
    case 'url': return validarUrl(campo, bruto);
    case 'cnpj': return validarCnpj(campo, bruto);
    case 'opcao': return validarOpcao(campo, bruto);
    case 'opcoes': return validarOpcoes(campo, bruto);
    case 'textos': return validarTextos(campo, bruto);
  }
}
