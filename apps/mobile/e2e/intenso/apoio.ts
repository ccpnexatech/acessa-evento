/**
 * Apoio do teste intenso (ADR 0057): cinco pessoas usam o app ao mesmo tempo, por 30 minutos,
 * contra o servidor de teste. Cada ação vale por si: se falhar, o motivo e a tela vão para o
 * registro, o app reabre e a pessoa segue usando.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { by, device, element, expect as esperar } from 'detox';
import { aba, campo } from '../apoio';

export const PERFIL = process.env.E2E_PERFIL ?? '';
export const CODIGO = process.env.E2E_CODIGO ?? '';
const API = process.env.E2E_API ?? '';
const REGISTRO = process.env.E2E_REGISTRO ?? join(tmpdir(), `intenso-${PERFIL}.log`);
const PACOTE = 'br.com.ccpnexatech.acessaevento';
const ESPERA = 20_000;

type Achado = Detox.IndexableNativeElement | Detox.NativeElement;
interface Resultado { readonly acao: string; readonly certo: boolean; readonly ms: number }
export const resultados: Resultado[] = [];

const anotar = (linha: string): void => appendFileSync(REGISTRO, `${linha}\n`);
const adb = (...argumentos: string[]): Buffer => execFileSync('adb', ['-s', device.id, ...argumentos], { maxBuffer: 30_000_000 });
export const pausa = (ms: number): Promise<void> => new Promise((pronto) => { setTimeout(pronto, ms); });

/** Texto escrito na tela ou nome lido pelo leitor de tela. */
const porNome = (nome: string | RegExp) => [by.text(nome), by.label(nome)];

/** Procura entre as telas empilhadas a que está à vista. */
async function aVista(filtros: Detox.NativeMatcher[]): Promise<Achado | null> {
  for (const filtro of filtros) {
    for (const indice of [0, 1, 2]) {
      const candidato = element(filtro).atIndex(indice);
      try {
        await esperar(candidato).toBeVisible(40);
        return candidato;
      } catch { /* tenta o próximo */ }
    }
  }
  return null;
}

export async function rolar(direcao: 'down' | 'up', passo = 450): Promise<boolean> {
  const tela = await aVista([by.id('tela-rolagem')]);
  if (!tela) return false;
  try {
    await tela.scroll(passo, direcao, NaN, 0.6);
    return true;
  } catch {
    return false;
  }
}

/** Espera o texto aparecer, rolando a tela se for preciso. */
export async function ver(nome: string | RegExp, ms = ESPERA): Promise<Achado> {
  const limite = Date.now() + ms;
  let descendo = true;
  let rolagens = 0;
  while (Date.now() < limite) {
    const achado = await aVista(porNome(nome));
    if (achado) return achado;
    if (Date.now() > limite - ms + 2_000) {
      const rolou = await rolar(descendo ? 'down' : 'up');
      rolagens += 1;
      if (!rolou && rolagens > 1) descendo = !descendo;
    } else await pausa(300);
  }
  throw new Error(`não apareceu: ${String(nome)}`);
}

export const existe = async (nome: string | RegExp): Promise<boolean> => (await aVista(porNome(nome))) !== null;
export async function tocar(nome: string | RegExp, ms = ESPERA): Promise<void> { await (await ver(nome, ms)).tap(); }
export async function naoVer(nome: string | RegExp): Promise<void> {
  if (await existe(nome)) throw new Error(`não devia aparecer: ${String(nome)}`);
}
/** Volta ao começo da tela, onde ficam as abas, a busca e os filtros. */
export async function aoTopo(): Promise<void> {
  const tela = await aVista([by.id('tela-rolagem')]);
  await tela?.scrollTo('top').catch(() => undefined);
}
/** Confirma na janela de cima, cujo botão repete o nome do que abriu a janela. */
export async function confirmar(nome: string): Promise<void> {
  for (const indice of [3, 2, 1, 0]) {
    try { await element(by.text(nome)).atIndex(indice).tap(); return; } catch { /* o da janela é o último da lista */ }
  }
  throw new Error(`não deu para confirmar: ${nome}`);
}
/** Marca caixa ou opção pelo nome que o leitor de tela lê. */
export async function marcar(nome: string | RegExp): Promise<void> {
  await ver(nome);
  const alvo = await aVista([by.label(nome).and(by.type('android.view.ViewGroup')), by.label(nome)]);
  if (!alvo) throw new Error(`não achei a opção: ${String(nome)}`);
  await alvo.tap();
}
export async function escrever(rotulo: string, texto: string): Promise<void> {
  await ver(rotulo);
  await campo(rotulo).replaceText(texto);
}

/** Abre uma tela pelo endereço, como quem toca num link. */
export async function abrir(caminho: string): Promise<void> { await device.openURL({ url: `acessaevento://${caminho}` }); }
export async function irParaAba(nome: Parameters<typeof aba>[0]): Promise<void> {
  for (let volta = 0; volta < 20 && !(await aVista([by.id(`aba-${nome}`)])); volta += 1) await device.pressBack();
  await aba(nome).tap();
}
export const permitirCamera = (): void => { adb('shell', 'pm', 'grant', PACOTE, 'android.permission.CAMERA'); };

