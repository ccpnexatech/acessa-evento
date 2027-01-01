/** O topo de cada passo da inscrição: fechar no primeiro, voltar nos outros, sem contar passos na tela: o leitor de tela ouve a contagem ao mudar. */
export interface TopoDoPasso {
  readonly voltar: () => void;
  readonly rotuloVoltar: string;
}

export const topoDoPasso = (indice: number, voltar: () => void): TopoDoPasso =>
  ({ voltar, rotuloVoltar: indice === 0 ? 'Fechar' : 'Voltar' });
