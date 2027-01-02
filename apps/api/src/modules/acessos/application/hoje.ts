/** "Chegou o dia" para a organização, e os avisos para quem participa. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { eventoDaEquipe } from './evento.ts';
import type { AvisoRecebido, PontoHoje } from './modelos.ts';
import type { DependenciasAcessos } from './portas.ts';

/** Ponto sem sincronizar há mais que isto aparece em "Chegou o dia" pedindo atenção. */
export const LIMITE_SEM_SINCRONIZAR_MS = 30 * 60_000;

const DIA = 24 * 60;
/** Até 2 horas em minutos, até 2 dias em horas, depois em dias. */
export const haQuanto = (minutos: number): string => (minutos < 120 ? `${minutos} min` : minutos < 2 * DIA ? `${Math.floor(minutos / 60)} horas` : `${Math.floor(minutos / DIA)} dias`);

function comAtencao(ponto: PontoHoje, agora: number) {
  const semSincronizar = ponto.ultimaSincEm === null ? null : Math.floor((agora - Date.parse(ponto.ultimaSincEm)) / 60_000);
  const atencao = !ponto.ativo ? null
    : semSincronizar === null ? 'Ainda não sincronizou. Abra o leitor neste ponto com internet.'
      : semSincronizar * 60_000 > LIMITE_SEM_SINCRONIZAR_MS ? `Sem atualizar há ${haQuanto(semSincronizar)}. Peça para abrir o leitor com internet.` : null;
  return { ...ponto, minutosSemSincronizar: semSincronizar, atencao };
}

/** Entradas registradas por ponto e o que pede atenção. Nunca lotação. */
export async function chegouODia(dependencias: DependenciasAcessos, pessoaId: string, slug: string) {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const { repositorio } = dependencias;
  const [pontos, numeros] = await Promise.all([repositorio.hoje(pessoaId, evento.id), repositorio.numeros(pessoaId, evento.id)]);
  const agora = dependencias.agoraMs();
  return { numeros, pontos: pontos.map((ponto) => comAtencao(ponto, agora)), geradoEm: new Date(agora).toISOString() };
}

/** Avisos da organização para a categoria de quem pergunta. A política do banco escolhe quais; aqui só se pede. */
export async function avisosRecebidos(dependencias: DependenciasAcessos, pessoaId: string, slug: string): Promise<{ avisos: AvisoRecebido[] }> {
  const avisos = await dependencias.repositorio.avisos(pessoaId, slug);
  if (!avisos) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return { avisos };
}
