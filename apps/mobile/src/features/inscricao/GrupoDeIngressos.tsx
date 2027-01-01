/** "Hoje", "Depois" e "Já foi": os bilhetes da pessoa, cada um um botão que abre o código. */
import { View } from 'react-native';
import { Bilhete, EntradaNaLista, Texto, Titulo, Tocavel } from '@acessa-evento/ui';
import { avisoDaSituacao, bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { Ingresso } from './modelo';

interface Props {
  readonly titulo: string;
  readonly ingressos: readonly Ingresso[];
  readonly hoje: string;
  readonly onAbrir: (ingressoId: string) => void;
}

export function GrupoDeIngressos({ titulo, ingressos, hoje, onAbrir }: Props) {
  return (
    <View className="gap-[14px] pt-1">
      <Titulo nivel="cartao">{titulo}</Titulo>
      {ingressos.map((ingresso, indice) => {
        const mudanca = avisoDaSituacao(ingresso.evento.situacao);
        return (
          <EntradaNaLista key={ingresso.id} indice={indice}>
            <Tocavel accessibilityRole="button" accessibilityLabel={['Usar ingresso', fraseDoEvento(ingresso.evento), mudanca].filter(Boolean).join(': ')} onPress={() => onAbrir(ingresso.id)}>
              <Bilhete {...bilheteDoEvento(ingresso.evento, hoje)} recortado />
              {mudanca ? <Texto variante="legenda" tom="suave" className="px-1.5 pt-2">{mudanca}</Texto> : null}
            </Tocavel>
          </EntradaNaLista>
        );
      })}
    </View>
  );
}
