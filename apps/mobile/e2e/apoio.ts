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
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { by, device, element, expect, waitFor } from 'detox';

const ESPERA = 20_000;

/** Botão pelo texto visível. */
export const botao = (texto: string | RegExp) => element(by.text(texto));
/**
 * Imagem ou cartão pelo rótulo acessível, quando o rótulo não se repete em
 * nenhum texto visível (ex.: o QR, o cartão do evento).
 * No Android, o regex precisa casar com o rótulo inteiro: termine com `.*`.
 */
export const rotulo = (texto: string | RegExp) => element(by.label(texto));

/*
 * No Android, by.label casa a descrição acessível OU o texto de um TextView.
 * Campo e caixa de marcar têm o mesmo nome no rótulo visível e na descrição
 * (é o certo para acessibilidade), então o tipo nativo desempata.
 */
const android = () => device.getPlatform() === 'android';
/** Campo de texto pelo rótulo acessível (o mesmo escrito acima dele). */
export const campo = (texto: string) =>
  element(by.label(texto).and(by.type(android() ? 'android.widget.EditText' : 'RCTUITextField')));
/** Caixa de marcar ou opção pelo rótulo acessível. */
export const controle = (texto: string | RegExp) =>
  // No iOS com a nova arquitetura (Fabric), a view acessível é RCTViewComponentView.
  element(by.label(texto).and(by.type(android() ? 'android.view.ViewGroup' : 'RCTViewComponentView')));
/** `it` que só roda no Android; no iOS aparece como pulado no relatório. */
export const soAndroid = (nome: string, fn: () => Promise<void>) =>
  (android() ? it : it.skip)(nome, fn);
/** Aba inferior (Hoje, Eventos, Ingressos, Perfil). */
export const aba = (nome: 'hoje' | 'eventos' | 'ingressos' | 'perfil') => element(by.id(`aba-${nome}`));

/** Quando um passo falha, o registro diz o que havia na tela e guarda uma foto pequena: é o que dá para ler depois, sem baixar nada. */
async function comRelato(passo: string, fazer: () => Promise<void>): Promise<void> {
  try { await fazer(); } catch (falha) {
    const arvore = await device.generateViewHierarchyXml().catch(() => '');
    const textos = [...arvore.matchAll(/\b(?:text|label)="([^"]{2,120})"/g)].map((achado) => achado[1]);
    process.stdout.write(`FALHOU ${passo}\nNA TELA ${[...new Set(textos)].slice(0, 60).join(' | ') || '(nada)'}\n`);
    if (android()) {
      try {
        const foto = join(tmpdir(), 'falha.png');
        writeFileSync(foto, execFileSync('adb', ['-s', device.id, 'exec-out', 'screencap', '-p'], { maxBuffer: 30_000_000 }));
        process.stdout.write(`FOTO ${execFileSync('convert', [foto, '-resize', '300x', '-quality', '50', 'jpg:-'], { maxBuffer: 9_000_000 }).toString('base64')}\n`);
      } catch { /* sem foto, fica o texto */ }
    }
    throw falha;
  }
}

export async function verTexto(texto: string | RegExp, ms = ESPERA): Promise<void> {
  await comRelato(`ver ${String(texto)}`, () => waitFor(element(by.text(texto))).toBeVisible().withTimeout(ms));
}

export async function verRotulo(texto: string | RegExp, ms = ESPERA): Promise<void> {
  await comRelato(`ver ${String(texto)}`, () => waitFor(element(by.label(texto))).toBeVisible().withTimeout(ms));
}

export async function tocar(texto: string | RegExp): Promise<void> {
  await comRelato(`tocar ${String(texto)}`, () => waitFor(botao(texto)).toBeVisible().withTimeout(ESPERA));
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
  await tocar('Já tenho conta');
  await tocar('Usar meu e-mail');
  await verTexto('Qual é o seu e-mail?');
  await campo('E-mail').replaceText(email);
  await tocar('Receber código');

  await verTexto('Digite o código');
  await campo('Código de 6 números').replaceText(await codigoDeAcesso(email));
  await tocar('Entrar');

  await verTexto('Para o ingresso sair no seu nome');
  await campo('Nome no crachá').replaceText(nome);
  await controle('Li e aceito os Termos de uso e a Política de privacidade').tap();
  await tocar('Continuar');
  await verTexto('O que ajuda você a participar?');
  await tocar('Não preciso de nada');
  await waitFor(aba('hoje')).toBeVisible().withTimeout(ESPERA);
}

/**
 * Liga ou desliga a rede do aparelho (modo avião + Wi-Fi + dados).
 * Só no Android: o simulador do iOS usa a rede do Mac e não tem como cortá-la
 * por comando, então lá a jornada sem internet não roda (ver `soAndroid`).
 */
export function rede(ligada: boolean): void {
  if (!android()) return;
  const adb = (...args: string[]) => execFileSync('adb', ['-s', device.id, 'shell', ...args], { stdio: 'ignore' });
  adb('cmd', 'connectivity', 'airplane-mode', ligada ? 'disable' : 'enable');
  adb('svc', 'wifi', ligada ? 'enable' : 'disable');
  adb('svc', 'data', ligada ? 'enable' : 'disable');
}
