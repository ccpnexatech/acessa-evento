/**
 * Estado da agenda compartilhado entre a lista e o detalhe.
 * Abre com o que está salvo, sincroniza ao abrir, ao voltar para o app e,
 * sem rede, tenta de novo a cada 30 s.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import { semRede } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useTentarDeNovo } from '../../shared/hooks/useTentarDeNovo';
import type { Agenda, Conexao } from './modelo';
import { AgendaOffline, FavoritosOffline } from './sincronizacao';
import { useFavoritas } from './useFavoritas';

export type { Conexao } from './modelo';

export interface ValorAgenda {
  readonly agenda: Agenda | null;
  readonly carregando: boolean;
  readonly conexao: Conexao;
  readonly erro: string | null;
  readonly favoritas: ReadonlySet<string>;
  readonly pendentes: number;
  readonly alternarFavorita: (atividadeId: string) => Promise<void>;
  readonly atualizar: () => Promise<void>;
}

const Contexto = createContext<ValorAgenda | null>(null);

interface Props {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly children: ReactNode;
}

export function ProvedorAgenda({ slug, requisitar, cofre, children }: Props) {
  const agendaOffline = useMemo(() => new AgendaOffline(requisitar, cofre), [requisitar, cofre]);
  const favoritos = useMemo(() => new FavoritosOffline(requisitar, cofre, slug), [requisitar, cofre, slug]);
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [conexao, setConexao] = useState<Conexao>('sincronizando');
  const [erro, setErro] = useState<string | null>(null);
  const ficarSemRede = useCallback(() => setConexao('offline'), []);
  const { favoritas, pendentes, carregar, sincronizar, alternar } = useFavoritas(favoritos, ficarSemRede);
  const vivo = useRef(true);

  const atualizar = useCallback(async () => {
    setConexao('sincronizando');
    try {
      const nova = await agendaOffline.sincronizar(slug);
      if (!vivo.current) return;
      setAgenda(nova.agenda);
      setErro(null);
      setConexao((await sincronizar()) ? 'offline' : 'online');
    } catch (falha) {
      if (!vivo.current) return;
      setConexao('offline');
      if (!semRede(falha)) setErro(falha instanceof Error ? falha.message : 'Não foi possível atualizar a agenda.');
    } finally {
      if (vivo.current) setCarregando(false);
    }
  }, [agendaOffline, sincronizar, slug]);

  useEffect(() => {
    vivo.current = true;
    void (async () => {
      const [salva] = await Promise.all([agendaOffline.salva(slug), carregar()]);
      if (!vivo.current) return;
      if (salva) {
        setAgenda(salva.agenda);
        setCarregando(false);
      }
      await atualizar();
    })();
    return () => {
      vivo.current = false;
    };
  }, [agendaOffline, carregar, slug, atualizar]);

  useTentarDeNovo(atualizar, conexao === 'offline');

  const valor = useMemo<ValorAgenda>(
    () => ({ agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita: alternar, atualizar }),
    [agenda, carregando, conexao, erro, favoritas, pendentes, alternar, atualizar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAgenda(): ValorAgenda {
  const agenda = useContext(Contexto);
  if (!agenda) throw new Error('useAgenda precisa estar dentro de <ProvedorAgenda>.');
  return agenda;
}
