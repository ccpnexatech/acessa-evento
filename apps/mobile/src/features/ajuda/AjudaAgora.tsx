/** O que aparece no alto da Ajuda nos dias do evento: chamar a equipe ou mandar mensagem. */
import { CartaoDeSocorro } from '@acessa-evento/ui';

export const AjudaAgora = ({ onChamar, onEscrever }: { readonly onChamar: () => void; readonly onEscrever: () => void }) => (
  <CartaoDeSocorro titulo="Precisa de ajuda agora?" chamar="Chamar a equipe" aoChamar={onChamar} escrever="Mandar mensagem" aoEscrever={onEscrever} />
);
