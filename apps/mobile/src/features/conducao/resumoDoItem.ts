/** Como um item de peça aparece na lista. */
import type { Item } from './api';
import { valorInicial } from './campos';
import type { Campo } from './campos';

/** Linha da lista: o primeiro campo é o nome; o segundo ajuda a reconhecer. */
export function resumoDoItem(campos: readonly Campo[], item: Item): { readonly titulo: string; readonly descricao: string } {
  const texto = (campo: Campo | undefined): string => {
    if (!campo) return '';
    const valor = valorInicial(campo, item);
    return typeof valor !== 'string' ? '' : campo.opcoes?.find((opcao) => opcao.valor === valor)?.rotulo ?? valor;
  };
  const segundo = texto(campos[1]);
  return { titulo: texto(campos[0]), descricao: campos[1]?.tipo === 'numero' && segundo ? `${campos[1].rotulo}: ${segundo}` : segundo };
}
