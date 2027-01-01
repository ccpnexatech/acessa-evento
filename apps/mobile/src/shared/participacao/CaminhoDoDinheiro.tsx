/** "R$ 25 voltam para você" em três passos: o que já foi feito e o que falta. Cada passo diz em texto se já aconteceu. */
import { View } from 'react-native';
import { Icone, Texto, Titulo, useTema } from '@acessa-evento/ui';
import { reaisCurto } from '../formato';

interface Props {
  readonly valorCentavos: number;
  readonly primeiro: { readonly titulo: string; readonly texto: string };
  /** O título já está na tela. */
  readonly semTitulo?: boolean;
}

export function CaminhoDoDinheiro({ valorCentavos, primeiro, semTitulo = false }: Props) {
  const { cartela } = useTema();
  const passos = [primeiro, { titulo: 'A caminho', texto: 'Pelo mesmo jeito que você pagou' }, { titulo: 'Na sua conta', texto: 'Você recebe um aviso' }];
  return (
    <View className="gap-[18px] rounded-bloco bg-superficie p-[22px]">
      {semTitulo ? null : <Titulo nivel="secao" variante="chamada">{`${reaisCurto(valorCentavos)} voltam para você`}</Titulo>}
      {passos.map(({ titulo, texto }, indice) => (
        <View key={titulo} accessible accessibilityLabel={`${titulo}. ${texto}. ${indice ? 'Falta' : 'Feito'}`} className="flex-row gap-[14px]">
          <View className={`h-[26px] w-[26px] items-center justify-center rounded-pilula ${indice ? 'bg-borda' : 'bg-marca'}`}>{indice ? null : <Icone nome="certo" tamanho={16} cor={cartela.sobreMarca} />}</View>
          <View className="flex-1"><Texto variante="subtitulo">{titulo}</Texto><Texto variante="legenda" tom="suave">{texto}</Texto></View>
        </View>
      ))}
    </View>
  );
}
