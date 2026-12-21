/** Raiz: kit (tema, fontes, vibração), sessão e guardas de rota. Agenda, ingresso e inscrição só para quem entrou. */
import '../../global.css';
import { useMemo } from 'react';
import Constants from 'expo-constants';
import { ProvedorKit } from '@acessa-evento/ui';
import { adaptadoresDoApp } from '../shared/kit/adaptadores';
import { useFontesDoKit } from '../shared/kit/fontes';
import { ProvedorSessao, useSessao } from '../shared/sessao/ProvedorSessao';
import { ProvedorAgenda } from '../features/agenda/ProvedorAgenda';
import { ProvedorIngressos } from '../features/inscricao/ProvedorIngressos';
import { apiInscricao } from '../features/inscricao/api';
import { cofreArquivos } from '../shared/armazenamento/cofre';
import { EVENTO_SLUG, SENTRY_DSN } from '../shared/config';
import { iniciarMonitoramento } from '../shared/erros/monitoramento';
import { PilhaDoApp } from '../shared/navegacao/PilhaDoApp';
import { useVoltarAoDestino } from '../shared/sessao/useVoltarAoDestino';

iniciarMonitoramento(SENTRY_DSN, Constants.expoConfig?.version ?? '0.0.0');

export { LimiteDeErro as ErrorBoundary } from '../shared/erros/LimiteDeErro';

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
      <ProvedorAgenda slug={EVENTO_SLUG} requisitar={requisitar} cofre={cofre}>{pilha}</ProvedorAgenda>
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
