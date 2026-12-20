/**
 * "Minhas credenciais": QR de cada credencial e avisos do evento. Abre sem
 * internet com a cópia salva no aparelho (relatório F4). No dobrável aberto
 * ou no tablet, as credenciais ficam em duas colunas (ADR 0048).
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useCarga } from '../../shared/hooks/useCarga';
import { DesenhoQr } from '../../shared/qr/DesenhoQr';
import { Aviso, Carregando, MensagemErro, Paragrafo, Secao, Tela, useFaixa } from '@acessa-evento/ui';
import { CartaoDeArea } from './componentes';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiAreas } from './api';
import { periodoCurto } from '../../shared/formato';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import type { AvisoDoEvento } from './modelo';
import { credenciaisComCopia } from './sincronizacao';

/** Credenciais da pessoa, cada uma com o QR que funciona sem internet, e os avisos da organização. */
export function TelaCredenciais({ api, cofre, onVoltar }: { api: ApiAreas; cofre: Cofre; onVoltar: () => void }) {
  const { width } = useWindowDimensions();
  const colunas = useFaixa() === 'compacta' ? 1 : 2;
  const carga = useCarga(async () => {
    const { credenciais, salvas } = await credenciaisComCopia(api, cofre);
    if (salvas) return { credenciais, avisos: [] as AvisoDoEvento[], salvas };
    const eventos = [...new Set(credenciais.filter((c) => !c.revogada).map((c) => c.evento.slug))];
    // Aviso é cortesia: se falhar, o QR aparece do mesmo jeito.
    const avisos = (await Promise.all(eventos.map((slug) => api.avisos(slug).catch((): AvisoDoEvento[] => [])))).flat();
    return { credenciais, avisos, salvas };
  }, [api, cofre]);
  const d = carga.dados;
  // Largura de uma coluna menos a margem do cartão; o QR nunca passa de 300 pt.
  const coluna = (width - espaco['4'] * 2 - espaco['4'] * (colunas - 1)) / colunas;
  const lado = Math.floor(Math.min(coluna - espaco['8'], 300));
  return (
    <Tela titulo="Minhas credenciais" voltar={onVoltar} largura={colunas > 1 ? 'cheia' : 'leitura'}>
      {carga.carregando && !d ? <Carregando rotulo="Carregando suas credenciais" /> : null}
      <MensagemErro texto={carga.erro} />
      {d?.salvas ? <Aviso tom="aviso" titulo="Sem internet">Mostrando as credenciais salvas neste celular. O QR continua valendo.</Aviso> : null}
      {d?.avisos.length ? (
        <Secao titulo="Avisos">
          {d.avisos.map((a) => <CartaoDeArea key={a.id} tom={a.urgente ? 'atencao' : 'neutro'} titulo={a.urgente ? `Urgente: ${a.titulo}` : a.titulo} linhas={[a.corpo]} />)}
        </Secao>
      ) : null}
      {d?.credenciais.length === 0 ? <Paragrafo>Você ainda não tem credencial em nenhum evento.</Paragrafo> : null}
      <View testID="grade-credenciais" style={colunas > 1 ? estilos.grade : estilos.pilha}>
      {d?.credenciais.map((c) => {
        const categoria = NOME_DA_CATEGORIA[c.categoria] ?? c.categoria;
        return (
          <CartaoDeArea key={c.id} titulo={`${categoria}${c.parceiro ? ` · ${c.parceiro}` : ''}`} linhas={[c.evento.nome, `${periodoCurto(c.evento.inicio, c.evento.fim)} · ${c.evento.local}`, c.revogada ? 'Credencial cancelada. Procure a organização.' : 'Mostre este QR na entrada. Funciona sem internet.']}>
            {c.qr ? <View style={estilos.qr}><DesenhoQr valor={c.qr} tamanho={lado} rotulo={`QR da credencial de ${categoria} no ${c.evento.nome}. Mostre na entrada.`} /></View> : null}
          </CartaoDeArea>
        );
      }).map((cartao, i) => (colunas > 1 ? <View key={d.credenciais[i]?.id ?? i} style={estilos.celula}>{cartao}</View> : cartao))}
      </View>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  qr: { alignItems: 'center', paddingVertical: espaco['2'] },
  pilha: { gap: espaco['4'] },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['4'] },
  celula: { flexBasis: '45%', flexGrow: 1 },
});
