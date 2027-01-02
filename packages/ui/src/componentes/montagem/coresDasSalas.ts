/** Cada sala tem uma cor, a mesma na programação e na lista de salas. Todas passam de 4,5 para 1 com o branco; o nome da sala vem sempre escrito. */
const CORES = ['#c23c05', '#146b6b', '#7a1f3d', '#3b3f8f', '#7c5200', '#2f6b2f'] as const;
const SEM_SALA = '#55555c';

export const corDaSala = (ordem: number | null): string => (ordem === null || ordem < 0 ? SEM_SALA : CORES[ordem % CORES.length] ?? SEM_SALA);
