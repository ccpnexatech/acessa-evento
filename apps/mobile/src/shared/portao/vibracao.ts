/**
 * Vibração do resultado de uma leitura no portão. Usa a mesma porta de
 * vibração do kit (shared/kit/adaptadores), então só existe um lugar que
 * fala com o expo-haptics. A vibração acompanha o texto e a cor da tela;
 * nunca é o único sinal.
 */
import type { Vibracao } from '@acessa-evento/ui';
import { adaptadoresDoApp } from '../kit/adaptadores';

/** Os três sinais do portão: pode entrar, já entrou, não reconhecido. */
export type SinalDeLeitura = 'valido' | 'repetido' | 'invalido';

const VIBRACAO: Readonly<Record<SinalDeLeitura, Vibracao>> = { valido: 'sucesso', repetido: 'aviso', invalido: 'erro' };

export function vibrarLeitura(sinal: SinalDeLeitura): void {
  adaptadoresDoApp.vibrar?.(VIBRACAO[sinal]);
}
