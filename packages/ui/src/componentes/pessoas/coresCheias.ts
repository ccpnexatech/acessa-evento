/** Cinco cores cheias do quadro aprovado (ADR 0058), para rostos e salas; o branco por cima passa de 5:1 em todas. */
import { tintaDoNome } from './tinta.ts';

const CORES_CHEIAS = ['#1f6f6b', '#a3321a', '#3b3f8f', '#7a1f3d', '#5b3a86'] as const;

/** A mesma pessoa ou sala tem sempre a mesma cor. */
export const corCheia = (nome: string): string => CORES_CHEIAS[tintaDoNome(nome)];
