/**
 * Termos de uso e Política de privacidade em linguagem simples: aqui ficam o
 * formato dos documentos e a versão; o texto está em termosDeUso.ts e privacidade.ts.
 *
 * Revisados contra a LGPD (Lei 13.709/2018, arts. 7, 9, 11, 14, 18, 33 e 41),
 * o CDC (Lei 8.078/1990, arts. 6, 31 e 49), a lei da meia-entrada
 * (Lei 12.933/2013 e Decreto 8.537/2015), o Estatuto da Pessoa Idosa
 * (Lei 10.741/2003, art. 23), a Resolução CD/ANPD 19/2024 (transferência
 * internacional) e a regra de exclusão de conta do Google Play.
 * Cada frase sobre o sistema segue uma decisão registrada: ADR 0006, 0012,
 * 0017, 0024, 0036, 0037 e a feature 09. Mudou algo material aqui: troque
 * VERSAO_TERMOS no app e na API, e quem já aceitou lê de novo.
 *
 * Quem controla os dados e o canal do encarregado vêm do build
 * (EXPO_PUBLIC_CONTROLADOR e EXPO_PUBLIC_CONTATO_PRIVACIDADE), para que o
 * repositório público não carregue dados de ninguém.
 */
export interface SecaoTexto {
  readonly titulo: string;
  readonly paragrafos: readonly string[];
}

export interface Documento {
  readonly titulo: string;
  readonly versao: string;
  readonly secoes: readonly SecaoTexto[];
}

export interface Responsavel {
  /** Nome e CNPJ de quem opera o app. */
  readonly controlador?: string | undefined;
  /** E-mail do encarregado de dados (LGPD, art. 41). */
  readonly contato?: string | undefined;
}

export const VERSAO_TERMOS = '2026-12-20';

export const operadoPor = (empresa: Responsavel) => (empresa.controlador ? `por ${empresa.controlador}` : 'pela empresa que publica o app na loja');
export const canal = (empresa: Responsavel) => (empresa.contato ? `pelo e-mail ${empresa.contato}` : 'pelo e-mail de contato da página do app na loja');

export const secao = (titulo: string, ...paragrafos: string[]): SecaoTexto => ({ titulo, paragrafos });
