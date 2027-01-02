/** Tabela e ordem de cada cadastro: nomes de SQL só vêm daqui e do catálogo, nunca da requisição. */
import type { NomeCadastro } from '../../domain/catalogo.ts';

export interface Tabela {
  readonly tabela: string;
  readonly ordem: string;
  /** Colunas só de leitura devolvidas junto (nome na API → expressão SQL). */
  readonly extras?: Readonly<Record<string, string>>;
  /** Coluna preenchida com quem está criando. */
  readonly autor?: string;
}

export const TABELAS: Readonly<Record<NomeCadastro, Tabela>> = {
  locais: { tabela: 'local', ordem: 'nome' },
  parceiros: { tabela: 'parceiro', ordem: 'razao_social' },
  'modelos-contrato': { tabela: 'modelo_contrato', ordem: 'nome' },
  zonas: { tabela: 'zona', ordem: 'ordem, nome' },
  salas: { tabela: 'sala', ordem: 'nome' },
  palestrantes: { tabela: 'palestrante', ordem: 'nome' },
  atividades: { tabela: 'atividade', ordem: 'inicio, titulo' },
  'pontos-leitura': { tabela: 'ponto_leitura', ordem: 'nome', extras: { ultimaSincEm: 'ultima_sinc_em' } },
  'tipos-ingresso': { tabela: 'tipo_ingresso', ordem: 'ordem, nome', extras: { ocupadas: 'ocupadas' } },
  avisos: { tabela: 'aviso', ordem: 'publicar_em desc', autor: 'criado_por', extras: { criadoEm: 'criado_em' } },
  segmentos: { tabela: 'segmento', ordem: 'nome' },
  plantas: { tabela: 'planta', ordem: 'nome' },
  'tipos-estande': { tabela: 'tipo_estande', ordem: 'preco_centavos, nome' },
  estandes: {
    tabela: 'estande', ordem: 'codigo',
    extras: { situacao: 'situacao', reservadoAte: 'reservado_ate', parceiroEventoId: 'parceiro_evento_id', valorCentavos: 'valor_centavos' },
  },
  'niveis-expositor': { tabela: 'nivel_expositor', ordem: 'investimento_minimo_centavos' },
  'servicos-feira': { tabela: 'servico_feira', ordem: 'nome' },
  patrocinadores: { tabela: 'patrocinador', ordem: 'nivel desc, nome' },
  'itens-da-peca': { tabela: 'item_da_peca', ordem: 'criado_em' },
  percursos: { tabela: 'percurso', ordem: 'nome' },
  retiradas: { tabela: 'retirada_kit', ordem: 'lugar' },
  'parceiros-evento': { tabela: 'parceiro_evento', ordem: 'criado_em', extras: { situacao: 'situacao' } },
};
