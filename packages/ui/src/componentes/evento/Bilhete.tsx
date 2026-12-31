/**
 * O ingresso do evento (ADR 0056): a arte com o nome na letra dela e o canhoto
 * com a hora ou o dia. Para o leitor de tela é uma imagem só, com a descrição
 * de quem usa. O ingresso cresce junto com a letra do sistema, sem cortar
 * nada, até 130%; acima disso, a tela repete o conteúdo em texto.
 */
import { View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { ArteDeFundo } from './ArteDeFundo.tsx';
import { Canhoto } from './Canhoto.tsx';
import { NomeNaArte } from './NomeNaArte.tsx';

export interface PropsBilhete {
  readonly nome: string;
  readonly onde: string;
  readonly arte?: string | null | undefined;
  /** Tipo do evento: decide a arte de quem não escolheu uma. */
  readonly tipo?: string | null | undefined;
  /** O que o canhoto mostra grande ("19h", "24") e embaixo ("até sexta", "de jan"). */
  readonly canhoto: string;
  readonly detalhe: string;
  /** Frase inteira para o leitor de tela. Sem ela, o desenho é enfeite. */
  readonly descricao?: string;
  /** Meia-lua nas duas pontas do picote: o ingresso já é da pessoa. */
  readonly recortado?: boolean;
}

export function Bilhete({ nome, onde, arte, tipo, canhoto, detalhe, descricao, recortado = false }: PropsBilhete) {
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  const acesso = descricao
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: descricao }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  return (
    <View {...acesso} testID="bilhete" className="rounded-bloco shadow-cartao w-full" style={{ minHeight: 164 }}>
      <View className="rounded-bloco flex-1 flex-row overflow-hidden" style={{ backgroundColor: desenho.fundo }}>
        <ArteDeFundo imagem={desenho.imagem} />
        <NomeNaArte arte={desenho} nome={nome} onde={onde} />
        <Canhoto arte={desenho} grande={canhoto} pequeno={detalhe} recortado={recortado} />
      </View>
    </View>
  );
}
