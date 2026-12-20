/**
 * Dados da equipe guardados no aparelho: listas de credenciamento e de
 * leitura (com nomes e pedidos de acessibilidade, dado sensível pela LGPD)
 * e as filas ainda não enviadas. Ao sair, tudo é apagado (relatório F1);
 * antes disso, quem tem fila pendente é avisado (U4).
 */
import { EVENTO_SLUG } from '../config';
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';

/** Eventos em que este aparelho já foi usado como leitor por ponto. */
export const CHAVE_LEITORES = 'leitor-eventos';

const chavesDoLeitor = (slug: string): string[] => [`acessos-${slug}-pacote`, `acessos-${slug}-ponto`, `acessos-${slug}-fila`];
const chavesDoCredenciamento = (slug: string): string[] => [`credenciamento-${slug}-pacote`, `credenciamento-${slug}-fila`];

async function leitores(cofre: Cofre): Promise<string[]> {
  const lista = await lerJson<unknown>(cofre, CHAVE_LEITORES);
  return Array.isArray(lista) ? lista.filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]{1,60}$/.test(s)) : [];
}

export async function registrarLeitor(cofre: Cofre, slug: string): Promise<void> {
  const atuais = await leitores(cofre);
  if (!atuais.includes(slug)) await cofre.gravar(CHAVE_LEITORES, JSON.stringify([...atuais, slug]));
}

async function pendentesEm(cofre: Cofre, chave: string): Promise<number> {
  const salvo = await lerJson<{ pendentes?: unknown[] }>(cofre, chave);
  return Array.isArray(salvo?.pendentes) ? salvo.pendentes.length : 0;
}

/** Check-ins e leituras feitos neste aparelho que ainda não chegaram ao servidor. */
export async function pendentesDaEquipe(cofre: Cofre): Promise<number> {
  const filas = [`credenciamento-${EVENTO_SLUG}-fila`, ...(await leitores(cofre)).map((s) => `acessos-${s}-fila`)];
  const contagens = await Promise.all(filas.map((f) => pendentesEm(cofre, f)));
  return contagens.reduce((a, b) => a + b, 0);
}

export async function apagarDadosDaEquipe(cofre: Cofre): Promise<void> {
  const chaves = [
    'equipe-eventos', 'credenciamento-portao', CHAVE_LEITORES,
    ...chavesDoCredenciamento(EVENTO_SLUG),
    ...(await leitores(cofre)).flatMap(chavesDoLeitor),
  ];
  for (const chave of chaves) await cofre.apagar(chave);
}
