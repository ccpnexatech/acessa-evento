/** Uma pessoa esperando a equipe: quem é, onde está ou o que perguntou, o que a ajuda e o botão de atender. */
import { View } from 'react-native';
import { Anima, Avatar, Botao, Icone, Texto, useTema } from '@acessa-evento/ui';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { haQuantoTempo } from '../../shared/evento/haQuantoTempo';
import { oQueUsa } from './falaDoChamado';

interface Props { readonly chamado: ChamadoDaEquipe; readonly agora: number; readonly ocupado: boolean; readonly onIr: () => void; readonly onResponder: () => void }

export function CartaoDoChamado({ chamado, agora, ocupado, onIr, onResponder }: Props) {
  const { cartela } = useTema();
  const { nome, lugar, ajudas, quemVai, mensagem, desde } = chamado;
  const tempo = haQuantoTempo(desde, agora);
  const quando = tempo === 'agora' ? tempo : `há ${tempo}`;
  const usa = oQueUsa(ajudas);
  return (
    <Anima jeito="nova" className="gap-[14px] rounded-bloco bg-superficie p-[18px]">
      <View className="flex-row items-center gap-[14px]">
        <Avatar nome={nome} tamanho={58} />
        <View className="flex-1"><Texto accessibilityRole="header" variante="titulo">{nome}</Texto><Texto variante="legenda" tom="suave">{lugar ? `${lugar}, chamou ${quando}` : `Mensagem, ${quando}`}</Texto></View>
      </View>
      {usa ? <View className="flex-row items-center gap-2"><Icone nome="ajudaVoce" tamanho={20} cor={cartela.texto} /><View className="flex-1"><Texto>{usa}</Texto></View></View> : null}
      {mensagem ? <Texto variante="corpoGrande">{`“${mensagem}”`}</Texto> : null}
      {quemVai ? <Texto variante="corpoForte">{`${quemVai} está indo`}</Texto> : null}
      {lugar && !quemVai ? <Botao rotulo="Eu vou" desabilitado={ocupado} onPress={onIr} /> : null}
      {mensagem ? <Botao variante={lugar && !quemVai ? 'texto' : 'primario'} rotulo="Responder" onPress={onResponder} /> : null}
    </Anima>
  );
}
