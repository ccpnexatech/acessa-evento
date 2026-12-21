/** Cadastros da organização (locais, parceiros, contratos) e a ligação do parceiro ao evento. */
import type { Cadastro } from './cadastro.ts';
import { campoNome } from './cadastro.ts';
import { CATEGORIAS_PARCEIRO } from './categorias.ts';

export const CADASTROS_DA_ORGANIZACAO = {
  locais: {
    escopo: 'organizacao',
    campos: {
      nome: campoNome(120),
      endereco: { tipo: 'texto', rotulo: 'Endereço', max: 200 },
      cidade: { tipo: 'texto', rotulo: 'Cidade', max: 80 },
      uf: { tipo: 'texto', rotulo: 'UF', max: 2, padrao: /^[A-Z]{2}$/, maiusculas: true },
      acessibilidade: { tipo: 'texto', rotulo: 'Acessibilidade do local', max: 2000 },
    },
  },
  parceiros: {
    escopo: 'organizacao',
    campos: {
      razaoSocial: { tipo: 'texto', rotulo: 'Razão social', min: 2, max: 160, obrigatorio: true },
      nomeFantasia: { tipo: 'texto', rotulo: 'Nome fantasia', min: 2, max: 120 },
      cnpj: { tipo: 'cnpj', rotulo: 'CNPJ' },
    },
  },
  'modelos-contrato': {
    escopo: 'organizacao',
    campos: {
      nome: campoNome(80),
      corpo: { tipo: 'texto', rotulo: 'Texto do contrato', min: 20, max: 50_000, obrigatorio: true },
    },
  },
  'parceiros-evento': {
    escopo: 'evento',
    sem: ['alterar'],
    campos: {
      parceiroId: { tipo: 'uuid', rotulo: 'Parceiro', obrigatorio: true },
      categoria: { tipo: 'opcao', rotulo: 'Categoria', opcoes: CATEGORIAS_PARCEIRO },
    },
  },
} as const satisfies Record<string, Cadastro>;
