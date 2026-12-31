/** O que só alguns eventos têm: idade, percursos, retirada do kit e quem apoia. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import { Dado } from './Dado';
import type { DetalheEvento } from './modelo';
import { fraseDaIdade, NOME_DO_CAMINHO } from './paginaDoEvento';

const Item = ({ titulo, texto }: { readonly titulo: string; readonly texto: string }) => (
  <View accessible className="gap-0.5 px-2 py-3"><Texto variante="corpoForte">{titulo}</Texto><Texto tom="suave">{texto}</Texto></View>
);

export function PecasDoEvento({ evento }: { readonly evento: DetalheEvento }) {
  const { percursos = [], retiradas = [], patrocinadores = [] } = evento;
  const idade = fraseDaIdade(evento);
  return (
    <>
      {idade ? <Dado icone="pessoa">{idade}</Dado> : null}
      {percursos.length ? (
        <Secao titulo="Percursos">
          <Bloco>{percursos.map((percurso) => <Item key={percurso.nome} titulo={percurso.nome} texto={`Largada: ${percurso.largada}. ${NOME_DO_CAMINHO[percurso.caminho] ?? ''}`.trim()} />)}</Bloco>
        </Secao>
      ) : null}
      {retiradas.length ? (
        <Secao titulo="Retirada do kit">
          <Bloco>{retiradas.map((retirada) => <Item key={retirada.lugar + retirada.quando} titulo={retirada.lugar} texto={`${retirada.quando}${retirada.semDegraus ? '. Sem degraus' : ''}`} />)}</Bloco>
        </Secao>
      ) : null}
      {patrocinadores.length ? <Secao titulo="Quem apoia"><Texto>{patrocinadores.map((apoio) => apoio.nome).join(', ')}</Texto></Secao> : null}
    </>
  );
}
