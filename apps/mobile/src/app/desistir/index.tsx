import { useRouter } from 'expo-router';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { TelaDesistirDeQual } from '../../features/participacao/TelaDesistirDeQual';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useVoltar } from '../../shared/navegacao/useVoltar';

export default function DesistirDeQual() {
  const router = useRouter();
  const hoje = hojeEmFortaleza();
  const eventos = useIngressos().ingressos.filter(({ checkin, evento }) => !checkin && evento.fim >= hoje && evento.situacao !== 'cancelado').map(({ evento }) => evento);
  return <TelaDesistirDeQual eventos={eventos} onEscolher={(slug) => router.push({ pathname: '/desistir/[slug]', params: { slug } })} onVoltar={useVoltar('/ajuda')} />;
}
