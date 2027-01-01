/** Tudo o que a página conta sobre o evento: o que ajuda a participar, a programação, as peças que ele tem e quem organiza. */
import { Foto } from '@acessa-evento/ui';
import { capaDoEvento } from './modelo';
import type { DetalheEvento } from './modelo';
import { PecasDoEvento } from './PecasDoEvento';
import { ProgramacaoDoEvento } from './ProgramacaoDoEvento';
import { QuemOrganiza } from './QuemOrganiza';
import { RecursosDoEvento } from './RecursosDoEvento';

export function SobreOEvento({ evento }: { readonly evento: DetalheEvento }) {
  const capa = capaDoEvento(evento);
  return (
    <>
      {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={4 / 3} /> : null}
      <RecursosDoEvento recursosOferecidos={evento.recursosOferecidos} {...(evento.detalhes ? { detalhes: evento.detalhes } : {})} />
      <ProgramacaoDoEvento evento={evento} />
      <PecasDoEvento evento={evento} />
      <QuemOrganiza organizacao={evento.organizacao} mesa={evento.mesa} />
    </>
  );
}
