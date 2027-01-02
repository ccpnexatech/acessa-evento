/** Guarda e tira um item de uma peça. Na equipe, guardar é mandar um convite de verdade. */
import { emailValido, papelDa } from './equipe';
import { listaDa, valoresDoItem } from './itens';
import type { ItemDaPeca } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';

export function useGuardarItem(peca: string) {
  const { evento, listas, api, buscarListas } = useMontagem();
  const lista = listaDa(peca);
  const convite = (id: string) => listas.equipe.find((registro) => registro.id === id)?.['convite'] === true;
  const tirar = async (id: string): Promise<void> => {
    await (peca === 'equipe' ? api.tirarDaEquipe(evento.slug, id, convite(id)) : api.tirar(evento.slug, lista, id));
    await buscarListas(lista);
  };
  const guardar = async (item: ItemDaPeca): Promise<void> => {
    const [nome = '', email = ''] = item.textos;
    if (peca === 'equipe') await api.convidar(evento.slug, { nome: nome.trim(), email: email.trim(), papeis: [papelDa(item.escolha)] });
    else if (item.id) await api.mudar(evento.slug, lista, item.id, valoresDoItem(peca, item));
    else await api.criar(evento.slug, lista, valoresDoItem(peca, item));
    await buscarListas(lista);
  };
  /** O que falta escrever, ou nulo quando dá para guardar. */
  const falta = (item: ItemDaPeca): string | null => (peca === 'equipe' && !emailValido(item.textos[1] ?? '') ? 'Escreva o e-mail da pessoa.' : null);
  return { guardar, tirar, falta };
}
