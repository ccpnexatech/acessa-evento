/** O que mudou num evento que já tem gente, para mostrar antes de avisar. Regras puras. */
import type { Troca } from '@acessa-evento/ui';
import { diasEscritos, horarioEscrito, horasDoEvento } from './essenciais';
import type { EventoMontado } from './modelo';

type Mudanca = Partial<Pick<EventoMontado, 'inicio' | 'fim' | 'abre' | 'fecha' | 'local' | 'endereco' | 'transmissao'>>;

export function trocasEntre(antes: EventoMontado, mudanca: Mudanca, hoje: string): Troca[] {
  const depois = { ...antes, ...mudanca };
  const horario = (evento: EventoMontado) => { const { abre, fecha } = horasDoEvento(evento); return horarioEscrito(abre, fecha); };
  const pares: readonly (readonly [string, string, string])[] = [
    ['Horário', horario(antes), horario(depois)],
    ['Dia', diasEscritos(antes.inicio, antes.fim, hoje), diasEscritos(depois.inicio, depois.fim, hoje)],
    ['Lugar', antes.local, depois.local],
    ['Endereço', antes.transmissao ?? antes.endereco ?? '', depois.transmissao ?? depois.endereco ?? ''],
  ];
  return pares.filter(([, era, fica]) => era !== fica).map(([nome, era, fica]) => ({ nome, antes: era, depois: fica }));
}

/** A mensagem que vai para quem tem ingresso. */
export const avisoDaMudanca = (trocas: readonly Troca[]): { titulo: string; corpo: string } => ({
  titulo: trocas.length === 1 ? `Mudou: ${trocas[0]?.nome.toLowerCase()}` : 'O evento mudou',
  corpo: trocas.map(({ nome, antes, depois }) => `${nome}: era ${antes}, agora é ${depois}.`).join(' '),
});
