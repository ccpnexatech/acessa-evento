/** Perfil da marca do expositor, como aparece no app e no mapa da feira. */
import { dadosInvalidos } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos, Valores } from '../../cadastros/domain/campos.ts';

const CAMPOS_PERFIL: Campos = {
  nomeExibicao: { tipo: 'texto', rotulo: 'Nome no app', min: 2, max: 80, obrigatorio: true },
  logoUrl: { tipo: 'url', rotulo: 'Logo' },
  logoDescricao: { tipo: 'texto', rotulo: 'Descrição do logo', min: 3, max: 160 },
  segmentoId: { tipo: 'uuid', rotulo: 'Segmento' },
  frase: { tipo: 'texto', rotulo: 'Frase', max: 140 },
  destaques: { tipo: 'textos', rotulo: 'Destaques', max: 60, maxItens: 5 },
  site: { tipo: 'url', rotulo: 'Site' },
  contato: { tipo: 'texto', rotulo: 'Contato', max: 120 },
  publicado: { tipo: 'booleano', rotulo: 'Publicado' },
};

/** Perfil da marca: enviado inteiro. Logo sem descrição ficaria mudo no leitor de tela. */
export function validarPerfil(corpo: unknown): Valores {
  const valores = validarCampos(CAMPOS_PERFIL, corpo, 'criar');
  if (valores['logoUrl'] && !valores['logoDescricao']) throw dadosInvalidos('Descrição do logo: descreva o logo para quem usa leitor de tela.');
  return {
    nomeExibicao: valores['nomeExibicao'] ?? null,
    logoUrl: valores['logoUrl'] ?? null,
    logoDescricao: valores['logoUrl'] ? valores['logoDescricao'] ?? null : null,
    segmentoId: valores['segmentoId'] ?? null,
    frase: valores['frase'] ?? null,
    destaques: valores['destaques'] ?? [],
    site: valores['site'] ?? null,
    contato: valores['contato'] ?? null,
    publicado: valores['publicado'] ?? false,
  };
}
