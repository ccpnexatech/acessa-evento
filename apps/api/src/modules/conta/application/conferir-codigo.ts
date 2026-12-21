/** Confere o código de acesso: validade, tentativas e o hash em tempo constante. */
import { ErroConta, MAX_TENTATIVAS_CODIGO, iguaisEmTempoConstante } from '../domain/regras.ts';
import { hashDoCodigo } from './contexto.ts';
import type { DependenciasConta } from './portas.ts';

export interface Tentativa {
  readonly email: string;
  readonly emailHash: Uint8Array;
  readonly codigo: string;
  readonly agora: Date;
}

const BLOQUEADO = 'Muitas tentativas. Peça um novo código daqui a 10 minutos.';

/** Marca o código como usado quando confere; senão conta o erro e recusa. */
export async function conferirCodigo(dependencias: DependenciasConta, tentativa: Tentativa): Promise<void> {
  const { email, emailHash, codigo, agora } = tentativa;
  const ativo = await dependencias.codigos.ultimoNaoUsado(emailHash);
  if (!ativo || ativo.expiraEm <= agora) {
    throw new ErroConta('codigo_vencido', 'Este código venceu. Toque em "Enviar outro código".');
  }
  if (ativo.tentativas >= MAX_TENTATIVAS_CODIGO) throw new ErroConta('codigo_bloqueado', BLOQUEADO);
  if (!iguaisEmTempoConstante(ativo.codigoHash, hashDoCodigo(dependencias, email, codigo))) {
    const total = await dependencias.codigos.registrarErro(ativo.id);
    if (total >= MAX_TENTATIVAS_CODIGO) {
      await dependencias.auditoria.registrar({ atorId: null, acao: 'acesso.codigo_bloqueado', dados: { tentativas: total } });
      throw new ErroConta('codigo_bloqueado', BLOQUEADO);
    }
    throw new ErroConta('codigo_invalido', 'Código inválido. Confira os 6 números do e-mail.');
  }
  await dependencias.codigos.marcarUsado(ativo.id);
}
