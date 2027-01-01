/** Os últimos sete dias sobre a cor do evento: tocar mostra a plateia como estava naquele dia. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';
import type { Arte } from '@acessa-evento/ui';
import { diaDaSemana } from './semana';
import type { Semana } from './semana';

interface Props {
  readonly dias: Semana['dias'];
  readonly escolhido: string;
  readonly cores: Pick<Arte, 'fundo' | 'texto'>;
  readonly aoEscolher: (dia: string) => void;
}

export function DiasDaSemana({ dias, escolhido, cores, aoEscolher }: Props) {
  return (
    <View accessibilityLabel="Últimos sete dias" className="h-[88px] flex-row items-center justify-between px-3">
      {dias.map(({ dia, novos }, indice) => {
        const nome = indice === dias.length - 1 ? 'hoje' : diaDaSemana(dia);
        const ativo = dia === escolhido;
        return (
          <Tocavel key={dia} accessibilityRole="button" accessibilityLabel={`${nome}, ${novos === 1 ? '1 pessoa nova' : `${novos} pessoas novas`}`} accessibilityState={{ selected: ativo }} vibracao="selecao" onPress={() => aoEscolher(dia)}>
            <View className="h-12 min-w-12 items-center justify-center rounded-pilula px-2" style={ativo ? { backgroundColor: cores.texto } : null}>
              <Texto variante="legenda" peso="600" style={{ color: ativo ? cores.fundo : cores.texto }}>{nome}</Texto>
            </View>
          </Tocavel>
        );
      })}
    </View>
  );
}
