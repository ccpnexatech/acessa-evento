/** O que uma peça pergunta: os campos de cada item, a escolha e os ajustes que já vêm prontos. */
export interface CampoDoItem {
  readonly rotulo: string;
  readonly exemplo: string;
  /** Só número, e sem ele o item não entra. */
  readonly numero?: boolean;
  /** O que vai em volta do valor na lista: "R$ 60", "100 vagas". */
  readonly antes?: string;
  readonly depois?: string;
}
export interface AjusteDaPeca { readonly texto: string; readonly ligado: boolean }

export interface ConfiguracaoDaPeca {
  readonly titulo: string;
  readonly texto?: string;
  /** O nome do botão que põe um item. Sem ele, a peça só tem ajustes. */
  readonly novo?: string;
  readonly vazio?: string;
  readonly campos?: readonly CampoDoItem[];
  readonly rotuloDaEscolha?: string;
  readonly escolhas?: readonly string[];
  /** Uma pergunta só, com respostas em pílulas: a idade, quem recebe o certificado. */
  readonly pergunta?: string;
  readonly respostas?: readonly string[];
  readonly tituloDosAjustes?: string;
  readonly nota?: string;
  readonly ajustes: readonly AjusteDaPeca[];
}
