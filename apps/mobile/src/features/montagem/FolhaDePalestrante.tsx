/** Os jeitos de colocar quem fala: mandar um convite, colar uma lista ou escrever. Tocar em alguém abre a mesma folha, para mudar. */
import { FolhaDaPessoa } from './FolhaDaPessoa';
import { FolhaDaLista } from './FolhaDaLista';
import { FolhaDoConvite } from './FolhaDoConvite';
import type { Palestrante } from './modelo';

export type JeitoDeColocar = 'convite' | 'lista' | 'escrever' | Palestrante;

export function FolhaDePalestrante({ jeito, aoFechar }: { readonly jeito: JeitoDeColocar; readonly aoFechar: () => void }) {
  if (jeito === 'convite') return <FolhaDoConvite aoFechar={aoFechar} />;
  if (jeito === 'lista') return <FolhaDaLista aoFechar={aoFechar} />;
  return <FolhaDaPessoa pessoa={jeito === 'escrever' ? null : jeito} aoFechar={aoFechar} />;
}
