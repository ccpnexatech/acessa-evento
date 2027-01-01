/** O que a lista diz além dos ingressos: sem internet, carregando, erro ou nada neste tema. */
import { Aviso, EstadoTela } from '@acessa-evento/ui';
import { EsqueletoDaLista } from './EsqueletoDaLista';
import { quando } from '../../shared/formato';

interface Props {
  readonly total: number | null;
  readonly salvaEm: string | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly temTema: boolean;
  readonly aoVerTodos: () => void;
  readonly recarregar: () => void;
}

export function EstadoDaVitrine({ total, salvaEm, carregando, erro, temTema, aoVerTodos, recarregar }: Props) {
  if (erro) return <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} />;
  if (total === null) return carregando ? <EsqueletoDaLista /> : null;
  return (
    <>
      {salvaEm ? <Aviso tom="aviso" titulo="Sem internet">{`Mostrando a lista salva ${quando(salvaEm, Date.now())}. Para se inscrever, conecte de novo.`}</Aviso> : null}
      {total === 0 ? (
        <EstadoTela tipo="vazio" titulo={temTema ? 'Nada deste tema por enquanto' : 'Nenhum evento por enquanto'} texto="Volte daqui a pouco: eventos novos aparecem aqui."
          {...(temTema ? { rotuloAcao: 'Ver todos', onAcao: aoVerTodos } : {})} />
      ) : null}
    </>
  );
}
