/** O campo e os nomes achados, para quem chega sem o código no celular. */
import { Bloco, CampoTexto, Linha, Texto } from '@acessa-evento/ui';
import { contagemDaBusca } from './busca';

export interface PessoaDaBusca {
  readonly id: string;
  readonly nome: string;
  readonly detalhe: string;
}

interface Props {
  readonly termo: string;
  readonly aoDigitar: (termo: string) => void;
  readonly achados: readonly PessoaDaBusca[];
  readonly aoEscolher: (id: string) => void;
}

export function BuscaPeloNome({ termo, aoDigitar, achados, aoEscolher }: Props) {
  const contagem = contagemDaBusca(termo, achados.length);
  return (
    <>
      <CampoTexto cinza rotulo="Nome da pessoa" rotuloNoTitulo placeholder="Nome de quem está na sua frente" value={termo} onChangeText={aoDigitar} autoCorrect={false} autoFocus />
      {contagem ? <Texto variante="legenda" tom="suave" className="px-1.5" accessibilityLiveRegion="polite">{contagem}</Texto> : null}
      {achados.length ? <Bloco>{achados.map(({ id, nome, detalhe }) => <Linha key={id} titulo={nome} rotulo={`${nome}, ${detalhe}`} descricao={detalhe} onPress={() => aoEscolher(id)} />)}</Bloco> : null}
    </>
  );
}
