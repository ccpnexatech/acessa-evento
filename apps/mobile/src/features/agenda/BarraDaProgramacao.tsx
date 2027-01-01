/** Os dias do evento e a pílula "Minha agenda", que mostra só o que a pessoa escolheu. */
import { View } from 'react-native';
import { Chip } from '@acessa-evento/ui';
import { FaixaDeDias } from '../../shared/evento/FaixaDeDias';
import type { FiltrosDaAgenda } from './useFiltrosDaAgenda';
import { diaLocal } from './tempo';

interface Props {
  readonly filtros: FiltrosDaAgenda;
  readonly escolhidas: number;
  readonly hoje: string;
}

export function BarraDaProgramacao({ filtros, escolhidas, hoje }: Props) {
  const dias = filtros.dias.map((dia) => ({ dia: dia.id, titulo: dia.extenso, acima: dia.id === hoje ? 'hoje' : dia.semana.toLowerCase(), numero: String(Number(dia.id.slice(8, 10))) }));
  return (
    <View className="flex-row items-end gap-2">
      <View className="-ml-2 flex-1"><FaixaDeDias contida dias={dias} escolhido={filtros.dia ?? undefined} aoEscolher={filtros.setDia} passo={60} /></View>
      <Chip rotulo={escolhidas ? `Minha agenda, ${escolhidas}` : 'Minha agenda'} ligado={filtros.filtro.soFavoritas} onMudar={filtros.soFavoritas} />
    </View>
  );
}

export const hojeNoFuso = (agora: Date, fuso: string): string => diaLocal(agora.toISOString(), fuso);
