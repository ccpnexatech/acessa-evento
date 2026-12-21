/** Opções de preferência que as boas-vindas e o Perfil mostram iguais. */
import type { PreferenciaContraste } from '@acessa-evento/ui';

export const OPCOES_CONTRASTE: readonly { valor: PreferenciaContraste; rotulo: string; dica: string }[] = [
  { valor: 'sistema', rotulo: 'Como o sistema', dica: 'Segue o ajuste de contraste do aparelho.' },
  { valor: 'ligado', rotulo: 'Sempre ligado', dica: 'Preto e branco, bordas fortes.' },
  { valor: 'desligado', rotulo: 'Desligado', dica: 'Cores do evento.' },
];

export const nomeDoContraste = (preferencia: PreferenciaContraste): string =>
  OPCOES_CONTRASTE.find((opcao) => opcao.valor === preferencia)?.rotulo ?? 'Como o sistema';
