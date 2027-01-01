/**
 * Escolhas da pessoa que o kit guarda: contraste, vibração, tamanho da letra e
 * menos movimento. Sem cofre, valem até fechar o app. Vibração é enfeite:
 * falhar nunca quebra a tela.
 */
import { useCallback } from 'react';
import type { Adaptadores, Guarda, Vibracao } from '../adaptadores.ts';
import { ESCALA_DA_LETRA, PREFERENCIAS } from './resolucao.ts';
import type { PreferenciaContraste, TamanhoDaLetra } from './resolucao.ts';
import { usePreferenciaGuardada } from './usePreferenciaGuardada.ts';

const LIGA = ['ligada', 'desligada'] as const;
const LETRAS = Object.keys(ESCALA_DA_LETRA) as TamanhoDaLetra[];

export function usePreferenciasDoKit(cofre: Guarda | undefined, adaptadores: Adaptadores | undefined) {
  const [contraste, definirContraste] = usePreferenciaGuardada<PreferenciaContraste>(cofre, 'preferencia-contraste', PREFERENCIAS, 'sistema');
  const [vibracao, setVibracao] = usePreferenciaGuardada(cofre, 'preferencia-vibracao', LIGA, 'ligada');
  const [letra, definirLetra] = usePreferenciaGuardada(cofre, 'preferencia-letra', LETRAS, 'normal');
  const [calma, setCalma] = usePreferenciaGuardada(cofre, 'preferencia-menos-movimento', LIGA, 'desligada');
  const definirVibracao = useCallback((ligada: boolean) => setVibracao(ligada ? 'ligada' : 'desligada'), [setVibracao]);
  const definirMenosMovimento = useCallback((ligado: boolean) => setCalma(ligado ? 'ligada' : 'desligada'), [setCalma]);
  const vibracaoLigada = vibracao === 'ligada';

  const vibrarAdaptador = adaptadores?.vibrar;
  const vibrar = useCallback((tipo: Vibracao) => {
    if (!vibracaoLigada) return;
    try {
      vibrarAdaptador?.(tipo);
    } catch {
      // Vibração é enfeite: falhar nunca quebra a tela.
    }
  }, [vibrarAdaptador, vibracaoLigada]);

  return { contraste, definirContraste, vibrar, vibracaoLigada, definirVibracao, letra, definirLetra, menosMovimento: calma === 'ligada', definirMenosMovimento };
}
