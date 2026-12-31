/** Raiz: kit (tema, fontes, vibração), sessão e guardas de rota. Agenda, ingresso e inscrição só para quem entrou. */
import '../../global.css';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import Constants from 'expo-constants';
import { ProvedorKit } from '@acessa-evento/ui';
import { adaptadoresDoApp } from '../shared/kit/adaptadores';
import { useFontesDoKit } from '../shared/kit/fontes';
import { ProvedorSessao, useSessao } from '../shared/sessao/ProvedorSessao';
import { ProvedorAgenda } from '../features/agenda/ProvedorAgenda';
import { ingressoDaVez } from '../features/inscricao/eventoDaVez';
import { ProvedorIngressos, useIngressos } from '../features/inscricao/ProvedorIngressos';
import { apiInscricao } from '../features/inscricao/api';
import { cofreArquivos } from '../shared/armazenamento/cofre';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { EVENTO_SLUG, SENTRY_DSN } from '../shared/config';
import { iniciarMonitoramento } from '../shared/erros/monitoramento';
import { PilhaDoApp } from '../shared/navegacao/PilhaDoApp';
import { useVoltarAoDestino } from '../shared/sessao/useVoltarAoDestino';

iniciarMonitoramento(SENTRY_DSN, Constants.expoConfig?.version ?? '0.0.0');

export { LimiteDeErro as ErrorBoundary } from '../shared/erros/LimiteDeErro';

/** A agenda acompanha o evento do próximo ingresso; sem nenhum, o evento do build (marcas de um evento só). */
function AgendaDaVez({ children }: { readonly children: ReactNode }) {
  const { requisitar, cofre } = useSessao();
  const { ingressos } = useIngressos();
  const slug = ingressoDaVez(ingressos, hojeEmFortaleza())?.evento.slug ?? EVENTO_SLUG;
  return <ProvedorAgenda key={slug} slug={slug} requisitar={requisitar} cofre={cofre}>{children}</ProvedorAgenda>;
}

function Rotas() {
  const { estado, requisitar, cofre, consumirDestino } = useSessao();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const logado = estado.tipo === 'logado';

  useVoltarAoDestino(logado, consumirDestino);

  if (estado.tipo === 'carregando') return null;
  const pilha = <PilhaDoApp logado={logado} />;
  if (!logado) return pilha;
  return (
    <ProvedorIngressos api={api} cofre={cofre}>
      <AgendaDaVez>{pilha}</AgendaDaVez>
    </ProvedorIngressos>
  );
}

export default function Layout() {
  const fontes = useFontesDoKit();
  return (
    <ProvedorKit cofre={cofreArquivos} adaptadores={adaptadoresDoApp} fontes={fontes}>
      <ProvedorSessao>
        <Rotas />
      </ProvedorSessao>
    </ProvedorKit>
  );
}
