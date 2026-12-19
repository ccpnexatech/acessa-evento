/**
 * Ponte JS do módulo nativo RelogioConfiavel (Kotlin + Swift, Expo Modules API).
 * Fora de um build nativo (web, Expo Go, Jest) não há módulo: devolve null e o
 * app volta para a hora do aparelho, como antes (ADR 0033).
 */
import { requireOptionalNativeModule } from 'expo';

/** Tempo desde o boot (conta o sono) e um id que muda a cada reinício. */
export interface Marco {
  readonly decorridoMs: number;
  readonly boot: string;
}

export interface FonteMonotonica {
  lerMarco(): Marco;
}

export const BOOT_DESCONHECIDO = 'desconhecido';

const nativo = requireOptionalNativeModule<FonteMonotonica>('RelogioConfiavel');

export const fonteNativa: FonteMonotonica | null = nativo ? { lerMarco: () => nativo.lerMarco() } : null;
