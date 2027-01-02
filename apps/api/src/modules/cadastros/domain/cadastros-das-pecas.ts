/** Peças opcionais do evento: patrocinadores, percursos e retirada do kit (ADR 0056). */
import type { Cadastro } from './cadastro.ts';
import { campoNome } from './cadastro.ts';

export const CADASTROS_DAS_PECAS = {
  patrocinadores: {
    escopo: 'evento',
    campos: {
      nome: campoNome(80),
      nivel: { tipo: 'opcao', rotulo: 'Tamanho', opcoes: ['principal', 'apoio'] },
      site: { tipo: 'url', rotulo: 'Site' },
    },
  },
  percursos: {
    escopo: 'evento',
    campos: {
      nome: campoNome(40, 1),
      largada: { tipo: 'texto', rotulo: 'Largada', min: 2, max: 120, obrigatorio: true },
      chegada: { tipo: 'texto', rotulo: 'Chegada', max: 120 },
      caminho: { tipo: 'opcao', rotulo: 'Caminho', opcoes: ['plano', 'com_subidas', 'terra'] },
    },
  },
  'itens-da-peca': {
    escopo: 'evento',
    campos: {
      peca: { tipo: 'opcao', rotulo: 'Peça', opcoes: ['expositores', 'trabalhos', 'lotes', 'cupom', 'perguntas', 'opiniao'], obrigatorio: true },
      primeiro: { tipo: 'texto', rotulo: 'Nome', min: 2, max: 90, obrigatorio: true },
      segundo: { tipo: 'texto', rotulo: 'Detalhe', max: 90 },
      terceiro: { tipo: 'texto', rotulo: 'Detalhe', max: 90 },
      escolha: { tipo: 'texto', rotulo: 'Escolha', min: 2, max: 40, obrigatorio: true },
    },
  },
  retiradas: {
    escopo: 'evento',
    campos: {
      lugar: { tipo: 'texto', rotulo: 'Lugar', min: 2, max: 120, obrigatorio: true },
      quando: { tipo: 'texto', rotulo: 'Quando', min: 2, max: 120, obrigatorio: true },
      semDegraus: { tipo: 'booleano', rotulo: 'Acesso sem degraus' },
    },
  },
} as const satisfies Record<string, Cadastro>;
