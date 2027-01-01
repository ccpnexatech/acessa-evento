/** Uma atividade num cartão que rola para o lado: a sala, o que é, quem fala e o botão que põe na agenda da pessoa (ADR 0058). */
import { View } from 'react-native';
import { Icone, SeloColorido, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import type { Atividade } from './modelo';
import { PessoasQueFalam } from './PessoasQueFalam';
import { horaCheia } from './tempo';

interface Props {
  readonly atividade: Atividade;
  readonly fuso: string;
  readonly correndo: boolean;
  readonly favorita: boolean;
  readonly selecionada: boolean;
  readonly aoAbrir: () => void;
  readonly aoFavoritar: () => void;
}

const SOMBRA = { boxShadow: '0 8px 20px rgba(20, 20, 30, 0.06)' } as const;

export function CartaoDaAtividade({ atividade, fuso, correndo, favorita, selecionada, aoAbrir, aoFavoritar }: Props) {
  const { cartela } = useTema();
  const sala = atividade.sala?.nome;
  const rotulo = `${atividade.titulo}. Das ${horaCheia(atividade.inicio, fuso)} às ${horaCheia(atividade.fim, fuso)}${sala ? `, ${sala}` : ''}${correndo ? '. Acontecendo agora' : ''}`;
  return (
    <View className={`w-[262px] rounded-bloco bg-superficie ${selecionada ? 'border-2 border-marca' : ''}`} style={SOMBRA}>
      <Tocavel accessibilityRole="button" accessibilityState={{ selected: selecionada }} accessibilityLabel={rotulo} accessibilityHint="Abre os detalhes" onPress={aoAbrir}>
        <View className="min-h-[212px] justify-between gap-4 p-4">
          <View className="gap-4">
            <View className="min-h-11 flex-row items-center pr-14"><SeloColorido rotulo={sala ?? 'No evento'} /></View>
            <Texto variante="tituloCurto">{atividade.titulo}</Texto>
          </View>
          <PessoasQueFalam atividade={atividade} tamanho={42} />
        </View>
      </Tocavel>
      <View className="absolute right-[14px] top-[14px]">
        <Tocavel accessibilityRole="togglebutton" accessibilityLabel={`Pôr ${atividade.titulo} na minha agenda`} accessibilityState={{ checked: favorita }} hitSlop={4} vibracao="selecao" onPress={aoFavoritar}>
          <View className={`h-11 w-11 items-center justify-center rounded-pilula ${favorita ? 'bg-marca' : 'bg-marca-suave'}`}><Icone nome={favorita ? 'certo' : 'mais'} tamanho={21} cor={favorita ? cartela.sobreMarca : cartela.texto} /></View>
        </Tocavel>
      </View>
    </View>
  );
}
