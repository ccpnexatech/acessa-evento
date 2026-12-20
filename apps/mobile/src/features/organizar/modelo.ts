/** Regras puras de "Montar meu evento" (G1 do design), iguais às da API. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';

export interface OrganizacaoMinha { readonly id: string; readonly nome: string; readonly papeis: readonly string[] }

export interface RascunhoEvento {
  readonly organizacaoId: string | null;
  readonly nomeOrganizacao: string;
  readonly nome: string;
  readonly tipo: TipoEvento | null;
  /** Como a pessoa digita: DD/MM/AAAA. */
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursos: readonly RecursoEvento[];
  /** Separados por vírgula, como a pessoa digita. */
  readonly termos: string;
  readonly descricao: string;
  /** Foto da capa (opcional): endereço https e o que ela mostra, sempre juntos (ADR 0045). */
  readonly capaUrl: string;
  readonly capaDescricao: string;
}

export const RASCUNHO_VAZIO: RascunhoEvento = {
  organizacaoId: null, nomeOrganizacao: '', nome: '', tipo: null, inicio: '', fim: '', local: '', recursos: [], termos: '', descricao: '',
  capaUrl: '', capaDescricao: '',
};

/** Só quem é dono ou admin cria evento na organização. */
export const podeCriarEm = (o: OrganizacaoMinha): boolean => o.papeis.some((p) => p === 'dono' || p === 'admin');

/** "31/12/2026" → "2026-12-31"; data que não existe dá null. */
export function dataIso(texto: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto.trim());
  if (!m) return null;
  const [d, mes, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(a, mes - 1, d));
  if (data.getUTCFullYear() !== a || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== d) return null;
  return data.toISOString().slice(0, 10);
}

/** Máscara enquanto digita: só números, com as barras no lugar. */
export const mascaraData = (texto: string): string => {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean).join('/');
};

/** Endereço do evento a partir do nome: "Forró Pé de Serra" em 2027 → "forro-pe-de-serra-2027". */
export function slugDoNome(nome: string, ano: string): string {
  const base = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');
  return base.includes(ano) ? base : `${base || 'evento'}-${ano}`;
}

/** Mesmas regras da API (organizacao.ts): até 8 termos, de 2 a 30 letras, sem repetir. */
export function termosDoTexto(texto: string): string[] {
  const vistos = new Set<string>();
  for (const t of texto.split(',')) {
    const limpo = t.trim().toLocaleLowerCase('pt-BR');
    if (limpo.length >= 2 && limpo.length <= 30) vistos.add(limpo);
  }
  return [...vistos].slice(0, 8);
}

export type Erros = Partial<Record<keyof RascunhoEvento, string>>;

export function errosDaOrganizacao(r: RascunhoEvento): Erros {
  if (r.organizacaoId) return {};
  const n = r.nomeOrganizacao.trim();
  return n.length < 2 ? { nomeOrganizacao: 'Escreva o nome da organização, com 2 letras ou mais.' } : {};
}

export function errosDoEvento(r: RascunhoEvento, hoje: string): Erros {
  const e: Erros = {};
  if (r.nome.trim().length < 3) e.nome = 'Escreva o nome do evento, com 3 letras ou mais.';
  if (!r.tipo) e.tipo = 'Escolha uma categoria.';
  const inicio = dataIso(r.inicio);
  const fim = dataIso(r.fim);
  if (!inicio) e.inicio = 'Use o formato dia/mês/ano, como 15/03/2027.';
  else if (inicio < hoje) e.inicio = 'O primeiro dia já passou.';
  if (!fim) e.fim = 'Use o formato dia/mês/ano, como 16/03/2027.';
  else if (inicio && fim < inicio) e.fim = 'O último dia vem depois do primeiro.';
  if (!r.local.trim()) e.local = 'Diga a cidade ou o local.';
  return e;
}

const HTTPS = /^https:\/\/[^\s/]+\.[^\s]+$/;

/** Mesmas regras da API (ADR 0045): endereço https de até 300 letras e descrição de 5 a 200, os dois ou nenhum. */
/** Os dois campos da foto, no rascunho de "Montar meu evento" e na tela da capa (ADR 0048). */
export interface CamposCapa {
  readonly capaUrl: string;
  readonly capaDescricao: string;
}

export function errosDaCapa(r: CamposCapa): Erros {
  const url = r.capaUrl.trim();
  const descricao = r.capaDescricao.trim();
  if (!url && !descricao) return {};
  const e: Erros = {};
  if (!url) e.capaUrl = 'Cole o endereço da foto, ou apague a descrição.';
  else if (!HTTPS.test(url) || url.length > 300) e.capaUrl = 'Use um endereço que comece com https://.';
  if (descricao.length < 5) e.capaDescricao = 'Diga o que a foto mostra, com 5 letras ou mais. Quem não enxerga ouve esse texto.';
  else if (descricao.length > 200) e.capaDescricao = 'Use até 200 letras.';
  return e;
}

/** A capa pronta para a API, ou nada quando a pessoa não quis foto. */
export function capaDoRascunho(r: CamposCapa): { capaUrl: string; capaDescricao: string } | null {
  const capaUrl = r.capaUrl.trim();
  return capaUrl ? { capaUrl, capaDescricao: r.capaDescricao.trim() } : null;
}

/** O que a tela da capa precisa de um evento já criado (ADR 0048). */
export interface CapaDoEvento {
  readonly nome: string;
  readonly capaUrl: string | null;
  readonly capaDescricao: string | null;
  /** Só a administração do evento troca a foto. */
  readonly podeTrocar: boolean;
}
