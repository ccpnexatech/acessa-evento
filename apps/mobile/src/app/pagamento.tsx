import { useIngressos } from '../features/inscricao/ProvedorIngressos';
import { TelaPagamento } from '../features/perfil/TelaPagamento';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { useVoltar } from '../shared/navegacao/useVoltar';

export default function Pagamento() {
  const recibos = useIngressos().ingressos.map(({ id, emitidoEm, valorCentavos = 0, evento }) => ({ id, em: emitidoEm, valorCentavos, evento: evento.nome, cancelado: evento.situacao === 'cancelado' })).sort((um, outro) => outro.em.localeCompare(um.em));
  return <TelaPagamento recibos={recibos} hoje={hojeEmFortaleza()} onVoltar={useVoltar('/perfil')} />;
}
