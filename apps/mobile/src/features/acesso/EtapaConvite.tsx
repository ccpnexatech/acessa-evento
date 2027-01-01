/** O convite para entrar: um jeito só, sem senha, e a saída para quem só quer olhar (ADR 0058). */
import { Botao, PaginaDeConvite } from '@acessa-evento/ui';

export const EtapaConvite = ({ onEmail, onExplorar }: { readonly onEmail: () => void; readonly onExplorar: () => void }) => (
  <PaginaDeConvite titulo="Entre para guardar seus ingressos">
    <Botao rotulo="Usar meu e-mail" onPress={onEmail} />
    <Botao variante="texto" rotulo="Ver eventos sem entrar" onPress={onExplorar} />
  </PaginaDeConvite>
);
