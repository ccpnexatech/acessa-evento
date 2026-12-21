/** Cadastros do espaço do evento: zonas, salas, plantas e pontos de leitura. */
import type { Cadastro } from './cadastro.ts';
import { campoNome } from './cadastro.ts';

export const CADASTROS_DO_ESPACO = {
  zonas: {
    escopo: 'evento',
    campos: {
      nome: campoNome(80, 1),
      descricao: { tipo: 'texto', rotulo: 'Descrição', max: 500 },
      aberta: { tipo: 'booleano', rotulo: 'Zona aberta' },
      rotaAcessivel: { tipo: 'texto', rotulo: 'Rota acessível', max: 1000 },
      ordem: { tipo: 'inteiro', rotulo: 'Ordem', min: 0, max: 999 },
    },
  },
  salas: {
    escopo: 'evento',
    campos: {
      nome: campoNome(80, 1),
      local: { tipo: 'texto', rotulo: 'Onde fica', max: 120, obrigatorio: true },
      acessibilidade: { tipo: 'texto', rotulo: 'Acessibilidade da sala', max: 1000 },
      zonaId: { tipo: 'uuid', rotulo: 'Zona' },
      capacidade: { tipo: 'inteiro', rotulo: 'Capacidade', min: 1, max: 100_000 },
      lugaresReservados: { tipo: 'inteiro', rotulo: 'Lugares reservados', min: 0, max: 100_000 },
    },
  },
  'pontos-leitura': {
    escopo: 'evento',
    campos: {
      nome: campoNome(40, 1),
      zonaId: { tipo: 'uuid', rotulo: 'Zona' },
      tipo: { tipo: 'opcao', rotulo: 'Tipo', opcoes: ['celular', 'catraca', 'totem'] },
      modo: { tipo: 'opcao', rotulo: 'Modo', opcoes: ['entrada_unica', 'passagem_livre'] },
      ativo: { tipo: 'booleano', rotulo: 'Ativo' },
    },
  },
  plantas: {
    escopo: 'evento',
    campos: {
      nome: campoNome(80),
      zonaId: { tipo: 'uuid', rotulo: 'Zona' },
      colunas: { tipo: 'inteiro', rotulo: 'Colunas', min: 1, max: 60, obrigatorio: true },
      linhas: { tipo: 'inteiro', rotulo: 'Linhas', min: 1, max: 60, obrigatorio: true },
      imagemUrl: { tipo: 'url', rotulo: 'Imagem de fundo' },
    },
  },
} as const satisfies Record<string, Cadastro>;
