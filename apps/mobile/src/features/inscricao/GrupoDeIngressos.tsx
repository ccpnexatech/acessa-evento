/** "Hoje", "Depois" e "Já foi": os bilhetes da pessoa, cada um um botão que abre o código. */
import { View } from 'react-native';
import { Bilhete, Texto, Titulo, Tocavel } from '@acessa-evento/ui';
import { NomePorExtenso } from '../../shared/evento/NomePorExtenso';
import { avisoDaSituacao, bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import { comAltura } from './comAltura';
import type { Ingresso } from './modelo';

interface Props {
  readonly titulo: string;
  readonly ingressos: readonly Ingresso[];
  readonly hoje: string;
  /** `deOnde`: a altura do bilhete na tela, para ele abrir saindo do lugar. */
  readonly onAbrir: (ingressoId: string, deOnde?: number) => void;
}

export function GrupoDeIngressos({ titulo, ingressos, hoje, onAbrir }: Props) {
  return (
    <View className="gap-[14px] pt-1">
      <Titulo nivel="cartao">{titulo}</Titulo>
      {ingressos.map((ingresso) => {
        const mudanca = avisoDaSituacao(ingresso.evento.situacao);
        return (
          <Tocavel key={ingresso.id} accessibilityRole="button" accessibilityLabel={['Usar ingresso', fraseDoEvento(ingresso.evento), mudanca].filter(Boolean).join(': ')} onPress={(toque) => comAltura(toque, (deOnde) => onAbrir(ingresso.id, deOnde))}>
            <Bilhete {...bilheteDoEvento(ingresso.evento, hoje)} recortado />
            <NomePorExtenso nome={ingresso.evento.nome} local={ingresso.evento.local} />
            {mudanca ? <Texto variante="legenda" tom="suave" className="px-1.5 pt-2">{mudanca}</Texto> : null}
          </Tocavel>
        );
      })}
    </View>
  );
}
