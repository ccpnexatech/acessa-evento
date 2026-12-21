/** O que dizer quando uma restrição do banco recusa a escrita. */
export const MENSAGENS = {
  zona_evento_id_nome_key: 'Já existe uma zona com esse nome neste evento.',
  sala_evento_id_nome_key: 'Já existe uma sala com esse nome neste evento.',
  ponto_leitura_evento_id_nome_key: 'Já existe um ponto de leitura com esse nome.',
  tipo_ingresso_evento_id_nome_key: 'Já existe um tipo de ingresso com esse nome.',
  estande_planta_id_codigo_key: 'Já existe um estande com esse código nesta planta.',
  estande_planta_id_coluna_linha_key: 'Já existe um estande nessa posição da planta.',
  nivel_expositor_evento_id_investimento_minimo_centavos_key: 'Já existe um nível com esse investimento mínimo.',
  parceiro_organizacao_id_cnpj_key: 'Já existe um parceiro com esse CNPJ.',
  parceiro_evento_parceiro_id_evento_id_categoria_key: 'Este parceiro já está neste evento com essa categoria.',
  atividade_check: 'O fim da atividade precisa ser depois do início.',
  tipo_ingresso_ocupadas_check: 'As vagas não podem ficar abaixo do que já foi vendido.',
} as const;
