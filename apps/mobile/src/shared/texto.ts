/** Texto para comparar em buscas: sem acento e em minúsculas ("Ceará" vira "ceara"). */
export const semAcento = (texto: string): string => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
