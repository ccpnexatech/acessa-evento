/** Validação da organização e do evento: campos, datas, capa, termos e tema. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Valores } from '../../cadastros/domain/campos.ts';
import { CAMPOS_ALTERAR_EVENTO, CAMPOS_EVENTO, CAMPOS_ORGANIZACAO } from './campos-do-evento.ts';
import { validarTema } from './tema.ts';
import type { Tema } from './tema.ts';
import { comTermos, semTermos } from './termos.ts';

/**
 * Capa (ADR 0045): o endereço e a descrição vêm juntos, para pôr ou para tirar
 * (os dois null). Foto sem descrição deixaria quem não enxerga sem saber o que ela mostra.
 */
const capaComDescricao = (valores: Valores): void => {
  const temUrl = Object.hasOwn(valores, 'capaUrl');
  const juntas = (valores['capaUrl'] === null) === (valores['capaDescricao'] === null);
  if (temUrl !== Object.hasOwn(valores, 'capaDescricao') || (temUrl && !juntas)) {
    throw new ErroDominio('dados_invalidos', 'Foto da capa: envie o endereço e a descrição juntos.');
  }
};

const ordemDasDatas = (inicio: unknown, fim: unknown): void => {
  if (typeof inicio === 'string' && typeof fim === 'string' && fim < inicio) {
    throw new ErroDominio('dados_invalidos', 'Último dia: precisa ser igual ou depois do primeiro dia.');
  }
};

export const validarOrganizacao = (corpo: unknown): Valores => validarCampos(CAMPOS_ORGANIZACAO, corpo, 'criar');

export function validarNovoEvento(corpo: unknown): Valores {
  const valores = comTermos(corpo, validarCampos(CAMPOS_EVENTO, semTermos(corpo), 'criar'));
  ordemDasDatas(valores['inicio'], valores['fim']);
  capaComDescricao(valores);
  return valores;
}

/** Alteração parcial do evento; o tema, quando vem, é validado inteiro. */
export function validarAlteracaoDeEvento(corpo: unknown): { valores: Valores; tema?: Tema } {
  const { tema, ...resto } = (corpo !== null && typeof corpo === 'object' && !Array.isArray(corpo) ? corpo : {}) as Record<string, unknown>;
  const temTema = tema !== undefined;
  const base = temTema ? resto : corpo;
  const soTermos = semTermos(base);
  const vazio = soTermos !== base && soTermos !== null && typeof soTermos === 'object' && Object.keys(soTermos).length === 0
    && Object.hasOwn(base as object, 'termos');
  const nadaAlemDoTema = temTema && Object.keys(resto).length === 0;
  const valores = comTermos(base, nadaAlemDoTema || vazio ? {} : validarCampos(CAMPOS_ALTERAR_EVENTO, soTermos, 'alterar'));
  ordemDasDatas(valores['inicio'], valores['fim']);
  capaComDescricao(valores);
  return temTema ? { valores, tema: validarTema(tema) } : { valores };
}
