/** Campos que a organização preenche ao criar a organização e ao criar ou alterar um evento. */
import type { Campos } from '../../cadastros/domain/campos.ts';
import { CAMPOS_DO_DIA } from './campos-do-dia.ts';

/** Mesma lista da migração 0017 e da vitrine (ADR 0042). */
export const TIPOS_DE_EVENTO = ['congresso', 'feira', 'festival', 'show', 'curso', 'esporte', 'cultura', 'encontro'] as const;

/** Artes do ingresso que o app sabe desenhar; mesma lista da migração 0019 (ADR 0056). */
export const ARTES = ['libras', 'cinema', 'feira', 'pixel', 'cordel', 'corrida', 'forro', 'arcos',
  'livros', 'conversa', 'quadros', 'barras', 'bola', 'aneis'] as const;

export const CAMPOS_ORGANIZACAO: Campos = {
  nome: { tipo: 'texto', rotulo: 'Nome da organização', min: 2, max: 120, obrigatorio: true },
  cnpj: { tipo: 'cnpj', rotulo: 'CNPJ' },
};

export const CAMPOS_EVENTO: Campos = {
  ...CAMPOS_DO_DIA,
  nome: { tipo: 'texto', rotulo: 'Nome do evento', min: 3, max: 120, obrigatorio: true },
  slug: { tipo: 'texto', rotulo: 'Endereço do evento', min: 3, max: 60, padrao: /^[a-z0-9]+(-[a-z0-9]+)*$/, obrigatorio: true },
  inicio: { tipo: 'data', rotulo: 'Primeiro dia', obrigatorio: true },
  fim: { tipo: 'data', rotulo: 'Último dia', obrigatorio: true },
  local: { tipo: 'texto', rotulo: 'Cidade ou local', max: 200, obrigatorio: true },
  demonstracao: { tipo: 'booleano', rotulo: 'Evento de demonstração' },
  tipo: { tipo: 'opcao', rotulo: 'Categoria', opcoes: TIPOS_DE_EVENTO },
  capaUrl: { tipo: 'url', rotulo: 'Foto da capa' },
  capaDescricao: { tipo: 'texto', rotulo: 'Descrição da foto da capa', min: 5, max: 200 },
  arte: { tipo: 'opcao', rotulo: 'Arte do ingresso', opcoes: ARTES },
};

export const CAMPOS_ALTERAR_EVENTO: Campos = {
  ...CAMPOS_DO_DIA,
  nome: { tipo: 'texto', rotulo: 'Nome do evento', min: 3, max: 120, obrigatorio: true },
  inicio: { tipo: 'data', rotulo: 'Primeiro dia', obrigatorio: true },
  fim: { tipo: 'data', rotulo: 'Último dia', obrigatorio: true },
  local: { tipo: 'texto', rotulo: 'Cidade ou local', max: 200, obrigatorio: true },
  localId: { tipo: 'uuid', rotulo: 'Local' },
  descricao: { tipo: 'texto', rotulo: 'Descrição', max: 2000 },
  inscricoesAbertas: { tipo: 'booleano', rotulo: 'Inscrições abertas', obrigatorio: true },
  recursosOferecidos: { tipo: 'opcoes', rotulo: 'Recursos de acessibilidade', opcoes: ['libras', 'legenda', 'audiodescricao', 'acesso_sem_degraus', 'banheiro_acessivel', 'lugar_calmo'], obrigatorio: true },
  publicado: { tipo: 'booleano', rotulo: 'Publicado', obrigatorio: true },
  feiraM2PorCredencial: { tipo: 'inteiro', rotulo: 'Metros quadrados por credencial', min: 1, max: 100, obrigatorio: true },
  tipo: { tipo: 'opcao', rotulo: 'Categoria', opcoes: TIPOS_DE_EVENTO, obrigatorio: true },
  capaUrl: { tipo: 'url', rotulo: 'Foto da capa' },
  capaDescricao: { tipo: 'texto', rotulo: 'Descrição da foto da capa', min: 5, max: 200 },
  arte: { tipo: 'opcao', rotulo: 'Arte do ingresso', opcoes: ARTES },
  idadeMinima: { tipo: 'inteiro', rotulo: 'Idade mínima', min: 1, max: 21 },
  menorComResponsavel: { tipo: 'booleano', rotulo: 'Menor entra com responsável', obrigatorio: true },
  horasCertificado: { tipo: 'inteiro', rotulo: 'Horas do certificado', min: 1, max: 999 },
};
