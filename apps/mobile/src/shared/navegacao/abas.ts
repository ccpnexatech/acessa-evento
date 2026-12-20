import type { NomeIcone } from '@acessa-evento/ui';

export interface Aba {
  readonly rota: string;
  readonly rotulo: string;
  readonly icone: NomeIcone;
  readonly central?: boolean;
}

/** As abas do app, na ordem do rodapé. O Ingresso é a ação central (ADR 0049). */
export const abas: readonly Aba[] = [
  { rota: 'index', rotulo: 'Agenda', icone: 'agenda' },
  { rota: 'explorar', rotulo: 'Explorar', icone: 'explorar' },
  { rota: 'ingresso', rotulo: 'Ingresso', icone: 'ingresso', central: true },
  { rota: 'perfil', rotulo: 'Perfil', icone: 'pessoa' },
];

/** O id só serve aos testes E2E: o nome da aba se repete no título da tela (ADR 0032). */
export function idDeTesteDaAba(aba: Aba): string {
  return `aba-${aba.rotulo.toLowerCase()}`;
}
