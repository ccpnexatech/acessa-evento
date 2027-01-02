/** Todos os eventos a que a pessoa foi, por ano: o mais novo inteiro, os outros dois a dois. */
import { useWindowDimensions, View } from 'react-native';
import { Anima, Bilhete, CartaoDeMemoria, Secao, Tela, Texto } from '@acessa-evento/ui';
import { mesCurto } from '../../shared/evento/datas';
import type { EventoGuardado } from './JaFoi';

const LARGURA = 169;
/** As margens da tela e o espaço entre os dois. */
const EM_VOLTA = 52;
const ENTRE_UM_E_OUTRO = 55;

const nomeDoMes = ({ nome, inicio }: EventoGuardado): string => `${nome}, ${mesCurto(inicio)} de ${inicio.slice(0, 4)}`;

export function TelaJaFoi({ eventos, onVoltar }: { readonly eventos: readonly EventoGuardado[]; readonly onVoltar: () => void }) {
  const largura = Math.min(LARGURA, Math.floor((useWindowDimensions().width - EM_VOLTA) / 2));
  const anos = [...new Set(eventos.map(({ inicio }) => inicio.slice(0, 4)))].sort().reverse();
  return (
    <Tela titulo={eventos.length === 1 ? 'Já foi a 1 evento' : `Já foi a ${eventos.length} eventos`} voltar={onVoltar}>
      {anos.map((ano) => {
        const doAno = eventos.filter(({ inicio }) => inicio.startsWith(ano));
        const [unico] = doAno;
        return (
          <Secao key={ano} titulo={ano}>
            {doAno.length === 1 && unico ? <Bilhete nome={unico.nome} onde="" arte={unico.arte} tipo={unico.tipo} canhoto={mesCurto(unico.inicio)} detalhe={ano} descricao={nomeDoMes(unico)} recortado /> : (
              <View className="flex-row flex-wrap gap-3">
                {doAno.map((evento, posicao) => (
                  <Anima key={evento.slug} jeito="chega" espera={Math.min(posicao, 8) * ENTRE_UM_E_OUTRO} accessible accessibilityRole="image" accessibilityLabel={nomeDoMes(evento)}>
                    <CartaoDeMemoria nome={evento.nome} arte={evento.arte} tipo={evento.tipo} largura={largura}><View className="h-[51px] items-center justify-center"><Texto variante="legenda" peso="500">{mesCurto(evento.inicio)}</Texto></View></CartaoDeMemoria>
                  </Anima>
                ))}
              </View>
            )}
          </Secao>
        );
      })}
    </Tela>
  );
}
