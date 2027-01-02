/** Receber o dinheiro: quanto entrou, quem paga a taxa e quanto fica para quem organiza (ADR 0060). */
import { View } from 'react-native';
import { arteDoEvento, ARTES, Bloco, OpcaoRadio, PaginaColorida, Secao, Texto } from '@acessa-evento/ui';
import { escolherResposta, respostaEscolhida } from './ajustes';
import type { TipoDeIngresso } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';
import { contasDoEvento, QUEM_PAGA } from './receber';

const Conta = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible className="min-h-[56px] flex-row items-center justify-between px-5"><Texto variante="corpoGrande">{nome}</Texto><Texto variante="titulo">{valor}</Texto></View>
);

export function TelaReceber({ onVoltar }: { readonly onVoltar: () => void }) {
  const { evento, listas, ajustar } = useMontagem();
  const escolhida = respostaEscolhida(evento.ajustes, 'receber');
  const { cobra, preco, total, paga, recebe } = contasDoEvento(listas['tipos-ingresso'] as unknown as readonly TipoDeIngresso[], escolhida === 1);
  const cores = ARTES[arteDoEvento(evento.arte, evento.tipo)];
  const topo = (
    <View accessible accessibilityRole="header" className="gap-3 px-6 pb-9">
      <Texto variante="cartaz" style={{ color: cores.texto }}>{cobra ? total : 'De graça'}</Texto>
      <Texto variante="chamada" style={{ color: cores.texto }}>{cobra ? 'em ingressos até agora' : 'Este evento não cobra entrada, e não paga taxa'}</Texto>
    </View>
  );
  return (
    <PaginaColorida cor={cores.fundo} voltar={onVoltar} topo={topo}>
      {cobra ? (
        <Secao titulo="Quem paga a taxa de 10%?">
          <View accessibilityRole="radiogroup" accessibilityLabel="Quem paga a taxa"><Bloco>{QUEM_PAGA.map(({ nome, dica }, posicao) => <OpcaoRadio key={nome} rotulo={nome} dica={dica} marcado={escolhida === posicao} onPress={() => ajustar({ ajustes: escolherResposta(evento.ajustes, 'receber', posicao) })} />)}</Bloco></View>
          <Bloco><Conta nome="A pessoa paga" valor={paga} /><Conta nome="Você recebe" valor={recebe} /></Bloco>
          <View className="px-1.5"><Texto variante="legenda" tom="suave">{`Em um ingresso de ${preco}.`}</Texto></View>
        </Secao>
      ) : null}
      <View className="px-1.5"><Texto variante="legenda" tom="suave">Nesta versão o pagamento ainda é um teste: ninguém é cobrado, e nenhum dinheiro é depositado.</Texto></View>
    </PaginaColorida>
  );
}
