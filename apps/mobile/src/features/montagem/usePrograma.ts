/** A programação deste evento no relógio dele, com as salas e quem fala à mão. */
import { horasDoEvento, quantosDias } from './essenciais';
import type { Atividade, Palestrante, Sala } from './modelo';
import { noRelogio } from './programa';
import { useMontagem } from './ProvedorDaMontagem';

export function usePrograma() {
  const { evento, listas } = useMontagem();
  const salas = listas.salas as unknown as readonly Sala[];
  const palestrantes = listas.palestrantes as unknown as readonly Palestrante[];
  const atividades = (listas.atividades as unknown as readonly Atividade[]).map((atividade) => noRelogio(atividade, evento.inicio));
  return { salas, palestrantes, atividades, abre: horasDoEvento(evento).abre, dias: quantosDias(evento) };
}
