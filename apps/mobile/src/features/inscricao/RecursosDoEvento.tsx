/** "Para você participar": o que o evento oferece, como é cada recurso e, sem rodeio, o que não tem. */
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import type { DetalheEvento } from './modelo';
import { fraseDoQueFalta, NOME_COMPLETO_DO_RECURSO, RECURSOS_COM_ICONE } from './recursosDoEvento';

export function RecursosDoEvento({ recursosOferecidos, detalhes }: Pick<DetalheEvento, 'recursosOferecidos' | 'detalhes'>) {
  return (
    <Secao titulo="Para você participar">
      {recursosOferecidos.length ? (
        <Bloco>
          {RECURSOS_COM_ICONE.filter(({ valor }) => recursosOferecidos.includes(valor)).map(({ valor, icone }) => (
            <LinhaDeInformacao key={valor} titulo={NOME_COMPLETO_DO_RECURSO[valor]} texto={(detalhes as Readonly<Record<string, string | null>> | undefined)?.[valor]} icone={icone} />
          ))}
        </Bloco>
      ) : null}
      <Texto tom="suave" className="px-1">{fraseDoQueFalta(recursosOferecidos)}</Texto>
    </Secao>
  );
}
