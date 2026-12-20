/** Regras puras de "Montar meu evento" (G1 do design), iguais às da API. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import { semAcento } from '../../shared/texto';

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
export const podeCriarEm = (organizacao: OrganizacaoMinha): boolean => organizacao.papeis.some((papel) => papel === 'dono' || papel === 'admin');

/** "31/12/2026" → "2026-12-31"; data que não existe dá null. */
export function dataIso(texto: string): string | null {
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const [dia, mes, ano] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return null;
  return data.toISOString().slice(0, 10);
}

/** Máscara enquanto digita: só números, com as barras no lugar. */
export const mascaraData = (texto: string): string => {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4, 8)].filter(Boolean).join('/');
};

/** Endereço do evento a partir do nome: "Forró Pé de Serra" em 2027 → "forro-pe-de-serra-2027". */
export function slugDoNome(nome: string, ano: string): string {
  const base = semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');
  return base.includes(ano) ? base : `${base || 'evento'}-${ano}`;
}

/** Mesmas regras da API (organizacao.ts): até 8 termos, de 2 a 30 letras, sem repetir. */
export function termosDoTexto(texto: string): string[] {
  const vistos = new Set<string>();
  for (const parte of texto.split(',')) {
    const limpo = parte.trim().toLocaleLowerCase('pt-BR');
    if (limpo.length >= 2 && limpo.length <= 30) vistos.add(limpo);
  }
  return [...vistos].slice(0, 8);
}

export type Erros = Partial<Record<keyof RascunhoEvento, string>>;

export function errosDaOrganizacao(rascunho: RascunhoEvento): Erros {
  if (rascunho.organizacaoId) return {};
  const nome = rascunho.nomeOrganizacao.trim();
  return nome.length < 2 ? { nomeOrganizacao: 'Escreva o nome da organização, com 2 letras ou mais.' } : {};
}

export function errosDoEvento(rascunho: RascunhoEvento, hoje: string): Erros {
  const erros: Erros = {};
  if (rascunho.nome.trim().length < 3) erros.nome = 'Escreva o nome do evento, com 3 letras ou mais.';
  if (!rascunho.tipo) erros.tipo = 'Escolha uma categoria.';
  const inicio = dataIso(rascunho.inicio);
  const fim = dataIso(rascunho.fim);
  if (!inicio) erros.inicio = 'Use o formato dia/mês/ano, como 15/03/2027.';
  else if (inicio < hoje) erros.inicio = 'O primeiro dia já passou.';
  if (!fim) erros.fim = 'Use o formato dia/mês/ano, como 16/03/2027.';
  else if (inicio && fim < inicio) erros.fim = 'O último dia vem depois do primeiro.';
  if (!rascunho.local.trim()) erros.local = 'Diga a cidade ou o local.';
  return erros;
}

const HTTPS = /^https:\/\/[^\s/]+\.[^\s]+$/;

/** Mesmas regras da API (ADR 0045): endereço https de até 300 letras e descrição de 5 a 200, os dois ou nenhum. */
/** Os dois campos da foto, no rascunho de "Montar meu evento" e na tela da capa (ADR 0048). */
export interface CamposCapa {
  readonly capaUrl: string;
  readonly capaDescricao: string;
}

export function errosDaCapa(campos: CamposCapa): Erros {
  const url = campos.capaUrl.trim();
  const descricao = campos.capaDescricao.trim();
  if (!url && !descricao) return {};
  const erros: Erros = {};
  if (!url) erros.capaUrl = 'Cole o endereço da foto, ou apague a descrição.';
  else if (!HTTPS.test(url) || url.length > 300) erros.capaUrl = 'Use um endereço que comece com https://.';
  if (descricao.length < 5) erros.capaDescricao = 'Diga o que a foto mostra, com 5 letras ou mais. Quem não enxerga ouve esse texto.';
  else if (descricao.length > 200) erros.capaDescricao = 'Use até 200 letras.';
  return erros;
}

/** A capa pronta para a API, ou nada quando a pessoa não quis foto. */
export function capaDoRascunho(campos: CamposCapa): { capaUrl: string; capaDescricao: string } | null {
  const capaUrl = campos.capaUrl.trim();
  return capaUrl ? { capaUrl, capaDescricao: campos.capaDescricao.trim() } : null;
}

/** O que a tela da capa precisa de um evento já criado (ADR 0048). */
export interface CapaDoEvento {
  readonly nome: string;
  readonly capaUrl: string | null;
  readonly capaDescricao: string | null;
  /** Só a administração do evento troca a foto. */
  readonly podeTrocar: boolean;
}
