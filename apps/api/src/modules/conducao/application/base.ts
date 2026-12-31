/** O que os casos da condução repetem: achar o evento e escrever para quem vai. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import type { DependenciasConducao } from './portas.ts';

export async function exigirEvento({ repositorio }: DependenciasConducao, pessoaId: string, slug: string) {
  const evento = await repositorio.evento(pessoaId, slug);
  if (!evento) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return evento;
}

export const diaPorExtenso = (dia: string): string =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${dia}T12:00:00Z`));

/** Um e-mail por pessoa. Falha de envio não desfaz a mudança: o aviso já está no app. */
export async function escrever(
  dependencias: DependenciasConducao, destinos: readonly Uint8Array[], assunto: string, linhas: readonly string[],
): Promise<number> {
  const envios = await Promise.allSettled(destinos.map((destino) =>
    dependencias.enviarEmail(dependencias.decifrarEmail(destino), assunto, linhas.join('\n'))));
  return envios.filter((envio) => envio.status === 'fulfilled').length;
}
