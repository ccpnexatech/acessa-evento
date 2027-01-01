/** "Para você participar": o que o evento oferece, como é cada recurso e, sem rodeio, o que não tem. */
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import { FILTROS_RECURSO } from './modelo';
import type { DetalheEvento } from './modelo';
import { fraseDoQueFalta, NOME_COMPLETO_DO_RECURSO } from './recursosDoEvento';

export function RecursosDoEvento({ recursosOferecidos, detalhes }: Pick<DetalheEvento, 'recursosOferecidos' | 'detalhes'>) {
  return (
    <Secao titulo="Para você participar">
      {recursosOferecidos.length ? (
        <Bloco>
          {FILTROS_RECURSO.filter(({ valor }) => recursosOferecidos.includes(valor)).map(({ valor, icone }) => (
            <LinhaDeInformacao key={valor} titulo={NOME_COMPLETO_DO_RECURSO[valor]} texto={detalhes?.[valor]} icone={icone} />
          ))}
        </Bloco>
      ) : null}
      <Texto tom="suave" className="px-1">{fraseDoQueFalta(recursosOferecidos)}</Texto>
    </Secao>
  );
}
