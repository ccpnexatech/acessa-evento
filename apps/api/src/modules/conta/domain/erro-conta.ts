/** Erros de regra da conta, com código estável para o adaptador HTTP. */
export type CodigoErroConta =
  | 'email_invalido'
  | 'muitos_pedidos'
  | 'codigo_invalido'
  | 'codigo_vencido'
  | 'codigo_bloqueado'
  | 'sessao_invalida'
  | 'consentimento_obrigatorio'
  | 'termos_desatualizados'
  | 'nome_invalido'
  | 'conta_inexistente';

/** Erro de regra de negócio com código estável; o adaptador HTTP escolhe o status. */
export class ErroConta extends Error {
  readonly codigo: CodigoErroConta;

  constructor(codigo: CodigoErroConta, mensagem: string) {
    super(mensagem);
    this.name = 'ErroConta';
    this.codigo = codigo;
  }
}
