/** O que a pessoa envia sobre um evento: denúncia e opinião (feature 12). Sem I/O. */
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos, Valores } from '../../cadastros/domain/campos.ts';
import { ErroDominio, UUID } from '../../../shared/dominio/erro.ts';

export const MOTIVOS_DE_DENUNCIA = ['nao_existe', 'acessibilidade_falsa', 'ofensivo', 'preco_errado', 'outro'] as const;

const CAMPOS_DENUNCIA: Campos = {
  motivo: { tipo: 'opcao', rotulo: 'Motivo', opcoes: MOTIVOS_DE_DENUNCIA, obrigatorio: true },
  detalhe: { tipo: 'texto', rotulo: 'O que aconteceu', max: 500 },
};

const CAMPOS_OPINIAO: Campos = {
  nota: { tipo: 'inteiro', rotulo: 'Nota', min: 1, max: 5, obrigatorio: true },
  texto: { tipo: 'texto', rotulo: 'Sua opinião', max: 500 },
};

export const validarDenuncia = (corpo: unknown): Valores => validarCampos(CAMPOS_DENUNCIA, corpo, 'criar');
export const validarOpiniao = (corpo: unknown): Valores => validarCampos(CAMPOS_OPINIAO, corpo, 'criar');

/** Avisos que a pessoa acabou de ver. */
export function validarLidos(corpo: unknown): string[] {
  const ids = (corpo as { ids?: unknown } | null)?.ids;
  if (!Array.isArray(ids) || ids.length > 200 || ids.some((id) => typeof id !== 'string' || !UUID.test(id))) {
    throw new ErroDominio('dados_invalidos', 'Avisos: envie a lista dos avisos lidos.');
  }
  return ids as string[];
}
