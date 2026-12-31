/** Casos de uso de quem participa: salvos, espera, desistência, denúncia, opinião, avisos e certificado (feature 12). */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { ErroDominio, exigirUuid, UUID } from '../../../shared/dominio/erro.ts';
import { validarLidos } from '../domain/participacao.ts';
import { avisarChamados } from './espera.ts';
import { denunciar, entrarNaEspera, esquecer, opinar, relacao, sairDaEspera, salvar, salvos } from './eventos.ts';
import type { AvisoMeu, Certificado, DependenciasParticipacao } from './portas.ts';

export type * from './portas.ts';

async function desistir(dependencias: DependenciasParticipacao, pessoaId: string, id: string): Promise<{ devolvidoCentavos: number }> {
  const devolvidoCentavos = await dependencias.repositorio.desistir(pessoaId, exigirUuid(id, 'Ingresso'));
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'ingresso.desistir', dados: { ingressoId: id, devolvidoCentavos } });
  await avisarChamados(dependencias);
  return { devolvidoCentavos };
}

const avisos = async ({ repositorio }: DependenciasParticipacao, pessoaId: string): Promise<{ avisos: AvisoMeu[] }> =>
  ({ avisos: await repositorio.avisos(pessoaId) });

const marcarLidos = async ({ repositorio }: DependenciasParticipacao, pessoaId: string, corpo: unknown): Promise<void> =>
  repositorio.marcarLidos(pessoaId, validarLidos(corpo));

async function certificado({ repositorio }: DependenciasParticipacao, id: string): Promise<Certificado> {
  const achado = UUID.test(id) ? await repositorio.certificado(id) : null;
  if (!achado) throw new ErroDominio('nao_encontrado', 'Certificado não encontrado.');
  return achado;
}

const CASOS = {
  salvos, salvar, esquecer, relacao, entrarNaEspera, sairDaEspera, denunciar, opinar, desistir, avisos, marcarLidos, certificado,
  avisarChamados,
};

export class ParticipacaoServico extends classeDeFachada<DependenciasParticipacao, typeof CASOS>(CASOS) {}
