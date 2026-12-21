/**
 * Baixa o pacote do evento (lista e chaves) e diz como está a conexão do portão.
 * Uma falha temporária deixa o portão offline com a cópia guardada; as outras viram erro.
 */
import { useCallback, useState } from 'react';
import { falhaTemporaria } from '../api/cliente';
import type { ConexaoDoPortao } from './fila';
import { baixarPacote } from './pacote';
import type { OndeEstaOPacote } from './pacote';

export function useBaixaDoPacote<Pacote>(onde: OndeEstaOPacote) {
  const [pacote, setPacote] = useState<Pacote | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [conexao, setConexao] = useState<ConexaoDoPortao>('sincronizando');

  const baixar = useCallback(async () => {
    try {
      setPacote(await baixarPacote<Pacote>(onde));
      setErro(null);
      setConexao('online');
    } catch (falha) {
      if (falhaTemporaria(falha)) setConexao('offline');
      else setErro(falha instanceof Error ? falha.message : 'Não foi possível baixar a lista.');
    } finally {
      setCarregando(false);
    }
  }, [onde]);

  return { pacote, setPacote, carregando, setCarregando, erro, setErro, conexao, setConexao, baixar };
}
