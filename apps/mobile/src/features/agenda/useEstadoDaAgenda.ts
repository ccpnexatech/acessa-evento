/**
 * Estado da agenda: abre com o que está salvo, sincroniza ao abrir, ao voltar
 * para o app e, sem rede, tenta de novo a cada 30 s.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import { semRede } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useTentarDeNovo } from '../../shared/hooks/useTentarDeNovo';
import type { Agenda, Conexao } from './modelo';
import { AgendaOffline } from './sincronizacao';
import { useFavoritas } from './useFavoritas';
import { useValidade } from './useValidade';

export function useEstadoDaAgenda(slug: string, requisitar: Requisitor, cofre: Cofre) {
  const agendaOffline = useMemo(() => new AgendaOffline(requisitar, cofre), [requisitar, cofre]);
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [conexao, setConexao] = useState<Conexao>('sincronizando');
  const [erro, setErro] = useState<string | null>(null);
  const { favoritas, pendentes, carregar, sincronizar, alternar } = useFavoritas(requisitar, cofre, slug, setConexao);
  const vale = useValidade(slug);

  const atualizar = useCallback(async () => {
    setConexao('sincronizando');
    try {
      const nova = await agendaOffline.sincronizar(slug);
      if (!vale()) return;
      setAgenda(nova.agenda);
      setErro(null);
      setConexao((await sincronizar()) ? 'offline' : 'online');
    } catch (falha) {
      if (!vale()) return;
      setConexao('offline');
      if (!semRede(falha)) setErro(falha instanceof Error ? falha.message : 'Não foi possível atualizar a agenda.');
    } finally {
      if (vale()) setCarregando(false);
    }
  }, [agendaOffline, sincronizar, slug, vale]);

  useEffect(() => {
    setAgenda(null);
    setCarregando(true);
    void (async () => {
      const [salva] = await Promise.all([agendaOffline.salva(slug), carregar()]);
      if (!vale()) return;
      if (salva) {
        setAgenda(salva.agenda);
        setCarregando(false);
      }
      await atualizar();
    })();
  }, [agendaOffline, carregar, slug, atualizar, vale]);

  useTentarDeNovo(atualizar, conexao === 'offline');

  return { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita: alternar, atualizar };
}
