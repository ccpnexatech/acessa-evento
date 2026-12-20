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
import { CartaoDeArea } from './CartaoDeArea';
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
    const eventos = [...new Set(credenciais.filter((credencial) => !credencial.revogada).map((credencial) => credencial.evento.slug))];
    // Aviso é cortesia: se falhar, o QR aparece do mesmo jeito.
    const avisos = (await Promise.all(eventos.map((slug) => api.avisos(slug).catch((): AvisoDoEvento[] => [])))).flat();
    return { credenciais, avisos, salvas };
  }, [api, cofre]);
  const dados = carga.dados;
  // Largura de uma coluna menos a margem do cartão; o QR nunca passa de 300 pt.
  const coluna = (width - espaco['4'] * 2 - espaco['4'] * (colunas - 1)) / colunas;
  const lado = Math.floor(Math.min(coluna - espaco['8'], 300));
  return (
    <Tela titulo="Minhas credenciais" voltar={onVoltar} largura={colunas > 1 ? 'cheia' : 'leitura'}>
      {carga.carregando && !dados ? <Carregando rotulo="Carregando suas credenciais" /> : null}
      <MensagemErro texto={carga.erro} />
      {dados?.salvas ? <Aviso tom="aviso" titulo="Sem internet">Mostrando as credenciais salvas neste celular. O QR continua valendo.</Aviso> : null}
      {dados?.avisos.length ? (
        <Secao titulo="Avisos">
          {dados.avisos.map((aviso) => <CartaoDeArea key={aviso.id} tom={aviso.urgente ? 'atencao' : 'neutro'} titulo={aviso.urgente ? `Urgente: ${aviso.titulo}` : aviso.titulo} linhas={[aviso.corpo]} />)}
        </Secao>
      ) : null}
      {dados?.credenciais.length === 0 ? <Paragrafo>Você ainda não tem credencial em nenhum evento.</Paragrafo> : null}
      <View testID="grade-credenciais" style={colunas > 1 ? estilos.grade : estilos.pilha}>
      {dados?.credenciais.map((credencial) => {
        const categoria = NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria;
        return (
          <CartaoDeArea key={credencial.id} titulo={`${categoria}${credencial.parceiro ? ` · ${credencial.parceiro}` : ''}`} linhas={[credencial.evento.nome, `${periodoCurto(credencial.evento.inicio, credencial.evento.fim)} · ${credencial.evento.local}`, credencial.revogada ? 'Credencial cancelada. Procure a organização.' : 'Mostre este QR na entrada. Funciona sem internet.']}>
            {credencial.qr ? <View style={estilos.qr}><DesenhoQr valor={credencial.qr} tamanho={lado} rotulo={`QR da credencial de ${categoria} no ${credencial.evento.nome}. Mostre na entrada.`} /></View> : null}
          </CartaoDeArea>
        );
      }).map((cartao, indice) => (colunas > 1 ? <View key={dados.credenciais[indice]?.id ?? indice} style={estilos.celula}>{cartao}</View> : cartao))}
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
