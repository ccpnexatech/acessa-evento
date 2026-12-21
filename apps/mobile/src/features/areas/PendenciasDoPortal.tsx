/** O que falta o expositor fazer, numerado, ou que está tudo pronto. */
import { Paragrafo, Secao, Texto } from '@acessa-evento/ui';

export function PendenciasDoPortal({ pendencias }: { readonly pendencias: readonly string[] }) {
  return (
    <Secao titulo={pendencias.length ? 'O que fazer agora' : 'Tudo pronto'}>
      {pendencias.length === 0 ? <Paragrafo>Estande, marca, montagem e contrato estão em ordem.</Paragrafo> : null}
      {pendencias.map((pendencia, indice) => <Texto variante="corpoGrande" key={pendencia}>{`${indice + 1}. ${pendencia}`}</Texto>)}
    </Secao>
  );
}
