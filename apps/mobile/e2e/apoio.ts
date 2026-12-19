/**
 * Apoio das jornadas E2E.
 *
 * Regra de seleção (ADR 0032): o teste acha os elementos pelo que a pessoa vê
 * ou ouve, nunca por um id de teste. Botão é achado pelo texto escrito nele;
 * campo, caixa, opção e imagem pelo rótulo acessível (o que o TalkBack lê).
 * Se um teste não acha um controle pelo nome, o leitor de tela também não acha.
 * A única exceção são as abas, cujo texto se repete no título da tela.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { by, device, element, expect, waitFor } from 'detox';

const ESPERA = 20_000;

/** Botão pelo texto visível. */
export const botao = (texto: string | RegExp) => element(by.text(texto));
/** Campo, caixa de marcar, opção ou imagem pelo rótulo acessível. */
export const rotulo = (texto: string | RegExp) => element(by.label(texto));
/** Aba inferior (Agenda, Ingresso, Ajuda). */
export const aba = (nome: 'agenda' | 'ingresso' | 'ajuda') => element(by.id(`aba-${nome}`));

export async function verTexto(texto: string | RegExp, ms = ESPERA): Promise<void> {
  await waitFor(element(by.text(texto))).toBeVisible().withTimeout(ms);
}

export async function verRotulo(texto: string | RegExp, ms = ESPERA): Promise<void> {
  await waitFor(element(by.label(texto))).toBeVisible().withTimeout(ms);
}

export async function tocar(texto: string | RegExp): Promise<void> {
  await waitFor(botao(texto)).toBeVisible().withTimeout(ESPERA);
  await botao(texto).tap();
}

export async function naoVerTexto(texto: string | RegExp): Promise<void> {
  await expect(element(by.text(texto))).not.toExist();
}

/** E-mail único por execução; o domínio único deixa achar o código no log mascarado. */
export function emailNovo(prefixo: string): string {
  const marca = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  return `${prefixo}@e2e-${marca}.com.br`;
}

/**
 * Lê o código de acesso que a API de desenvolvimento escreveu no log
 * (EMAIL_PROVEDOR=dev). O log mascara o e-mail como "p***@dominio".
 */
export async function codigoDeAcesso(email: string): Promise<string> {
  const arquivo = process.env.E2E_LOG_API;
  if (!arquivo) throw new Error('Defina E2E_LOG_API com o caminho do log de `npm run dev -- --sem-app`.');
  const dominio = email.slice(email.indexOf('@'));
  const padrao = new RegExp(`${email[0]}\\*\\*\\*${dominio.replace(/[.]/g, '\\.')}:\\s+(\\d{6})`, 'g');
  const limite = Date.now() + ESPERA;
  while (Date.now() < limite) {
    const achados = [...readFileSync(arquivo, 'utf8').matchAll(padrao)];
    const ultimo = achados.at(-1)?.[1];
    if (ultimo) return ultimo;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`O código para ${email} não apareceu no log da API em ${ESPERA / 1000} s.`);
}

/** Abre o app do zero (dados apagados), como numa instalação nova. */
export async function abrirAppNovo(): Promise<void> {
  await device.launchApp({ newInstance: true, delete: true });
}

/** Entra pelo fluxo real: e-mail, código do log, nome no crachá e aceite. */
export async function entrarComoNovo(email: string, nome: string): Promise<void> {
  await tocar('Entrar ou criar conta');
  await verTexto('Entre para ver seu ingresso e a agenda');
  await rotulo('E-mail').replaceText(email);
  await tocar('Receber código');

  await verTexto('Digite o código');
  await rotulo('Código de 6 números').replaceText(await codigoDeAcesso(email));
  await tocar('Entrar');

  await verTexto('Boas-vindas');
  await rotulo('Nome no crachá').replaceText(nome);
  await rotulo('Li e aceito os Termos de uso e a Política de privacidade').tap();
  await tocar('Continuar');
  await waitFor(aba('agenda')).toBeVisible().withTimeout(ESPERA);
}

/** Liga ou desliga a rede do aparelho (modo avião + Wi-Fi + dados). */
export function rede(ligada: boolean): void {
  const adb = (...args: string[]) => execFileSync('adb', ['-s', device.id, 'shell', ...args], { stdio: 'ignore' });
  adb('cmd', 'connectivity', 'airplane-mode', ligada ? 'disable' : 'enable');
  adb('svc', 'wifi', ligada ? 'enable' : 'disable');
  adb('svc', 'data', ligada ? 'enable' : 'disable');
}
