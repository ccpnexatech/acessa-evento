/** Rodapé da lista baixada: quantas pessoas e a hora em que chegou ao aparelho. */
export function listaBaixada(total: number, singular: string, plural: string, geradoEm: string): string {
  const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(geradoEm));
  return `Lista com ${total === 1 ? `1 ${singular}` : `${total} ${plural}`}, baixada às ${hora}.`;
}
