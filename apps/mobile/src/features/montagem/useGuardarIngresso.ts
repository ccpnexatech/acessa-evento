/** Troca o preço e as vagas: aproveita os tipos de ingresso que já existem, cria o que falta e tira o que sobra. */
import { tiposPara } from './ingresso';
import type { PrecoDaEntrada } from './ingresso';
import type { TipoDeIngresso } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';

const LISTA = 'tipos-ingresso';

export function useGuardarIngresso() {
  const { evento, listas, api, buscarListas } = useMontagem();
  const atuais = listas[LISTA] as unknown as readonly TipoDeIngresso[];
  const guardar = async (preco: PrecoDaEntrada): Promise<void> => {
    const pedidos = tiposPara(preco);
    for (const pedido of pedidos) {
      const igual = atuais.find(({ modalidade }) => modalidade === pedido['modalidade']);
      if (igual) await api.mudar(evento.slug, LISTA, igual.id, pedido);
      else await api.criar(evento.slug, LISTA, pedido);
    }
    const sobram = atuais.filter((tipo) => atuais.find(({ modalidade }) => modalidade === tipo.modalidade) !== tipo || !pedidos.some((pedido) => pedido['modalidade'] === tipo.modalidade));
    for (const { id } of sobram) await api.tirar(evento.slug, LISTA, id);
    await buscarListas(LISTA);
  };
  return { atuais, guardar };
}
