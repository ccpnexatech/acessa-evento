/**
 * "Chegou o dia": números do evento e a situação de cada ponto de leitura.
 */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { Botao, Carregando, MensagemErro, Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import { CartaoDeArea } from './CartaoDeArea';
import { Xilo } from '../../shared/xilo/Xilo';
import type { ApiAreas } from './api';
import { horaCurta } from '../../shared/formato';

/** "Chegou o dia": o que pede atenção primeiro, depois as entradas registradas por ponto. Nunca chama o número de lotação. */
export function TelaHoje({ api, slug, onLeitor, onVoltar }: { api: ApiAreas; slug: string; onLeitor?: () => void; onVoltar: () => void }) {
  const carga = useCarga(() => api.hoje(slug), [api, slug]);
  const hoje = carga.dados;
  const puxar = usePuxar(carga.recarregar, carga.carregando);
  const atencao = hoje?.pontos.filter((ponto) => ponto.atencao) ?? [];
  return (
    <Tela titulo="Chegou o dia" voltar={onVoltar} {...(hoje ? puxar : {})} rodape={onLeitor ? <Botao icone="leitor" rotulo="Usar este celular como leitor" onPress={onLeitor} /> : undefined}>
      {carga.carregando && !hoje ? <Carregando rotulo="Carregando as entradas" /> : null}
      <MensagemErro texto={carga.erro} />
      {hoje ? (
        <>
          <CartaoDeArea
            titulo={hoje.numeros.entradas === 1 ? '1 entrada registrada' : `${hoje.numeros.entradas} entradas registradas`}
            linhas={[
              `${hoje.numeros.credenciais} credenciais válidas, ${hoje.numeros.inscritos} inscritos.`,
              hoje.numeros.leiturasNegadas ? `${hoje.numeros.leiturasNegadas} ${hoje.numeros.leiturasNegadas === 1 ? 'leitura barrada' : 'leituras barradas'}.` : null,
              'Conta quem passou pela entrada, não quem está no local agora.',
            ]}
          />
          <Secao titulo={atencao.length ? 'Pede atenção' : 'Tudo em ordem'}>
            {atencao.length === 0 ? <View style={estilos.qr}><Xilo nome="tudoPronto" largura={160} decorativa /></View> : null}
            {atencao.length === 0 ? <Paragrafo>Nenhum ponto de leitura precisa de você agora.</Paragrafo> : null}
            {atencao.map((ponto) => <CartaoDeArea key={ponto.id} tom="atencao" titulo={ponto.nome} linhas={[ponto.atencao]} />)}
          </Secao>
          <Secao titulo="Pontos de leitura">
            {hoje.pontos.length === 0 ? <Paragrafo>Nenhum ponto criado ainda. Crie em "Pontos de leitura", na área web.</Paragrafo> : null}
            {hoje.pontos.map((ponto) => (
              <CartaoDeArea
                key={ponto.id}
                titulo={ponto.nome}
                linhas={[
                  ponto.zona ?? 'Entrada do evento',
                  ponto.ativo ? `${ponto.entradas} ${ponto.entradas === 1 ? 'entrada' : 'entradas'}${ponto.saidas ? `, ${ponto.saidas} ${ponto.saidas === 1 ? 'saída' : 'saídas'}` : ''}${ponto.negadas ? `, ${ponto.negadas} ${ponto.negadas === 1 ? 'barrada' : 'barradas'}` : ''}.` : 'Ponto desligado.',
                  ponto.ultimaLeituraEm ? `Última leitura às ${horaCurta(ponto.ultimaLeituraEm)}.` : null,
                ]}
              />
            ))}
          </Secao>
          <Paragrafo secundario>{`Atualizado às ${horaCurta(hoje.geradoEm)}.`}</Paragrafo>
          <Botao variante="secundario" rotulo="Atualizar" onPress={carga.recarregar} />
        </>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  qr: { alignItems: 'center', paddingVertical: espaco['2'] },
});
