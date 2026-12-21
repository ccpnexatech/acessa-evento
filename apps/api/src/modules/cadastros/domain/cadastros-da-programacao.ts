/** Cadastros da programação e da venda: atividades, ingressos e avisos. */
import type { Cadastro } from './cadastro.ts';
import { campoNome, preco } from './cadastro.ts';
import { CATEGORIAS } from './categorias.ts';

export const CADASTROS_DA_PROGRAMACAO = {
  palestrantes: {
    escopo: 'evento',
    campos: {
      nome: campoNome(120),
      cargo: { tipo: 'texto', rotulo: 'Cargo', max: 160 },
    },
  },
  atividades: {
    escopo: 'evento',
    campos: {
      titulo: { tipo: 'texto', rotulo: 'Título', min: 3, max: 200, obrigatorio: true },
      resumo: { tipo: 'texto', rotulo: 'Resumo', max: 2000 },
      inicio: { tipo: 'instante', rotulo: 'Início', obrigatorio: true },
      fim: { tipo: 'instante', rotulo: 'Fim', obrigatorio: true },
      salaId: { tipo: 'uuid', rotulo: 'Sala' },
      zonaId: { tipo: 'uuid', rotulo: 'Zona' },
      tipo: { tipo: 'opcao', rotulo: 'Tipo', opcoes: ['sessao', 'festa', 'paralela'] },
      recursos: { tipo: 'opcoes', rotulo: 'Recursos de acessibilidade', opcoes: ['libras', 'legenda', 'audiodescricao'] },
      publicada: { tipo: 'booleano', rotulo: 'Publicada' },
    },
  },
  'tipos-ingresso': {
    escopo: 'evento',
    campos: {
      nome: campoNome(60),
      descricao: { tipo: 'texto', rotulo: 'Descrição', max: 200 },
      precoCentavos: preco,
      vagas: { tipo: 'inteiro', rotulo: 'Vagas', min: 0, max: 1_000_000, obrigatorio: true },
      ordem: { tipo: 'inteiro', rotulo: 'Ordem', min: 1, max: 99 },
      modalidade: { tipo: 'opcao', rotulo: 'Modalidade', opcoes: ['inteira', 'meia', 'acompanhante', 'cortesia'] },
      publicoVeSaldo: { tipo: 'booleano', rotulo: 'Mostrar vagas restantes' },
    },
  },
  avisos: {
    escopo: 'evento',
    campos: {
      titulo: { tipo: 'texto', rotulo: 'Título', min: 3, max: 80, obrigatorio: true },
      corpo: { tipo: 'texto', rotulo: 'Mensagem', min: 3, max: 1000, obrigatorio: true },
      categorias: { tipo: 'opcoes', rotulo: 'Para quem', opcoes: CATEGORIAS },
      urgente: { tipo: 'booleano', rotulo: 'Urgente' },
      publicarEm: { tipo: 'instante', rotulo: 'Publicar em' },
    },
  },
  segmentos: { escopo: 'evento', campos: { nome: campoNome(60) } },
} as const satisfies Record<string, Cadastro>;
