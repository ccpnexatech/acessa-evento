import { useCallback, useMemo } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { apiAreas } from '../../features/areas/api';
import { portariaDireta, semAreas } from '../../features/areas/modelo';
import { useAreas } from '../../features/areas/useAreas';
import { eventosDaEquipe } from '../../features/credenciamento/equipe';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { TelaPerfil } from '../../features/perfil/TelaPerfil';
import type { DestinoDoPerfil } from '../../features/perfil/TelaPerfil';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { useParticipacao } from '../../shared/participacao/useParticipacao';
import { pendentesDaEquipe } from '../../shared/sessao/dadosDaEquipe';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { nomesDasAjudas } from '../../shared/vitrine/interesses';
import { useInteresses } from '../../shared/vitrine/useInteresses';

const ROTAS: Readonly<Record<DestinoDoPerfil, Href>> = {
  eventos: '/explorar', ingressos: '/ja-foi', ajudas: '/o-que-ajuda', avisos: '/avisos', dados: '/seus-dados', pagamento: '/pagamento', organizar: '/meus-eventos', letra: '/letra-e-contraste', ajuda: '/ajuda', termos: '/termos',
};

export default function Perfil() {
  const { estado, sair, requisitar, cofre } = useSessao();
  const router = useRouter();
  const participacao = useParticipacao();
  const { ingressos } = useIngressos();
  const { interesses, reler } = useInteresses(cofre);
  const equipe = useCarga(() => eventosDaEquipe(requisitar, cofre), [requisitar, cofre]);
  const avisos = useCarga(() => participacao.avisos(), [participacao]);
  const api = useMemo(() => apiAreas(requisitar), [requisitar]);
  const areas = useAreas(api).carga.dados;
  // Ao voltar de outra tela, a linha mostra o que acabou de mudar.
  useFocusEffect(useCallback(() => { reler(); avisos.recarregar(); }, [reler, avisos.recarregar]));
  const jaFoi = ingressos.filter((ingresso) => ingresso.checkin && ingresso.evento.fim < hojeEmFortaleza()).map((ingresso) => ingresso.evento).reverse();
  // Equipe, expositor, credencial ou convite: tudo mora em Minhas áreas.
  const trabalho = equipe.dados?.[0]?.nome ?? (areas && !semAreas(areas) ? 'Abra para ver as suas áreas' : null);
  const direta = areas ? portariaDireta(areas) : null;
  return (
    <TelaPerfil
      nome={estado.tipo === 'logado' ? (estado.conta.nomeCracha ?? estado.conta.email) : ''}
      jaFoi={jaFoi} ajudas={nomesDasAjudas(interesses)} organiza={areas?.inicio.eventos.some((evento) => evento.papeis.includes('admin')) ?? false}
      avisosNovos={avisos.dados?.filter((aviso) => !aviso.lido).length ?? 0}
      equipe={trabalho ? { texto: trabalho, onAbrir: () => router.push(direta ? `/leitor/${direta}` : '/areas') } : null}
      ir={(destino) => router.push(ROTAS[destino])} onSair={() => void sair()} contarPendentes={() => pendentesDaEquipe(cofre)}
    />
  );
}
