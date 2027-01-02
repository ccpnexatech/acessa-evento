/** "O público vê assim": a página do evento como vai ficar, mesmo antes de abrir (ADR 0060). */
import { View } from 'react-native';
import { Bloco, PaginaComArte, PilulaDoTopo, Secao, Texto } from '@acessa-evento/ui';
import type { TipoDeIngresso } from './modelo';
import { BotaoDeMentira } from './BotaoDeMentira';
import { botaoDaPrevia, partesDaPrevia, resumoDaPrevia } from './previa';
import { useMontagem } from './ProvedorDaMontagem';
import { usePrograma } from './usePrograma';

export function TelaPublico({ onVoltar }: { readonly onVoltar: () => void }) {
  const { evento, listas, hoje } = useMontagem();
  const { atividades } = usePrograma();
  const { dia, hora, lugar, rua } = resumoDaPrevia(evento, hoje);
  return (
    <PaginaComArte nome={evento.nome} arte={evento.arte} tipo={evento.tipo} voltar={onVoltar} acao={<PilulaDoTopo texto="O público vê assim" />} rodape={<BotaoDeMentira texto={botaoDaPrevia(listas['tipos-ingresso'] as unknown as readonly TipoDeIngresso[])} />}>
      <View className="gap-1.5 px-1"><Texto variante="chamada">{dia}</Texto><Texto tom="suave">{hora}</Texto></View>
      <Bloco><View accessible className="px-5 py-4"><Texto variante="rotulo">{lugar}</Texto>{rua ? <Texto variante="legenda" tom="suave">{rua}</Texto> : null}</View></Bloco>
      {partesDaPrevia(evento, listas, atividades).map(({ titulo, linhas }) => (
        <Secao key={titulo} titulo={titulo}>
          <Bloco>{linhas.map(({ hora: comeca, nome, detalhe }, posicao) => (
            <View key={`${posicao} ${nome}`} accessible className="flex-row gap-[14px] px-5 py-[15px]">
              {comeca ? <View className="w-[54px]"><Texto variante="rotulo" peso="600">{comeca}</Texto></View> : null}
              <View className="flex-1"><Texto variante="rotulo">{nome}</Texto>{detalhe ? <Texto variante="legenda" tom="suave">{detalhe}</Texto> : null}</View>
            </View>
          ))}</Bloco>
        </Secao>
      ))}
    </PaginaComArte>
  );
}
