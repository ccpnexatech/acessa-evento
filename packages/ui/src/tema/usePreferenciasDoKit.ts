/**
 * Escolhas da pessoa que o kit guarda: contraste e vibração. Sem cofre, valem
 * até fechar o app. Vibração é enfeite: falhar nunca quebra a tela.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Adaptadores, Guarda, Vibracao } from '../adaptadores.ts';
import { PREFERENCIAS } from './resolucao.ts';
import type { PreferenciaContraste } from './resolucao.ts';

const CHAVE_PREFERENCIA = 'preferencia-contraste';
const CHAVE_VIBRACAO = 'preferencia-vibracao';

export function usePreferenciasDoKit(cofre: Guarda | undefined, adaptadores: Adaptadores | undefined) {
  const [contraste, setContraste] = useState<PreferenciaContraste>('sistema');
  const [vibracaoLigada, setVibracaoLigada] = useState(true);

  useEffect(() => {
    if (!cofre) return;
    let vivo = true;
    void cofre.ler(CHAVE_PREFERENCIA).then((texto) => {
      if (vivo && texto && (PREFERENCIAS as readonly string[]).includes(texto)) setContraste(texto as PreferenciaContraste);
    }).catch(() => undefined);
    void cofre.ler(CHAVE_VIBRACAO).then((texto) => {
      if (vivo && texto === 'desligada') setVibracaoLigada(false);
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cofre]);

  const definirContraste = useCallback((preferencia: PreferenciaContraste) => {
    setContraste(preferencia);
    void cofre?.gravar(CHAVE_PREFERENCIA, preferencia).catch(() => undefined);
  }, [cofre]);

  const definirVibracao = useCallback((ligada: boolean) => {
    setVibracaoLigada(ligada);
    void cofre?.gravar(CHAVE_VIBRACAO, ligada ? 'ligada' : 'desligada').catch(() => undefined);
  }, [cofre]);

  const vibrarAdaptador = adaptadores?.vibrar;
  const vibrar = useCallback((tipo: Vibracao) => {
    if (!vibracaoLigada) return;
    try {
      vibrarAdaptador?.(tipo);
    } catch {
      // Vibração é enfeite: falhar nunca quebra a tela.
    }
  }, [vibrarAdaptador, vibracaoLigada]);

  return { contraste, definirContraste, vibrar, vibracaoLigada, definirVibracao };
}
