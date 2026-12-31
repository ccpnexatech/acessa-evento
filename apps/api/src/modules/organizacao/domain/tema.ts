/** Aparência do evento (ADR 0011): cores de uma paleta fechada, fonte e cantos. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos } from '../../cadastros/domain/campos.ts';

/**
 * Aparência (ADR 0011): cinco chaves, com cores de uma paleta fechada. Cada cor
 * da paleta já foi conferida contra os três temas, então nenhuma escolha do
 * organizador consegue quebrar contraste.
 */
export const PALETA = ['azul', 'verde', 'vinho', 'laranja', 'roxo', 'grafite', 'petroleo', 'terracota', 'tinta'] as const;
export const FONTES = ['padrao', 'serifada', 'legivel'] as const;
export const ARREDONDAMENTOS = ['reto', 'suave', 'redondo'] as const;

const CAMPOS_TEMA: Campos = {
  corPrimaria: { tipo: 'opcao', rotulo: 'Cor principal', opcoes: PALETA, obrigatorio: true },
  corDestaque: { tipo: 'opcao', rotulo: 'Cor de destaque', opcoes: PALETA, obrigatorio: true },
  fonte: { tipo: 'opcao', rotulo: 'Fonte', opcoes: FONTES, obrigatorio: true },
  arredondamento: { tipo: 'opcao', rotulo: 'Cantos', opcoes: ARREDONDAMENTOS, obrigatorio: true },
  logoUrl: { tipo: 'url', rotulo: 'Logo' },
  logoDescricao: { tipo: 'texto', rotulo: 'Descrição do logo', min: 3, max: 160 },
};

export interface Tema {
  readonly corPrimaria: string;
  readonly corDestaque: string;
  readonly fonte: string;
  readonly arredondamento: string;
  readonly logoUrl?: string;
  readonly logoDescricao?: string;
}

export function validarTema(corpo: unknown): Tema {
  const valores = validarCampos(CAMPOS_TEMA, corpo, 'criar');
  if (valores['corPrimaria'] === valores['corDestaque']) throw new ErroDominio('dados_invalidos', 'Cor de destaque: escolha uma cor diferente da principal.');
  // Logo sem descrição ficaria mudo no leitor de tela.
  if (valores['logoUrl'] && !valores['logoDescricao']) throw new ErroDominio('dados_invalidos', 'Descrição do logo: descreva a imagem para quem usa leitor de tela.');
  return Object.fromEntries(Object.entries(valores).filter(([, valor]) => valor !== null)) as unknown as Tema;
}
