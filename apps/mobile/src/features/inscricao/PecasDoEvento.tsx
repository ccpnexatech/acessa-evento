/** O que só alguns eventos têm: idade, percursos, retirada do kit e quem apoia. */
import { Bloco, Secao } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import type { DetalheEvento } from './modelo';
import { fraseDaIdade, NOME_DO_CAMINHO } from './paginaDoEvento';

export function PecasDoEvento({ evento }: { readonly evento: DetalheEvento }) {
  const { percursos = [], retiradas = [], patrocinadores = [] } = evento;
  const idade = fraseDaIdade(evento);
  return (
    <>
      {idade ? <Bloco><LinhaDeInformacao titulo="Idade" texto={idade} icone="pessoa" /></Bloco> : null}
      {percursos.length ? (
        <Secao titulo="Percursos">
          <Bloco>{percursos.map((percurso) => <LinhaDeInformacao key={percurso.nome} titulo={percurso.nome} texto={`Largada: ${percurso.largada}. ${NOME_DO_CAMINHO[percurso.caminho] ?? ''}`.trim()} />)}</Bloco>
        </Secao>
      ) : null}
      {retiradas.length ? (
        <Secao titulo="Retirada do kit">
          <Bloco>{retiradas.map((retirada) => <LinhaDeInformacao key={retirada.lugar + retirada.quando} titulo={retirada.lugar} texto={`${retirada.quando}${retirada.semDegraus ? '. Sem degraus' : ''}`} />)}</Bloco>
        </Secao>
      ) : null}
      {patrocinadores.length ? <Secao titulo="Quem apoia"><Bloco>{patrocinadores.map((apoio) => <LinhaDeInformacao key={apoio.nome} titulo={apoio.nome} />)}</Bloco></Secao> : null}
    </>
  );
}
