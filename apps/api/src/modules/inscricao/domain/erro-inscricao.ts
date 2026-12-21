/** Erros de regra da inscrição, com código estável e o campo que falhou. */
export type CodigoErroInscricao =
  | 'evento_inexistente' | 'tipo_inexistente' | 'inscricoes_fechadas' | 'esgotado'
  | 'ja_inscrito' | 'dados_invalidos' | 'chave_invalida' | 'pagamento_recusado';

export class ErroInscricao extends Error {
  readonly codigo: CodigoErroInscricao;
  readonly campo: string | undefined;

  constructor(codigo: CodigoErroInscricao, mensagem: string, campo?: string) {
    super(mensagem);
    this.name = 'ErroInscricao';
    this.codigo = codigo;
    this.campo = campo;
  }
}
