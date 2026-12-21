/** Tipo, datas, local e o menor preço à venda, num cartão logo abaixo da capa. */
import { Cartao } from '@acessa-evento/ui';
import { periodo, reais } from '../../shared/formato';
import { Dado } from './Dado';
import type { DetalheEvento } from './modelo';
import { SeloTipo } from './SeloTipo';

export function ResumoDoEvento({ evento, aPartirDe }: { readonly evento: DetalheEvento; readonly aPartirDe: number | null }) {
  return (
    <Cartao>
      {evento.tipo ? <SeloTipo tipo={evento.tipo} /> : null}
      <Dado icone="agenda">{periodo(evento.inicio, evento.fim)}</Dado>
      <Dado icone="local">{evento.local}</Dado>
      {aPartirDe !== null ? <Dado icone="ingresso">{`Ingressos a partir de ${reais(aPartirDe)}`}</Dado> : null}
    </Cartao>
  );
}
