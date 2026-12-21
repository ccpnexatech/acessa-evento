/** Foto da capa do evento: conferência e o formato que vai para a API. Regras puras. */
import type { Erros } from './validacao';

const HTTPS = /^https:\/\/[^\s/]+\.[^\s]+$/;

/** Os dois campos da foto, no rascunho de "Montar meu evento" e na tela da capa (ADR 0048). */
export interface CamposCapa {
  readonly capaUrl: string;
  readonly capaDescricao: string;
}

/** Mesmas regras da API (ADR 0045): endereço https de até 300 letras e descrição de 5 a 200, os dois ou nenhum. */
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
