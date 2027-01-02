/** O que o evento já tem, o que eventos assim costumam ter, a busca por mais e a prévia do público. */
import { Bloco, Icone, Linha, LinhaComSinal, Secao } from '@acessa-evento/ui';
import { useMontagem } from './ProvedorDaMontagem';
import { pecaPorId } from './textos';
import { tipoDoEvento } from './textos/tipos';
import { usePecas } from './usePecas';

export function PecasDoEvento({ onIr }: { readonly onIr: (tela: string) => void }) {
  const { evento } = useMontagem();
  const { situacao, alternar } = usePecas();
  const tipo = tipoDoEvento(evento.tipo);
  const minhas = evento.pecas.flatMap((id) => pecaPorId(id) ?? []);
  const sugeridas = tipo.pecas.filter((id) => !evento.pecas.includes(id)).flatMap((id) => pecaPorId(id) ?? []);
  return (
    <>
      {minhas.length ? (
        <Secao forte titulo="No seu evento">
          <Bloco>{minhas.map(({ id, nome, icone }) => <LinhaComSinal key={id} nome={nome} detalhe={situacao(id)} icone={icone} sinal="seguir" onPress={() => onIr(id)} />)}</Bloco>
        </Secao>
      ) : null}
      <Secao forte titulo={tipo.costumam}>
        <Bloco>
          {sugeridas.map(({ id, nome, texto, icone }) => <LinhaComSinal key={id} nome={nome} detalhe={texto} icone={icone} sinal="mais" rotulo={`Colocar ${nome}`} onPress={() => alternar(id)} />)}
          <Linha titulo="Procurar outra coisa" direita={<Icone nome="buscar" tamanho={22} traco={2} />} onPress={() => onIr('procurar')} />
        </Bloco>
        <Bloco><Linha titulo="Ver como o público vê" direita={<Icone nome="olho" tamanho={23} />} onPress={() => onIr('publico')} /></Bloco>
      </Secao>
    </>
  );
}
