/**
 * Estado do aparelho da equipe: pacote do evento (lista + chaves públicas),
 * portão, fila de check-ins e sincronização. Tudo funciona sem internet
 * depois que o pacote foi baixado uma vez.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import type { Requisitor } from '../../shared/api/cliente';
import { ErroApi, falhaTemporaria } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { FilaCheckins } from './fila';
import { avaliarIngresso, avaliarLeitura, primeiroCheckin } from './modelo';
import type { Pacote, Resultado } from './modelo';
import { verificadorNoble } from '../../shared/portao/verificador';
import type { ConexaoDoPortao } from '../../shared/portao/fila';

export interface ValorCredenciamento {
  readonly pacote: Pacote | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly conexao: ConexaoDoPortao;
  readonly naFila: number;
  /** Primeira entrada conhecida, do servidor ou deste aparelho (relatório F7). */
  readonly primeiraEntrada: (ingressoId: string) => { readonly em: string; readonly portao: string } | null;
  readonly portao: string;
  readonly definirPortao: (texto: string) => void;
  readonly baixarPacote: () => Promise<void>;
  readonly sincronizar: () => Promise<void>;
  /** Lê um QR: decide offline e, se válido, põe o check-in na fila. */
  readonly ler: (texto: string) => Promise<Resultado>;
  /** Check-in manual depois de conferir documento com foto. */
  readonly checkinManual: (ingressoId: string) => Promise<Resultado>;
}

const Contexto = createContext<ValorCredenciamento | null>(null);
const CHAVE_PORTAO = 'credenciamento-portao';
const NOVA_TENTATIVA_MS = 30_000;

interface Props {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly gerarId: () => string;
  readonly agora?: () => number;
  readonly children: ReactNode;
}

export function ProvedorCredenciamento({ slug, requisitar, cofre, gerarId, agora = Date.now, children }: Props) {
  const chavePacote = `credenciamento-${slug}-pacote`;
  const fila = useMemo(() => new FilaCheckins(cofre, slug), [cofre, slug]);
  const [pacote, setPacote] = useState<Pacote | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [conexao, setConexao] = useState<ConexaoDoPortao>('sincronizando');
  const [naFila, setNaFila] = useState(0);
  const [portao, setPortao] = useState('Portão 1');
  const sincronizando = useRef(false);
  const verificador = useMemo(() => verificadorNoble(pacote?.chaves ?? []), [pacote]);

  const sincronizar = useCallback(async () => {
    if (sincronizando.current) return;
    sincronizando.current = true;
    if (fila.pendentes.length) setConexao('sincronizando');
    try {
      await fila.sincronizar(requisitar, slug);
      setConexao('online');
      setErro(null);
    } catch (falha) {
      setConexao('offline');
      if (!falhaTemporaria(falha)) setErro(falha instanceof ErroApi ? falha.message : 'Não foi possível enviar os check-ins.');
    } finally {
      setNaFila(fila.pendentes.length);
      sincronizando.current = false;
    }
  }, [fila, requisitar, slug]);

  const baixarPacote = useCallback(async () => {
    try {
      const respostaHttp = await requisitar<Pacote>('GET', `/credenciamento/${encodeURIComponent(slug)}/pacote`);
      if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
      setPacote(respostaHttp.dados);
      setErro(null);
      setConexao('online');
      await cofre.gravar(chavePacote, JSON.stringify(respostaHttp.dados));
    } catch (falha) {
      if (falhaTemporaria(falha)) setConexao('offline');
      else setErro(falha instanceof Error ? falha.message : 'Não foi possível baixar a lista.');
    } finally {
      setCarregando(false);
    }
  }, [requisitar, slug, cofre, chavePacote]);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const [salvo, portaoSalvo] = await Promise.all([lerJson<Pacote>(cofre, chavePacote), cofre.ler(CHAVE_PORTAO), fila.carregar()]);
      if (!vivo) return;
      if (salvo) {
        setPacote(salvo);
        setCarregando(false);
      }
      if (portaoSalvo) setPortao(portaoSalvo);
      setNaFila(fila.pendentes.length);
      // Envia o que ficou na fila antes de baixar a lista nova, para ela já vir com esses check-ins.
      await sincronizar();
      await baixarPacote();
    })();
    const app = AppState.addEventListener('change', (estadoDoApp) => {
      if (estadoDoApp === 'active') void sincronizar();
    });
    return () => {
      vivo = false;
      app.remove();
    };
  }, [cofre, chavePacote, fila, sincronizar, baixarPacote]);

  useEffect(() => {
    if (!naFila || conexao !== 'offline') return undefined;
    const intervalo = setInterval(() => void sincronizar(), NOVA_TENTATIVA_MS);
    return () => clearInterval(intervalo);
  }, [naFila, conexao, sincronizar]);

  const definirPortao = useCallback((texto: string) => {
    setPortao(texto);
    void cofre.gravar(CHAVE_PORTAO, texto).catch(() => undefined);
  }, [cofre]);

  const registrar = useCallback(async (ingressoId: string, metodo: 'qr' | 'manual') => {
    await fila.adicionar({
      id: gerarId(),
      ingressoId,
      portao: portao.trim() || 'Portão 1',
      metodo,
      feitoEm: new Date(agora()).toISOString(),
      ...(metodo === 'manual' ? { documentoConferido: true as const } : {}),
    });
    setNaFila(fila.pendentes.length);
    void sincronizar();
  }, [fila, gerarId, portao, agora, sincronizar]);

  const ler = useCallback(async (texto: string): Promise<Resultado> => {
    if (!pacote) return { tipo: 'invalido', motivo: 'formato' };
    const resultado = avaliarLeitura(texto, pacote, verificador, fila.feitos, agora());
    if (resultado.tipo === 'valido') await registrar(resultado.ingressoId, 'qr');
    return resultado;
  }, [pacote, verificador, fila, agora, registrar]);

  const checkinManual = useCallback(async (ingressoId: string): Promise<Resultado> => {
    if (!pacote) return { tipo: 'invalido', motivo: 'formato' };
    const resultado = avaliarIngresso(ingressoId, pacote, fila.feitos);
    if (resultado.tipo === 'valido') await registrar(ingressoId, 'manual');
    return resultado;
  }, [pacote, fila, registrar]);

  // naFila entra nas dependências: muda a cada check-in, e com ele o histórico local.
  const primeiraEntrada = useCallback((id: string) => (pacote ? primeiroCheckin(id, pacote, fila.feitos) : null), [pacote, fila, naFila]);
  const valor = useMemo<ValorCredenciamento>(
    () => ({ pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual }),
    [pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCredenciamento(): ValorCredenciamento {
  const credenciamento = useContext(Contexto);
  if (!credenciamento) throw new Error('useCredenciamento precisa estar dentro de <ProvedorCredenciamento>.');
  return credenciamento;
}
