import { useRouter } from 'expo-router';
import { TelaAjuda } from '../../features/ajuda/TelaAjuda';
import { eventosDaEquipe } from '../../features/credenciamento/equipe';
import { useCarga } from '../../shared/hooks/useCarga';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { pendentesDaEquipe } from '../../shared/sessao/dadosDaEquipe';

export default function Ajuda() {
  const { estado, sair, requisitar, cofre } = useSessao();
  const router = useRouter();
  const equipe = useCarga(() => eventosDaEquipe(requisitar, cofre), [requisitar, cofre]);
  const nome = estado.tipo === 'logado' ? (estado.conta.nomeCracha ?? estado.conta.email) : '';
  return (
    <TelaAjuda
      nome={nome}
      onSair={() => void sair()}
      contarPendentes={() => pendentesDaEquipe(cofre)}
      onVerEventos={() => router.push('/eventos')}
      onAssistente={() => router.push('/assistente')}
      onAreas={() => router.push('/areas')}
      {...(equipe.dados?.length ? { onCredenciamento: () => router.push('/credenciamento') } : {})}
    />
  );
}
