/**
 * "Chegou o dia": o que pede atenção primeiro, depois as entradas registradas
 * por ponto. Nunca chama o número de lotação.
 */
import { Botao, Carregando, MensagemErro, Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import { horaCurta } from '../../shared/formato';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import { linhasDoPonto, linhasDosNumeros, tituloDasEntradas } from './hoje';
import { PontosQuePedemAtencao } from './PontosQuePedemAtencao';

interface PropsHoje {
  readonly api: ApiAreas;
  readonly slug: string;
  readonly onLeitor?: () => void;
  readonly onVoltar: () => void;
}

export function TelaHoje({ api, slug, onLeitor, onVoltar }: PropsHoje) {
  const carga = useCarga(() => api.hoje(slug), [api, slug]);
  const hoje = carga.dados;
  const puxar = usePuxar(carga.recarregar, carga.carregando);
  return (
    <Tela titulo="Chegou o dia" voltar={onVoltar} {...(hoje ? puxar : {})} rodape={onLeitor ? <Botao icone="leitor" rotulo="Usar este celular como leitor" onPress={onLeitor} /> : undefined}>
      {carga.carregando && !hoje ? <Carregando rotulo="Carregando as entradas" /> : null}
      <MensagemErro texto={carga.erro} />
      {hoje ? (
        <>
          <CartaoDeArea titulo={tituloDasEntradas(hoje.numeros)} linhas={linhasDosNumeros(hoje.numeros)} />
          <PontosQuePedemAtencao pontos={hoje.pontos} />
          <Secao titulo="Pontos de leitura">
            {hoje.pontos.length === 0 ? <Paragrafo>Nenhum ponto criado ainda. Crie em "Pontos de leitura", na área web.</Paragrafo> : null}
            {hoje.pontos.map((ponto) => <CartaoDeArea key={ponto.id} titulo={ponto.nome} linhas={linhasDoPonto(ponto)} />)}
          </Secao>
          <Paragrafo secundario>{`Atualizado às ${horaCurta(hoje.geradoEm)}.`}</Paragrafo>
          <Botao variante="secundario" rotulo="Atualizar" onPress={carga.recarregar} />
        </>
      ) : null}
    </Tela>
  );
}
