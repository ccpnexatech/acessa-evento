/** "Agora", dentro do cartão do dia: a atividade que a pessoa escolheu (ou a primeira em andamento) e o caminho para a programação. */
import { View } from 'react-native';
import { Botao, SeloColorido, Texto } from '@acessa-evento/ui';
import { atividadeDaVez } from './daVez';
import { PessoasQueFalam } from './PessoasQueFalam';
import { useAgenda } from './ProvedorAgenda';
import { horaCheia } from './tempo';

export function PainelAgora({ onVerMais, agora = () => new Date() }: { readonly onVerMais: () => void; readonly agora?: () => Date }) {
  const { agenda, favoritas } = useAgenda();
  const vez = atividadeDaVez(agenda?.atividades ?? [], favoritas, agora());
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  return (
    <View className="flex-1 justify-between gap-4">
      {vez ? (
        <View className="gap-[14px]">
          <View className="flex-row items-center justify-between">
            <SeloColorido rotulo={vez.atividade.sala?.nome ?? 'No evento'} />
            <Texto variante="legenda" tom="suave">{vez.emAndamento ? `até ${horaCheia(vez.atividade.fim, fuso)}` : `às ${horaCheia(vez.atividade.inicio, fuso)}`}</Texto>
          </View>
          <Texto variante="destaque" accessibilityRole="header">{vez.atividade.titulo}</Texto>
          <PessoasQueFalam atividade={vez.atividade} tamanho={42} />
        </View>
      ) : (
        <View className="gap-2">
          <Texto variante="destaque" accessibilityRole="header">Nada acontecendo agora</Texto>
          <Texto tom="suave">{agenda?.atividades.length ? 'Veja o que já passou e o que ainda vem.' : 'Assim que a organização publicar a programação, ela aparece aqui.'}</Texto>
        </View>
      )}
      <Botao rotulo="Ver o que mais tem" onPress={onVerMais} />
    </View>
  );
}
