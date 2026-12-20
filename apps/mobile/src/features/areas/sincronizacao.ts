/** Cópia das credenciais no aparelho, para o QR abrir sem internet. */
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiAreas } from './api';
import type { MinhaCredencial } from './modelo';

export const CHAVE_CREDENCIAIS = 'credenciais';

/**
 * Credenciais com cópia no aparelho (relatório F4): o QR vale sem internet,
 * então a lista também precisa abrir sem internet. Com rede, atualiza a cópia;
 * sem rede, mostra a última cópia e avisa.
 */
export async function credenciaisComCopia(api: Pick<ApiAreas, 'credenciais'>, cofre: Cofre): Promise<{ credenciais: MinhaCredencial[]; salvas: boolean }> {
  try {
    const credenciais = await api.credenciais();
    await cofre.gravar(CHAVE_CREDENCIAIS, JSON.stringify(credenciais)).catch(() => undefined);
    return { credenciais, salvas: false };
  } catch (erro) {
    const copia = await lerJson<MinhaCredencial[]>(cofre, CHAVE_CREDENCIAIS);
    if (Array.isArray(copia)) return { credenciais: copia, salvas: true };
    throw erro;
  }
}
