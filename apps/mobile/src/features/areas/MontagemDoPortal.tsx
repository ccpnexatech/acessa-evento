/** Marca, serviços e montagem: só para conferência, a edição fica na área web. */
import { Paragrafo, Secao } from '@acessa-evento/ui';
import { reais } from '../../shared/formato';
import { CartaoDeArea } from './CartaoDeArea';
import type { Portal } from './modelo';
import { linhaDaMarca, linhasDaMontagem } from './portal';

export function MontagemDoPortal({ portal }: { readonly portal: Portal }) {
  return (
    <Secao titulo="Marca, serviços e montagem">
      <CartaoDeArea titulo="Marca no app" linhas={[linhaDaMarca(portal.perfil)]} />
      <CartaoDeArea titulo="Montagem" linhas={linhasDaMontagem(portal.montagem)} />
      {portal.pedidos.map((pedido) => <CartaoDeArea key={pedido.id} titulo={pedido.servico} linhas={[`${pedido.quantidade} ${pedido.unidade} · ${reais(pedido.valorCentavos)} · ${pedido.situacao}`]} />)}
      <Paragrafo secundario>Para editar a marca, pedir serviços e enviar o projeto de montagem, use a área web.</Paragrafo>
    </Secao>
  );
}
