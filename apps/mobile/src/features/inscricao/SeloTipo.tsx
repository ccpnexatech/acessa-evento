/** A categoria do evento num selo com nome, ícone e a tinta da categoria. */
import { Selo } from '@acessa-evento/ui';
import { tintaDoTipo } from './cartaoDoEvento';
import { NOME_TIPO_EVENTO, iconeDoTipo } from './modelo';
import type { TipoEvento } from './modelo';

export function SeloTipo({ tipo }: { readonly tipo: TipoEvento }) {
  return <Selo rotulo={NOME_TIPO_EVENTO[tipo]} icone={iconeDoTipo(tipo)} tom={tintaDoTipo(tipo)} />;
}
