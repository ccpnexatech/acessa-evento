/** Quais demonstrações a pessoa já viu neste aparelho. Quem já usou três não precisa mais do convite; o "?" no alto continua lá. */
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import type { Cofre } from '../../shared/armazenamento/cofre';

const CHAVE = 'guias-vistos';
const BASTAM = 3;

export function useGuiasVistos(cofre: Cofre) {
  const [guardados, guardar] = useEscolhaGuardada(cofre, CHAVE, '');
  const vistos = guardados.split(',').filter(Boolean);
  return {
    convidar: (tela: string): boolean => vistos.length < BASTAM && !vistos.includes(tela),
    marcar: (tela: string): void => { if (!vistos.includes(tela)) guardar([...vistos, tela].join(',')); },
  };
}
