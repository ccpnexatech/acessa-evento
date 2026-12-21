/** O grafo do assistente (ADR 0008 e 0023): perguntas, respostas revisadas, canais de atendimento e a versão publicada. */
export interface Opcao {
  readonly rotulo: string;
  readonly destino: string;
}

export interface Pergunta {
  readonly tipo: 'pergunta';
  readonly texto: string;
  readonly opcoes: readonly Opcao[];
}

export interface Resposta {
  readonly tipo: 'resposta';
  readonly titulo: string;
  readonly texto: string;
  /** Data da última revisão (AAAA-MM-DD), mostrada junto da resposta. */
  readonly revisadaEm: string;
}

export interface Grafo {
  readonly inicio: string;
  readonly nos: Readonly<Record<string, Pergunta | Resposta>>;
}

export interface Canal {
  readonly tipo: 'telefone' | 'whatsapp' | 'email' | 'balcao';
  readonly rotulo: string;
  readonly valor: string;
}

export interface Assistente {
  readonly versao: number;
  readonly grafo: Grafo;
  readonly canais: readonly Canal[];
  readonly publicadoEm: string;
}

export class ErroGrafo extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroGrafo';
  }
}
