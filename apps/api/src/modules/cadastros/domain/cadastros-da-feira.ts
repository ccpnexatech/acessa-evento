/** Cadastros da feira: estandes, níveis, e serviços. */
import type { Cadastro } from './cadastro.ts';
import { campoNome, preco } from './cadastro.ts';

export const CADASTROS_DA_FEIRA = {
  'tipos-estande': {
    escopo: 'evento',
    campos: {
      nome: campoNome(60),
      larguraM: { tipo: 'numero', rotulo: 'Largura em metros', min: 0.5, max: 99, obrigatorio: true },
      profundidadeM: { tipo: 'numero', rotulo: 'Profundidade em metros', min: 0.5, max: 99, obrigatorio: true },
      precoCentavos: preco,
    },
  },
  estandes: {
    escopo: 'evento',
    campos: {
      plantaId: { tipo: 'uuid', rotulo: 'Planta', obrigatorio: true },
      tipoEstandeId: { tipo: 'uuid', rotulo: 'Tipo de estande', obrigatorio: true },
      codigo: { tipo: 'texto', rotulo: 'Código', max: 8, padrao: /^[A-Z0-9-]{1,8}$/, maiusculas: true, obrigatorio: true },
      coluna: { tipo: 'inteiro', rotulo: 'Coluna', min: 1, max: 60, obrigatorio: true },
      linha: { tipo: 'inteiro', rotulo: 'Linha', min: 1, max: 60, obrigatorio: true },
    },
  },
  'niveis-expositor': {
    escopo: 'evento',
    campos: {
      nome: campoNome(40),
      investimentoMinimoCentavos: { tipo: 'inteiro', rotulo: 'Investimento mínimo', min: 0, max: 2_000_000_000, obrigatorio: true },
      beneficios: { tipo: 'textos', rotulo: 'Benefícios', max: 80, maxItens: 8 },
    },
  },
  'servicos-feira': {
    escopo: 'evento',
    campos: {
      nome: campoNome(80),
      descricao: { tipo: 'texto', rotulo: 'Descrição', max: 500 },
      unidade: { tipo: 'texto', rotulo: 'Unidade', max: 20 },
      precoCentavos: preco,
      obrigatorio: { tipo: 'booleano', rotulo: 'Obrigatório' },
      prazo: { tipo: 'data', rotulo: 'Prazo' },
      ativo: { tipo: 'booleano', rotulo: 'Ativo' },
    },
  },
} as const satisfies Record<string, Cadastro>;
