/** Dias, busca e os horários do dia; sem nada no filtro, diz como voltar. */
import { View } from 'react-native';
import { CampoBusca, EstadoTela } from '@acessa-evento/ui';
import { BarraDaProgramacao, hojeNoFuso } from './BarraDaProgramacao';
import { ChipsDaAgenda } from './ChipsDaAgenda';
import { porHorario } from './daVez';
import { FileiraDoHorario } from './FileiraDoHorario';
import type { AcoesDaProgramacao } from './FileiraDoHorario';
import type { FiltrosDaAgenda } from './useFiltrosDaAgenda';

interface Props {
  readonly filtros: FiltrosDaAgenda;
  readonly buscando: boolean;
  readonly acoes: AcoesDaProgramacao;
  readonly agora: Date;
}

export function Programacao({ filtros, buscando, acoes, agora }: Props) {
  const horarios = porHorario(filtros.visiveis, acoes.fuso, agora);
  return (
    <>
      <BarraDaProgramacao filtros={filtros} escolhidas={acoes.favoritas.size} hoje={hojeNoFuso(agora, acoes.fuso)} />
      {buscando ? <View className="gap-3"><CampoBusca rotulo="Buscar palestra ou palestrante" value={filtros.filtro.busca} onChangeText={filtros.buscar} /><ChipsDaAgenda filtros={filtros} /></View> : null}
      {horarios.map((horario) => <FileiraDoHorario key={horario.chave} horario={horario} acoes={acoes} />)}
      {horarios.length ? null : (
        <EstadoTela tipo="vazio" titulo={filtros.filtro.soFavoritas ? 'Nada na sua agenda neste dia' : 'Nenhuma atividade encontrada'} texto={filtros.filtro.soFavoritas ? 'Toque no + de uma atividade para pôr aqui.' : 'Tente outro dia ou tire algum filtro.'}
          {...(filtros.filtrando ? { rotuloAcao: 'Ver todas', onAcao: filtros.limpar } : {})} />
      )}
    </>
  );
}
