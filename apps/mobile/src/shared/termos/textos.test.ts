/** Os textos legais: o que a lei pede que esteja lá, e a versão web igual à do app. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CABECALHO_WEB, paraMarkdown } from './markdown';
import { privacidade, termos, VERSAO_TERMOS } from './textos';

const tudo = (documento: ReturnType<typeof termos>) => documento.secoes.flatMap((secao) => secao.paragrafos).join('\n');
const WEB = join(__dirname, '../../../../../docs/termos-e-privacidade.md');

describe('termos e privacidade', () => {
  it('identifica o controlador e o canal do encarregado quando o build informa (LGPD, arts. 9 e 41)', () => {
    const texto = tudo(privacidade({ controlador: 'Empresa Exemplo, CNPJ 00.000.000/0001-00', contato: 'privacidade@exemplo.com.br' }));
    expect(texto).toContain('Empresa Exemplo, CNPJ 00.000.000/0001-00 decide');
    expect(texto).toContain('pelo e-mail privacidade@exemplo.com.br');
  });

  it('sem dados do build, aponta para a página da loja em vez de deixar lacuna', () => {
    expect(tudo(privacidade())).toContain('pelo e-mail de contato da página do app na loja');
    expect(tudo(privacidade())).not.toMatch(/undefined/);
  });

  it('cobre bases legais, dado sensível, compartilhamento, transferência, retenção, direitos e ANPD', () => {
    const texto = tudo(privacidade());
    for (const trecho of ['execução do contrato', 'consentimento', 'Render', 'Neon', 'Brevo', 'Sentry', 'art. 33', '30 dias', '5 anos', '6 meses', 'Marco Civil', 'baixar todos os seus dados', 'excluir a sua conta', 'retirar o consentimento', 'ANPD']) {
      expect(texto).toContain(trecho);
    }
  });

  it('termos trazem desistência de 7 dias (CDC, art. 49), meia-entrada da lei federal e idade mínima', () => {
    const texto = tudo(termos());
    for (const trecho of ['7 dias', 'art. 49', 'ID Jovem', '60 anos', 'acompanhante', 'lei do estado', '18 anos']) expect(texto).toContain(trecho);
  });

  it('a versão é a mesma que a API exige', () => {
    expect(VERSAO_TERMOS).toBe('2026-12-20');
  });

  it('a página web repete os textos do app', () => {
    const esperado = `${CABECALHO_WEB}${paraMarkdown(termos())}\n${paraMarkdown(privacidade())}`;
    if (process.env.ATUALIZAR_DOCS) writeFileSync(WEB, esperado);
    expect(readFileSync(WEB, 'utf8')).toBe(esperado);
  });
});
