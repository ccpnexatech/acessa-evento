/** De onde vem cada peça: três têm tabela própria na API, a equipe usa convites de verdade, e o resto fica em "itens-da-peca". Regras puras. */
import type { ItemDaPeca, Listas, NomeDaLista, Registro, Valores } from './modelo';
import { itensDaEquipe } from './equipe';
import type { CampoDoItem } from './textos';

interface Origem {
  readonly lista: NomeDaLista;
  /** Os campos da API, na ordem em que a folha pergunta. */
  readonly textos: readonly string[];
  readonly escolha: string;
  /** O que a folha diz e o que a API guarda. */
  readonly valores: readonly (readonly [string, unknown])[];
}

const PROPRIAS: Readonly<Record<string, Origem>> = {
  patrocinadores: { lista: 'patrocinadores', textos: ['nome'], escolha: 'nivel', valores: [['Principal', 'principal'], ['Apoio', 'apoio']] },
  percursos: { lista: 'percursos', textos: ['nome', 'largada', 'chegada'], escolha: 'caminho', valores: [['Plano', 'plano'], ['Com subida', 'com_subidas']] },
  kit: { lista: 'retiradas', textos: ['lugar', 'quando'], escolha: 'semDegraus', valores: [['Sem degraus', true], ['Com degraus', false]] },
};
const COMUM: Origem = { lista: 'itens-da-peca', textos: ['primeiro', 'segundo', 'terceiro'], escolha: 'escolha', valores: [] };

const origemDa = (peca: string): Origem => PROPRIAS[peca] ?? COMUM;
export const listaDa = (peca: string): NomeDaLista => (peca === 'equipe' ? 'equipe' : origemDa(peca).lista);

function ler({ textos, escolha, valores }: Origem, registro: Registro): ItemDaPeca {
  const guardada = registro[escolha];
  return { id: registro.id, textos: textos.map((campo) => String(registro[campo] ?? '')), escolha: valores.find(([, valor]) => valor === guardada)?.[0] ?? String(guardada ?? '') };
}

export function itensDa(peca: string, listas: Listas): readonly ItemDaPeca[] {
  if (peca === 'equipe') return itensDaEquipe(listas.equipe);
  const origem = origemDa(peca);
  return listas[origem.lista].filter((registro) => origem !== COMUM || registro['peca'] === peca).map((registro) => ler(origem, registro));
}

/** O que mandar para a API. Campo vazio vai como nulo ao mudar, e não vai ao criar. */
export function valoresDoItem(peca: string, { id, textos, escolha }: ItemDaPeca): Valores {
  const origem = origemDa(peca);
  const pares = textos.slice(0, origem.textos.length).map((texto, posicao) => [origem.textos[posicao], texto.trim() || null] as const);
  const guardada = origem.valores.find(([nome]) => nome === escolha)?.[1] ?? escolha;
  return Object.fromEntries([...(origem === COMUM && !id ? [['peca', peca] as const] : []), ...pares.filter(([, texto]) => id || texto !== null), [origem.escolha, guardada]]);
}

/** A segunda linha do item, com o que vai em volta de cada valor: "R$ 60, 100 vagas". */
export const detalheDoItem = ({ textos }: ItemDaPeca, campos: readonly CampoDoItem[]): string =>
  textos.slice(1).flatMap((texto, posicao) => (texto ? `${campos[posicao + 1]?.antes ?? ''}${texto}${campos[posicao + 1]?.depois ?? ''}` : [])).join(', ');
