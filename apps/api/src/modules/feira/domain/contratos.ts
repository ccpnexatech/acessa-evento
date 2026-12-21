/** Contratos com parceiros e palestrantes: criar, alterar e registrar a assinatura feita fora do app. */
import { dadosInvalidos } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos, Valores } from '../../cadastros/domain/campos.ts';

const VIAS = ['aceite_no_app', 'provedor', 'govbr_manual'];

const CAMPOS_CONTRATO: Campos = {
  parceiroEventoId: { tipo: 'uuid', rotulo: 'Parceiro' },
  palestranteId: { tipo: 'uuid', rotulo: 'Palestrante' },
  modeloContratoId: { tipo: 'uuid', rotulo: 'Modelo' },
  corpo: { tipo: 'texto', rotulo: 'Texto do contrato', min: 20, max: 50_000 },
  valorCentavos: { tipo: 'inteiro', rotulo: 'Valor', min: 0, max: 2_000_000_000 },
  via: { tipo: 'opcao', rotulo: 'Forma de assinatura', opcoes: VIAS },
};

const CAMPOS_ALTERAR_CONTRATO: Campos = {
  corpo: { tipo: 'texto', rotulo: 'Texto do contrato', min: 20, max: 50_000, obrigatorio: true },
  valorCentavos: { tipo: 'inteiro', rotulo: 'Valor', min: 0, max: 2_000_000_000, obrigatorio: true },
  via: { tipo: 'opcao', rotulo: 'Forma de assinatura', opcoes: VIAS, obrigatorio: true },
};

export interface NovoContrato {
  readonly parceiroEventoId: string | null;
  readonly palestranteId: string | null;
  readonly modeloContratoId: string | null;
  readonly corpo: string | null;
  readonly valorCentavos: number;
  readonly via: string;
}

export function validarNovoContrato(corpo: unknown): NovoContrato {
  const valores = validarCampos(CAMPOS_CONTRATO, corpo, 'criar');
  if (Boolean(valores['parceiroEventoId']) === Boolean(valores['palestranteId'])) throw dadosInvalidos('Contratado: escolha um parceiro ou um palestrante.');
  if (Boolean(valores['modeloContratoId']) === Boolean(valores['corpo'])) throw dadosInvalidos('Texto do contrato: escolha um modelo ou escreva o texto.');
  const texto = (campo: string) => (valores[campo] as string | undefined) ?? null;
  return {
    parceiroEventoId: texto('parceiroEventoId'), palestranteId: texto('palestranteId'), modeloContratoId: texto('modeloContratoId'),
    corpo: texto('corpo'), valorCentavos: (valores['valorCentavos'] as number | undefined) ?? 0, via: texto('via') ?? 'aceite_no_app',
  };
}

export const validarAlteracaoDeContrato = (corpo: unknown): Valores => validarCampos(CAMPOS_ALTERAR_CONTRATO, corpo, 'alterar');

/** Protocolo da assinatura feita fora do app (gov.br ou provedor). */
export function validarReferencia(corpo: unknown): string {
  const referencia = (corpo as { referencia?: unknown } | null)?.referencia;
  const texto = typeof referencia === 'string' ? referencia.trim() : '';
  if (texto.length < 3 || texto.length > 200) throw dadosInvalidos('Protocolo: informe o protocolo ou identificador da assinatura.');
  return texto;
}
