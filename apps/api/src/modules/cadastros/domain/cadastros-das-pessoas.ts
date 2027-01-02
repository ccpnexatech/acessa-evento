/** Cadastros de gente: quem fala e os segmentos do público. */
import type { Cadastro } from './cadastro.ts';
import { campoNome } from './cadastro.ts';

export const CADASTROS_DAS_PESSOAS = {
  segmentos: { escopo: 'evento', campos: { nome: campoNome(60) } },
  palestrantes: {
    escopo: 'evento',
    campos: {
      nome: campoNome(120),
      cargo: { tipo: 'texto', rotulo: 'Cargo', max: 160 },
      situacao: { tipo: 'opcao', rotulo: 'Situação', opcoes: ['pronto', 'convite_enviado', 'falta_convidar'] },
    },
  },
} as const satisfies Record<string, Cadastro>;