async function textosDaTela(): Promise<string> {
  try {
    const arvore = await device.generateViewHierarchyXml();
    const textos = [...arvore.matchAll(/\b(?:text|label)="([^"]{2,160})"/g)].map((achado) => achado[1] ?? '');
    return [...new Set(textos)].slice(0, 60).join(' | ');
  } catch (falha) {
    return `(sem leitura da tela: ${(falha as Error).message.split('\n')[0]})`;
  }
}

/** A foto vai em pedaços para o registro, porque é ele que fica guardado. */
export function foto(nome: string): void {
  try {
    const base = join(tmpdir(), `foto-${Date.now()}`);
    writeFileSync(`${base}.png`, adb('exec-out', 'screencap', '-p'));
    const jpg = execFileSync('convert', [`${base}.png`, '-resize', '400x', '-quality', '60', 'jpg:-'], { maxBuffer: 9_000_000 }).toString('base64');
    const pedacos = jpg.match(/.{1,6000}/g) ?? [];
    pedacos.forEach((pedaco, indice) => anotar(`FOTO|${PERFIL}|${nome}|${indice + 1}/${pedacos.length}|${pedaco}`));
  } catch (falha) {
    anotar(`FOTO-FALHOU|${PERFIL}|${nome}|${(falha as Error).message.split('\n')[0]}`);
  }
}

const fotografadas = new Set<string>();
/** Uma ação da pessoa, com tempo, resultado e recuperação. */
export async function acao(nome: string, fazer: () => Promise<void>): Promise<boolean> {
  const inicio = Date.now();
  try {
    await fazer();
    const ms = Date.now() - inicio;
    resultados.push({ acao: nome, certo: true, ms });
    anotar(`CERTO|${PERFIL}|${nome}|${ms}`);
    if (!fotografadas.has(nome)) { fotografadas.add(nome); foto(nome); }
    return true;
  } catch (falha) {
    const ms = Date.now() - inicio;
    resultados.push({ acao: nome, certo: false, ms });
    anotar(`FALHA|${PERFIL}|${nome}|${ms}|${(falha as Error).message.split('\n').slice(0, 3).join(' ').slice(0, 400)}`);
    anotar(`TELA|${PERFIL}|${nome}|${await textosDaTela()}`);
    foto(`falha: ${nome}`);
    await device.launchApp({ newInstance: true }).catch(() => undefined);
    return false;
  }
}

/** Pede o código e entra. Conta nova ainda confirma o nome e os termos. */
export async function entrar(email: string, nomeNovo?: string): Promise<void> {
  if (await existe('Já tenho conta')) await tocar('Já tenho conta');
  if (await existe('Usar meu e-mail')) await tocar('Usar meu e-mail');
  await escrever('E-mail', email);
  await tocar('Receber código');
  await ver('Digite o código');
  await escrever('Código de 6 números', CODIGO);
  await tocar('Entrar');
  if (nomeNovo) {
    await ver('Para o ingresso sair no seu nome');
    await escrever('Nome no crachá', nomeNovo);
    await tocar('Continuar');
    await ver('Para continuar, aceite os termos.');
    await marcar('Li e aceito os Termos de uso e a Política de privacidade');
    await tocar('Continuar');
    await ver('O que ajuda você a participar?'); await marcar('Libras'); await tocar('Continuar');
  }
  await ver('Perfil', 30_000);
}
export async function sair(): Promise<void> {
  await irParaAba('perfil');
  await tocar('Sair da conta');
  await ver('Cancelar');
  await confirmar('Sair');
  await ver('Usar meu e-mail');
}

/** Pedido direto ao servidor, para tentar o que a tela nem oferece. */
export async function pedir(metodo: string, caminho: string, token?: string, corpo?: unknown): Promise<{ status: number; dados: Record<string, unknown> }> {
  const cabecalhos = { ...(corpo ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) };
  const resposta = await fetch(`${API}${caminho}`, { method: metodo, headers: cabecalhos, ...(corpo ? { body: JSON.stringify(corpo) } : {}) });
  return { status: resposta.status, dados: await resposta.json().catch(() => ({})) as Record<string, unknown> };
}
export async function esperarRecusa(metodo: string, caminho: string, token?: string, corpo?: unknown): Promise<void> {
  const { status } = await pedir(metodo, caminho, token, corpo);
  if (![401, 403, 404].includes(status)) throw new Error(`o servidor deixou passar: ${metodo} ${caminho} respondeu ${status}`);
}

/** Todo mundo começa junto; depois cada um repete o seu dia até o tempo acabar. */
export async function usarAteOFim(minutos: number, dia: (volta: number) => Promise<void>): Promise<void> {
  const fim = Date.now() + minutos * 60_000;
  for (let volta = 1; Date.now() < fim; volta += 1) {
    anotar(`VOLTA|${PERFIL}|${volta}|${new Date().toISOString()}`);
    await dia(volta);
  }
}
export function resumo(): readonly string[] {
  const nomes = [...new Set(resultados.map((resultado) => resultado.acao))];
  return nomes.map((nome) => {
    const vezes = resultados.filter((resultado) => resultado.acao === nome);
    const tempos = vezes.map((vez) => vez.ms).sort((menor, maior) => menor - maior);
    const linha = `RESUMO|${PERFIL}|${nome}|${vezes.filter((vez) => vez.certo).length}/${vezes.length}|${tempos[Math.floor(tempos.length / 2)] ?? 0}`;
    anotar(linha);
    return linha;
  });
}
