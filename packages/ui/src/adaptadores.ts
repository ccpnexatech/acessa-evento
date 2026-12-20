/**
 * Portas do kit para o que depende do aparelho. O app liga cada uma ao
 * pacote que tiver (expo-haptics, cofre de arquivos...); sem adaptador, o
 * kit funciona em silêncio. Assim o kit não conhece Expo nem a API do app.
 */
export type Vibracao = 'leve' | 'selecao' | 'sucesso' | 'aviso' | 'erro';

export interface Adaptadores {
  /** Resposta tátil curta. Sempre acompanha um sinal visível, nunca o substitui. */
  readonly vibrar?: (tipo: Vibracao) => void;
}

/** Onde guardar preferências (contraste). */
export interface Guarda {
  ler(chave: string): Promise<string | null>;
  gravar(chave: string, valor: string): Promise<void>;
}
