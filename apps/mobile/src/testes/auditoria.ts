/**
 * Auditoria automática de acessibilidade sobre a árvore renderizada (feature 06).
 * Confere, em cada tela e tema:
 *  - todo controle tem papel e nome acessível;
 *  - todo controle tem alvo de toque de pelo menos 48 pt (altura e largura, com hitSlop);
 *  - todo texto tem contraste de 4,5:1 com o fundo real (3:1 se for texto grande);
 *  - nenhum texto é cortado com reticências (fonte em 200%);
 *  - campos e imagens têm nome.
 * Controles desabilitados ficam fora do contraste, como na WCAG.
 */
import { StyleSheet } from 'react-native';
import { contraste, tamanho } from '@acessa-evento/tokens';

/** Formato do toJSON() da Testing Library (só o que usamos). */
export interface No {
  readonly type: string;
  readonly props: Readonly<Record<string, unknown>>;
  readonly children: readonly (No | string)[] | null;
}
type Estilo = { [chave: string]: unknown };

const PAPEIS_DE_CONTROLE = new Set(['button', 'togglebutton', 'tab', 'radio', 'checkbox', 'link', 'switch', 'menuitem']);
const ALVO = tamanho.touchMin;

export interface Violacao {
  readonly regra: 'nome' | 'papel' | 'alvo' | 'contraste' | 'corte' | 'campo' | 'imagem';
  readonly onde: string;
  readonly detalhe: string;
}

const estiloDe = (no: No): Estilo => (StyleSheet.flatten(no.props['style'] as never) ?? {}) as Estilo;
const filhos = (no: No): No[] => (no.children ?? []).filter((item): item is No => typeof item === 'object');

function textoDe(alvo: No | string): string {
  if (typeof alvo === 'string') return alvo;
  if (alvo.props['accessibilityElementsHidden'] || alvo.props['importantForAccessibility'] === 'no-hide-descendants') return '';
  return (alvo.children ?? []).map(textoDe).join('');
}

function hex(cor: unknown): string | null {
  if (typeof cor !== 'string') return null;
  if (/^#[0-9a-f]{6}$/i.test(cor)) return cor;
  if (/^#[0-9a-f]{3}$/i.test(cor)) return `#${[...cor.slice(1)].map((caractere) => caractere + caractere).join('')}`;
  return null;
}

function numeroOuNulo(valor: unknown): number | null {
  return typeof valor === 'number' ? valor : null;
}

function alvoOk(no: No): { ok: boolean; altura: number | null; largura: number | null } {
  const estilo = estiloDe(no);
  const slop = no.props['hitSlop'];
  const folga = typeof slop === 'number' ? { top: slop, bottom: slop, left: slop, right: slop } : (slop as Record<string, number> | undefined) ?? {};
  const alturaBase = numeroOuNulo(estilo['height']) ?? numeroOuNulo(estilo['minHeight']);
  const larguraBase = numeroOuNulo(estilo['width']) ?? numeroOuNulo(estilo['minWidth']);
  const altura = alturaBase === null ? null : alturaBase + (folga['top'] ?? 0) + (folga['bottom'] ?? 0);
  // Sem largura fixa, o controle ocupa a linha (flex) e a largura não limita o alvo.
  const largura = larguraBase === null ? null : larguraBase + (folga['left'] ?? 0) + (folga['right'] ?? 0);
  return { ok: altura !== null && altura >= ALVO && (largura === null || largura >= ALVO), altura, largura };
}

function textoGrande(estilo: Estilo): boolean {
  const corpo = numeroOuNulo(estilo['fontSize']) ?? 14;
  const negrito = ['bold', '600', '700', '800', '900'].includes(String(estilo['fontWeight'] ?? ''));
  return corpo >= 24 || (negrito && corpo >= 18.66);
}

export function auditar(raiz: No | No[] | null, fundoDaTela: string): Violacao[] {
  const violacoes: Violacao[] = [];
  const visitar = (no: No, fundo: string, desabilitado: boolean) => {
    const estilo = estiloDe(no);
    const fundoAqui = hex(estilo['backgroundColor']) ?? fundo;
    const papel = no.props['accessibilityRole'] as string | undefined;
    const estado = (no.props['accessibilityState'] ?? {}) as { disabled?: boolean };
    const inativo = desabilitado || Boolean(estado.disabled);
    const nome = (no.props['accessibilityLabel'] as string | undefined) ?? textoDe(no).trim();
    const tocavel = typeof no.props['onClick'] === 'function' || typeof no.props['onResponderRelease'] === 'function';

    if (no.type === 'View' && tocavel) {
      const onde = nome || `(${papel ?? 'sem papel'})`;
      if (!papel || !PAPEIS_DE_CONTROLE.has(papel)) violacoes.push({ regra: 'papel', onde, detalhe: `papel "${papel ?? 'nenhum'}"` });
      if (!nome) violacoes.push({ regra: 'nome', onde, detalhe: 'controle sem nome acessível' });
      const alvo = alvoOk(no);
      if (!alvo.ok) violacoes.push({ regra: 'alvo', onde, detalhe: `alvo ${alvo.altura ?? '?'} x ${alvo.largura ?? 'flex'} pt, mínimo ${ALVO}` });
    }
    if (no.type === 'TextInput' && !no.props['accessibilityLabel']) violacoes.push({ regra: 'campo', onde: String(no.props['placeholder'] ?? 'campo'), detalhe: 'campo sem rótulo' });
    if (papel === 'image' && !no.props['accessibilityLabel']) violacoes.push({ regra: 'imagem', onde: 'imagem', detalhe: 'imagem sem descrição' });

    if (no.type === 'Text') {
      if (no.props['numberOfLines']) violacoes.push({ regra: 'corte', onde: textoDe(no), detalhe: 'numberOfLines corta o texto com fonte grande' });
      const proprio = (no.children ?? []).filter((item) => typeof item === 'string').join('').trim();
      const cor = hex(estilo['color']);
      if (proprio && cor && !inativo) {
        const razao = contraste(cor, fundoAqui);
        const minimo = textoGrande(estilo) ? 3 : 4.5;
        if (razao < minimo) violacoes.push({ regra: 'contraste', onde: proprio.slice(0, 40), detalhe: `${razao.toFixed(2)}:1 (${cor} sobre ${fundoAqui}), mínimo ${minimo}:1` });
      }
    }
    for (const filho of filhos(no)) visitar(filho, fundoAqui, inativo);
  };
  for (const no of Array.isArray(raiz) ? raiz : raiz ? [raiz] : []) visitar(no, fundoDaTela, false);
  return violacoes;
}

export function descrever(lista: readonly Violacao[]): string {
  return lista.map((violacao) => `[${violacao.regra}] ${violacao.onde}: ${violacao.detalhe}`).join('\n');
}
