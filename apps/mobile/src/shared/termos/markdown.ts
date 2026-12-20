/** Versão web dos textos (docs/termos-e-privacidade.md): o link de privacidade e de exclusão de conta que o Google Play exige. */
import type { Documento } from './textos';

export function paraMarkdown(doc: Documento): string {
  const [ano, mes, dia] = doc.versao.split('-');
  const corpo = doc.secoes.map((secao) => [`### ${secao.titulo}`, '', ...secao.paragrafos.flatMap((paragrafo) => [paragrafo, ''])].join('\n')).join('\n');
  return `## ${doc.titulo}\n\nVersão de ${dia}/${mes}/${ano}.\n\n${corpo}`;
}

export const CABECALHO_WEB = `# Termos de uso e Política de privacidade do Acessa Evento

Esta página repete, palavra por palavra, os textos que o app mostra. Ela é gerada pelo teste \`apps/mobile/src/shared/termos/textos.test.ts\`; não edite à mão.

## Como excluir a sua conta

- **No app:** Ajuda → Seus dados → Excluir minha conta. A exclusão é imediata.
- **Sem o app:** escreva para o e-mail de contato da página do app na loja, a partir do e-mail da sua conta, pedindo a exclusão. Respondemos em até 15 dias.

Saem a conta, os ingressos, as inscrições e os pedidos de acessibilidade. Os registros de compra ficam 5 anos sem o seu nome, porque a lei fiscal exige, e os registros de acesso (data, hora e IP) ficam 6 meses em sigilo, como pede o Marco Civil da Internet.

`;
