/** Tudo o que a página conta sobre o evento: quando e onde, o que ajuda a participar, a programação e quem organiza. */
import { Foto, Paragrafo, Secao } from '@acessa-evento/ui';
import { capaDoEvento } from './modelo';
import type { DetalheEvento } from './modelo';
import { PecasDoEvento } from './PecasDoEvento';
import { ProgramacaoDoEvento } from './ProgramacaoDoEvento';
import { QuemOrganiza } from './QuemOrganiza';
import { ResumoDoEvento } from './ResumoDoEvento';
import { SelosRecursos } from './SelosRecursos';
import { TermosDoEvento } from './TermosDoEvento';

export function SobreOEvento({ evento }: { readonly evento: DetalheEvento }) {
  const capa = capaDoEvento(evento);
  return (
    <>
      <ResumoDoEvento evento={evento} />
      {evento.descricao ? <Paragrafo>{evento.descricao}</Paragrafo> : null}
      {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={4 / 3} /> : null}
      <Secao titulo="Para você participar">
        {evento.recursosOferecidos.length ? <SelosRecursos recursos={evento.recursosOferecidos} /> : <Paragrafo secundario>A organização ainda não informou.</Paragrafo>}
      </Secao>
      <ProgramacaoDoEvento destaques={evento.destaques} fuso={evento.fuso} />
      <PecasDoEvento evento={evento} />
      <QuemOrganiza organizacao={evento.organizacao} mesa={evento.mesa} />
      <TermosDoEvento termos={evento.termos ?? []} />
    </>
  );
}
