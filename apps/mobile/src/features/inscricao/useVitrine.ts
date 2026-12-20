/** Busca, filtros e carga da vitrine; com o cofre, abre sem internet com a última cópia (ADR 0048). */
import { useState } from 'react';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useAdiado } from '../../shared/hooks/useAdiado';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import { buscaValida, temFiltro } from './filtrosDaVitrine';
import type { FiltrosEventos } from './filtrosDaVitrine';
import type { RecursoEvento, TipoEvento } from './modelo';
import { eventosComCopia } from './sincronizacao';
import type { Vitrine } from './sincronizacao';

export function useVitrine(api: ApiInscricao, cofre?: Cofre) {
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState<TipoEvento | undefined>();
  const [recurso, setRecurso] = useState<RecursoEvento | undefined>();
  const busca = useAdiado(texto);
  const filtros: FiltrosEventos = { ...(recurso ? { recurso } : {}), ...(tipo ? { tipo } : {}), ...(buscaValida(busca) ? { busca } : {}) };
  const chave = `${recurso ?? ''}|${tipo ?? ''}|${buscaValida(busca) ?? ''}`;
  const carga = useCarga(
    (): Promise<Vitrine> => (cofre ? eventosComCopia(api, cofre, filtros) : api.eventos(filtros).then((eventos) => ({ eventos, salvaEm: null }))),
    [api, cofre, chave],
  );
  const limpar = () => {
    setTexto('');
    setTipo(undefined);
    setRecurso(undefined);
  };
  return {
    texto, setTexto, tipo, setTipo, recurso, setRecurso, limpar,
    filtrando: temFiltro(filtros),
    eventos: carga.dados?.eventos ?? null,
    salvaEm: carga.dados?.salvaEm ?? null,
    carregando: carga.carregando,
    erro: carga.erro,
    recarregar: carga.recarregar,
  };
}
