import { useRouter } from 'expo-router';
import { BotaoRedondo } from '@acessa-evento/ui';
import { PainelAgora } from '../../features/agenda/PainelAgora';
import { ingressoDaVez } from '../../features/inscricao/eventoDaVez';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { SemInternet } from '../../features/inscricao/SemInternet';
import { TelaDoDia } from '../../features/inscricao/TelaDoDia';
import { TelaHojeVazia } from '../../features/inscricao/TelaHojeVazia';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';

/** Hoje: o evento da vez em três momentos (ADR 0058). "Agora" vem da agenda; a rota junta as duas features. */
export default function Hoje() {
  const router = useRouter();
  const { ingressos, carregando, offline } = useIngressos();
  const ingresso = ingressoDaVez(ingressos, hojeEmFortaleza());
  const acao = <>{offline ? <SemInternet onPress={() => router.push('/ajuda')} /> : null}<BotaoRedondo icone="ajuda" rotulo="Ajuda" onPress={() => router.push('/ajuda')} /></>;
  if (!ingresso) return <TelaHojeVazia carregando={carregando} acao={acao} onVerEventos={() => router.navigate('/explorar')} />;
  return <TelaDoDia key={ingresso.id} ingresso={ingresso} acao={acao} agora={<PainelAgora onVerMais={() => router.push('/programacao')} />} />;
}
