/** O primeiro evento de cada pessoa passa por uma conferência: a página inteira diz isso, na cor do evento (ADR 0058). */
import { PaginaDeEspera } from '@acessa-evento/ui';
import { useMontagem } from './ProvedorDaMontagem';

export function TelaConferencia({ onContinuar, onVoltar }: { readonly onContinuar: () => void; readonly onVoltar: () => void }) {
  const { evento } = useMontagem();
  return (
    <PaginaDeEspera arte={evento.arte} tipo={evento.tipo} titulo={`${evento.nome} está quase abrindo`} texto="A gente confere só o primeiro evento de cada pessoa. Os próximos abrem na hora."
      passos={[{ feito: true, titulo: 'Pedido recebido', texto: 'Você não precisa fazer mais nada' }, { feito: false, titulo: 'O evento existe', texto: 'Estamos olhando o dia e o lugar' }]}
      botao="Continuar montando" aoSeguir={onContinuar} voltar={onVoltar} />
  );
}
