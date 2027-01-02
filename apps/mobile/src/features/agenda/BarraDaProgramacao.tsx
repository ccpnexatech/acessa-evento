/** Os dias do evento e a pílula "Minha agenda", que mostra só o que a pessoa escolheu. */
import { View } from 'react-native';
import { Chip, useTema } from '@acessa-evento/ui';
import { FaixaDeDias } from '../../shared/evento/FaixaDeDias';
import type { FiltrosDaAgenda } from './useFiltrosDaAgenda';
import { diaLocal } from './tempo';

interface Props {
  readonly filtros: FiltrosDaAgenda;
  readonly escolhidas: number;
  readonly hoje: string;
}

export function BarraDaProgramacao({ filtros, escolhidas, hoje }: Props) {
  // Com letra maior, a pílula desce para a linha de baixo e os dias ocupam a largura toda.
  const emDuasLinhas = useTema().letra !== 'normal';
  const dias = filtros.dias.map((dia) => ({ dia: dia.id, titulo: dia.extenso, acima: dia.id === hoje ? 'hoje' : dia.semana.toLowerCase(), numero: String(Number(dia.id.slice(8, 10))) }));
  return (
    <View className={emDuasLinhas ? 'items-start gap-3' : 'flex-row items-end gap-2'}>
      <View className={emDuasLinhas ? '-ml-2 w-full' : '-ml-2 flex-1'}><FaixaDeDias contida dias={dias} escolhido={filtros.dia ?? undefined} aoEscolher={filtros.setDia} passo={60} /></View>
      <Chip rotulo={escolhidas ? `Minha agenda, ${escolhidas}` : 'Minha agenda'} ligado={filtros.filtro.soFavoritas} onMudar={filtros.soFavoritas} />
    </View>
  );
}

export const hojeNoFuso = (agora: Date, fuso: string): string => diaLocal(agora.toISOString(), fuso);
