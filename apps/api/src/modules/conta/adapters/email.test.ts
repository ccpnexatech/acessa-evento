import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assuntoECorpo, enviadorBrevo, enviadorDesenvolvimento, enviadorResend, remetenteBrevo } from './email.ts';
import { aleatorioSeguro } from './aleatorio.ts';

test('o e-mail diz o código, a validade e o que fazer se não foi a pessoa', () => {
  const { assunto, texto, html } = assuntoECorpo('814233');
  assert.match(assunto, /^814233 /);
  assert.match(texto, /código de verificação é: 814233/);
  assert.match(html, />814233</);
  assert.match(html, /aria-label="8 1 4 2 3 3"/);
  assert.match(html, /10 minutos/);
  assert.match(texto, /10 minutos/);
  assert.match(texto, /ignore este e-mail/);
});

test('Resend recebe remetente, destinatário e chave; erro HTTP vira exceção', async () => {
  const chamadas: { url: string; init: RequestInit }[] = [];
  const falso = (status: number) => (async (url: string | URL | Request, init?: RequestInit) => {
    chamadas.push({ url: String(url), init: init ?? {} });
    return new Response('{}', { status });
  }) as typeof fetch;
  await enviadorResend({ chave: 're_x', remetente: 'A <a@b.c>', fetch: falso(200) }).enviarCodigo('caio@exemplo.com.br', '123456');
  const corpo = JSON.parse(String(chamadas[0]?.init.body)) as { to: string[]; from: string };
  assert.equal(chamadas[0]?.url, 'https://api.resend.com/emails');
  assert.deepEqual(corpo.to, ['caio@exemplo.com.br']);
  assert.match((corpo as unknown as { html: string }).html, />123456</);
  assert.equal((chamadas[0]?.init.headers as Record<string, string>)['authorization'], 'Bearer re_x');
  await assert.rejects(enviadorResend({ chave: 'k', remetente: 'r', fetch: falso(500) }).enviarCodigo('a@b.c', '1'), /HTTP 500/);
});

test('Brevo recebe a chave no cabeçalho api-key e o remetente separado em nome e e-mail', async () => {
  const chamadas: { url: string; init: RequestInit }[] = [];
  const falso = (status: number) => (async (url: string | URL | Request, init?: RequestInit) => {
    chamadas.push({ url: String(url), init: init ?? {} });
    return new Response('{}', { status });
  }) as typeof fetch;
  await enviadorBrevo({ chave: 'xkeysib-x', remetente: 'Acessa Evento <acesso@gmail.com>', fetch: falso(201) }).enviarCodigo('caio@exemplo.com.br', '123456');
  const corpo = JSON.parse(String(chamadas[0]?.init.body)) as { sender: unknown; to: unknown; subject: string; textContent: string };
  assert.equal(chamadas[0]?.url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal((chamadas[0]?.init.headers as Record<string, string>)['api-key'], 'xkeysib-x');
  assert.deepEqual(corpo.sender, { name: 'Acessa Evento', email: 'acesso@gmail.com' });
  assert.deepEqual(corpo.to, [{ email: 'caio@exemplo.com.br' }]);
  assert.match(corpo.subject, /123456/);
  assert.match(corpo.textContent, /10 minutos/);
  assert.match((corpo as unknown as { htmlContent: string }).htmlContent, />123456</);
  await assert.rejects(enviadorBrevo({ chave: 'k', remetente: 'a@b.c', fetch: falso(401) }).enviarCodigo('a@b.c', '1'), /HTTP 401/);
});

test('o HTML escapa o que não for dígito', () => {
  assert.match(assuntoECorpo('<1>').html, />&#60;1&#62;</);
});

test('remetente da Brevo aceita "Nome <e-mail>", "<e-mail>" e só o e-mail', () => {
  assert.deepEqual(remetenteBrevo('Acessa Evento <a@b.co>'), { name: 'Acessa Evento', email: 'a@b.co' });
  assert.deepEqual(remetenteBrevo('<a@b.co>'), { email: 'a@b.co' });
  assert.deepEqual(remetenteBrevo(' a@b.co '), { email: 'a@b.co' });
});

test('em desenvolvimento, o código vai para o log com o e-mail mascarado', async () => {
  const linhas: Record<string, unknown>[] = [];
  await enviadorDesenvolvimento({ log: (_n, _m, c) => { linhas.push(c ?? {}); } }).enviarCodigo('caio@exemplo.com.br', '123456');
  assert.deepEqual(linhas[0], { para: 'c***@exemplo.com.br', codigoDesenvolvimento: '123456' });
});

test('o aleatório seguro gera códigos de 6 dígitos e tokens de 256 bits', () => {
  assert.match(aleatorioSeguro.codigoSeisDigitos('p@x.com.br'), /^\d{6}$/);
  assert.equal(Buffer.from(aleatorioSeguro.token(), 'base64url').length, 32);
  assert.notEqual(aleatorioSeguro.uuid(), aleatorioSeguro.uuid());
});
