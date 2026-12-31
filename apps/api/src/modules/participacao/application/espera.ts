/** Avisa por e-mail quem foi chamado na lista de espera. O aviso também fica no app. */
import type { DependenciasParticipacao } from './portas.ts';

const prazo = (instante: string): string =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(instante));

export async function avisarChamados({ repositorio, decifrarEmail, enviarEmail }: DependenciasParticipacao): Promise<number> {
  const chamadas = await repositorio.chamadasAAvisar();
  for (const chamada of chamadas) {
    const texto = [
      `Abriu uma vaga no ${chamada.evento}, e ela é sua até ${prazo(chamada.chamadaAte)}.`, '',
      'Abra o Picote, entre na página do evento e toque em "Pegar meu ingresso".',
      'Se não puder ir, não precisa fazer nada: a vaga passa para a próxima pessoa.',
    ].join('\n');
    // Falha de envio não tira a vaga de ninguém: ela continua presa e visível no app.
    await enviarEmail(decifrarEmail(chamada.emailCifrado), `Abriu uma vaga no ${chamada.evento}`, texto).catch(() => undefined);
  }
  return chamadas.length;
}
