import { TelaJaFoi } from '../features/perfil/TelaJaFoi';
import { useIngressos } from '../features/inscricao/ProvedorIngressos';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { useVoltar } from '../shared/navegacao/useVoltar';

export default function JaFoi() {
  const hoje = hojeEmFortaleza();
  const eventos = useIngressos().ingressos.filter(({ checkin, evento }) => checkin && evento.fim < hoje).map(({ evento }) => evento).sort((um, outro) => outro.inicio.localeCompare(um.inicio));
  return <TelaJaFoi eventos={eventos} onVoltar={useVoltar('/perfil')} />;
}
