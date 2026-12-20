/**
 * "Chegou o dia": números do evento e a situação de cada ponto de leitura.
 */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { Botao, Carregando, MensagemErro, Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import { CartaoDeArea } from './componentes';
import { Xilo } from '../../shared/xilo/Xilo';
import type { ApiAreas } from './api';
import { horaCurta } from '../../shared/formato';

/** "Chegou o dia": o que pede atenção primeiro, depois as entradas registradas por ponto. Nunca chama o número de lotação. */
export function TelaHoje({ api, slug, onLeitor, onVoltar }: { api: ApiAreas; slug: string; onLeitor?: () => void; onVoltar: () => void }) {
  const carga = useCarga(() => api.hoje(slug), [api, slug]);
  const h = carga.dados;
  const puxar = usePuxar(carga.recarregar, carga.carregando);
  const atencao = h?.pontos.filter((p) => p.atencao) ?? [];
  return (
    <Tela titulo="Chegou o dia" voltar={onVoltar} {...(h ? puxar : {})} rodape={onLeitor ? <Botao icone="leitor" rotulo="Usar este celular como leitor" onPress={onLeitor} /> : undefined}>
      {carga.carregando && !h ? <Carregando rotulo="Carregando as entradas" /> : null}
      <MensagemErro texto={carga.erro} />
      {h ? (
        <>
          <CartaoDeArea
            titulo={h.numeros.entradas === 1 ? '1 entrada registrada' : `${h.numeros.entradas} entradas registradas`}
            linhas={[
              `${h.numeros.credenciais} credenciais válidas, ${h.numeros.inscritos} inscritos.`,
              h.numeros.leiturasNegadas ? `${h.numeros.leiturasNegadas} ${h.numeros.leiturasNegadas === 1 ? 'leitura barrada' : 'leituras barradas'}.` : null,
              'Conta quem passou pela entrada, não quem está no local agora.',
            ]}
          />
          <Secao titulo={atencao.length ? 'Pede atenção' : 'Tudo em ordem'}>
            {atencao.length === 0 ? <View style={estilos.qr}><Xilo nome="tudoPronto" largura={160} decorativa /></View> : null}
            {atencao.length === 0 ? <Paragrafo>Nenhum ponto de leitura precisa de você agora.</Paragrafo> : null}
            {atencao.map((p) => <CartaoDeArea key={p.id} tom="atencao" titulo={p.nome} linhas={[p.atencao]} />)}
          </Secao>
          <Secao titulo="Pontos de leitura">
            {h.pontos.length === 0 ? <Paragrafo>Nenhum ponto criado ainda. Crie em "Pontos de leitura", na área web.</Paragrafo> : null}
            {h.pontos.map((p) => (
              <CartaoDeArea
                key={p.id}
                titulo={p.nome}
                linhas={[
                  p.zona ?? 'Entrada do evento',
                  p.ativo ? `${p.entradas} ${p.entradas === 1 ? 'entrada' : 'entradas'}${p.saidas ? `, ${p.saidas} ${p.saidas === 1 ? 'saída' : 'saídas'}` : ''}${p.negadas ? `, ${p.negadas} ${p.negadas === 1 ? 'barrada' : 'barradas'}` : ''}.` : 'Ponto desligado.',
                  p.ultimaLeituraEm ? `Última leitura às ${horaCurta(p.ultimaLeituraEm)}.` : null,
                ]}
              />
            ))}
          </Secao>
          <Paragrafo secundario>{`Atualizado às ${horaCurta(h.geradoEm)}.`}</Paragrafo>
          <Botao variante="secundario" rotulo="Atualizar" onPress={carga.recarregar} />
        </>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  qr: { alignItems: 'center', paddingVertical: espaco['2'] },
});
