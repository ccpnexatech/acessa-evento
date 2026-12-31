/** A aba Ingressos de quem ainda não tem nenhum. */
import { Botao, EstadoTela, MensagemErro, Tela } from '@acessa-evento/ui';

export function SemIngressos({ offline, onVerEventos }: { readonly offline: boolean; readonly onVerEventos: () => void }) {
  return (
    <Tela titulo="Ingressos">
      {offline ? <MensagemErro tom="info" texto="Sem internet. Não conseguimos conferir seus ingressos agora." /> : null}
      <EstadoTela tipo="vazio" titulo="Você ainda não tem ingresso." texto="Escolha um evento. O ingresso aparece aqui e funciona sem internet." />
      <Botao rotulo="Ver eventos" onPress={onVerEventos} />
    </Tela>
  );
}
