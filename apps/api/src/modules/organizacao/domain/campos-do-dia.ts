/** O dia do evento por dentro: a hora, o endereço, por onde entrar e como é cada recurso. */
import type { Campos } from '../../cadastros/domain/campos.ts';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** As peças que o evento usa; mesma lista da migração 0023 (ADR 0060). */
const PECAS = ['programacao', 'salas', 'percursos', 'palestrantes', 'expositores', 'patrocinadores', 'trabalhos', 'lotes', 'cupom',
  'espera', 'perguntas', 'idade', 'kit', 'equipe', 'certificado', 'opiniao'] as const;

/** Hora, endereço, portão e como é cada recurso (ADR 0058): valem ao criar e ao alterar. */
export const CAMPOS_DO_DIA: Campos = {
  abre: { tipo: 'texto', rotulo: 'Hora de abrir', min: 5, max: 5, padrao: HORA },
  fecha: { tipo: 'texto', rotulo: 'Hora de fechar', min: 5, max: 5, padrao: HORA },
  endereco: { tipo: 'texto', rotulo: 'Endereço', min: 3, max: 160 },
  semDia: { tipo: 'booleano', rotulo: 'Dia a definir' },
  semLugar: { tipo: 'booleano', rotulo: 'Lugar a definir' },
  transmissao: { tipo: 'url', rotulo: 'Endereço da transmissão' },
  pecas: { tipo: 'opcoes', rotulo: 'Peças', opcoes: PECAS },
  ajustes: { tipo: 'textos', rotulo: 'Ajustes', max: 40, maxItens: 80 },
  portao: { tipo: 'texto', rotulo: 'Por onde entrar', min: 2, max: 80 },
  detalheLibras: { tipo: 'texto', rotulo: 'Como é a Libras', min: 2, max: 80 },
  detalheLegenda: { tipo: 'texto', rotulo: 'Como é a legenda', min: 2, max: 80 },
  detalheAudiodescricao: { tipo: 'texto', rotulo: 'Como é a audiodescrição', min: 2, max: 80 },
  detalheDegraus: { tipo: 'texto', rotulo: 'Como entrar sem degraus', min: 2, max: 80 },
};
