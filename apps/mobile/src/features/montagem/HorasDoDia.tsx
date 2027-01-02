/** Que horas começa e termina, de meia em meia hora. */
import { Passador } from '@acessa-evento/ui';
import { andar, horaDe } from './horas';

interface Horas { readonly abre: number; readonly fecha: number }
interface Props { readonly horas: Horas; readonly variosDias: boolean; readonly aoMudar: (horas: Horas) => void }

const PASSO = 30;

export function HorasDoDia({ horas, variosDias, aoMudar }: Props) {
  const passador = (qual: keyof Horas, rotulo: string, nota: string) => (
    <Passador rotulo={rotulo} {...(nota ? { nota } : {})} valor={horaDe(horas[qual])} falaMenos={`${rotulo} meia hora antes`} falaMais={`${rotulo} meia hora depois`}
      onMenos={() => aoMudar({ ...horas, [qual]: andar(horas[qual], -PASSO) })} onMais={() => aoMudar({ ...horas, [qual]: andar(horas[qual], PASSO) })} />
  );
  const todos = variosDias ? 'todos os dias' : '';
  return <>{passador('abre', 'Começa', todos)}{passador('fecha', 'Termina', horas.fecha <= horas.abre ? 'no dia seguinte' : todos)}</>;
}
