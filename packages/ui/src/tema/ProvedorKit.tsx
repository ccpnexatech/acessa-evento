/**
 * Provedor do kit: resolve o modo (claro, escuro ou alto contraste), gera a
 * cartela pela chave do evento e entrega tipo, cor e adaptadores às peças.
 *
 * O modo segue o claro/escuro do sistema. O alto contraste vem da escolha da
 * pessoa ou, se ela deixar "Como o sistema", do ajuste de contraste do
 * aparelho; quando ligado, vence a marca do evento (ADR 0011 e 0039).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, useColorScheme } from 'react-native';
import { vars } from 'nativewind';
import type { Tema } from '@acessa-evento/tokens';
import { gerarCartela, nomeValido } from '../cor/gerar.ts';
import type { Cartela, Modo, NomeChave } from '../cor/gerar.ts';
import { coresLegadas, modoDoTema } from '../cor/legado.ts';
import type { CoresLegadas } from '../cor/legado.ts';
import type { Adaptadores, Guarda, Vibracao } from '../adaptadores.ts';
import { variaveisDaCartela } from './variaveis.ts';

export type PreferenciaContraste = 'sistema' | 'ligado' | 'desligado';
const PREFERENCIAS: readonly PreferenciaContraste[] = ['sistema', 'ligado', 'desligado'];
const CHAVE_PREFERENCIA = 'preferencia-contraste';
const CHAVE_VIBRACAO = 'preferencia-vibracao';

export interface ValorTema {
  readonly tema: Tema;
  readonly modo: Modo;
  readonly chave: NomeChave;
  /** Cores pelos papéis do kit (marca, texto, superficie...). */
  readonly cartela: Cartela;
  /**
   * Mesmas cores com os nomes antigos dos tokens (primary600...).
   * @deprecated O app não lê mais estes nomes (o lint recusa). Use `cartela`.
   * Fica só para quem consumir o kit fora do app até a próxima versão maior.
   */
  readonly cores: CoresLegadas;
  readonly contraste: PreferenciaContraste;
  readonly definirContraste: (preferencia: PreferenciaContraste) => void;
  /** A fonte do kit já carregou; antes disso o texto usa a do sistema. */
  readonly fontes: boolean;
  /** A pessoa pediu menos movimento no aparelho. */
  readonly reduzirMovimento: boolean;
  readonly vibrar: (tipo: Vibracao) => void;
  /** A pessoa pode desligar a vibração do app (boas-vindas e Perfil). Ligada por padrão. */
  readonly vibracaoLigada: boolean;
  readonly definirVibracao: (ligada: boolean) => void;
}

const ContextoTema = createContext<ValorTema | null>(null);

export function resolverTema(esquema: 'light' | 'dark' | 'unspecified' | null | undefined, altoContraste: boolean): Tema {
  if (altoContraste) return 'alto-contraste';
  return esquema === 'dark' ? 'dark' : 'light';
}

export function contrasteAtivo(preferencia: PreferenciaContraste, sistema: boolean): boolean {
  return preferencia === 'sistema' ? sistema : preferencia === 'ligado';
}

/** Ajuste de contraste do aparelho: "Aumentar contraste" no iOS, "Texto em alto contraste" no Android. */
function useContrasteDoSistema(): boolean {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    let vivo = true;
    const ler = ios ? AccessibilityInfo.isDarkerSystemColorsEnabled : AccessibilityInfo.isHighTextContrastEnabled;
    void ler?.call(AccessibilityInfo).then((ativo) => vivo && setLigado(Boolean(ativo))).catch(() => undefined);
    const assinatura = AccessibilityInfo.addEventListener(ios ? 'darkerSystemColorsChanged' : 'highTextContrastChanged', (ativo: boolean) => setLigado(ativo));
    return () => {
      vivo = false;
      assinatura?.remove();
    };
  }, []);
  return ligado;
}

function useMenosMovimento(): boolean {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    let vivo = true;
    void AccessibilityInfo.isReduceMotionEnabled?.().then((ativo) => vivo && setLigado(Boolean(ativo))).catch(() => undefined);
    const assinatura = AccessibilityInfo.addEventListener('reduceMotionChanged', (ativo: boolean) => setLigado(ativo));
    return () => {
      vivo = false;
      assinatura?.remove();
    };
  }, []);
  return ligado;
}

interface Props {
  /** Nome da chave do evento, da paleta fechada. Desconhecido cai no padrão. */
  readonly chave?: unknown;
  /** Força o alto contraste (testes e telas de demonstração). */
  readonly altoContraste?: boolean;
  /** Força um tema inteiro (auditoria de acessibilidade nos 3 temas). */
  readonly temaForcado?: Tema;
  /** Onde guardar a escolha de contraste; sem ela, vale até fechar o app. */
  readonly cofre?: Guarda;
  readonly adaptadores?: Adaptadores;
  readonly fontes?: boolean;
  readonly children: ReactNode;
}

export function ProvedorKit({ chave, altoContraste, temaForcado, cofre, adaptadores, fontes = false, children }: Props) {
  const esquema = useColorScheme();
  const sistema = useContrasteDoSistema();
  const reduzirMovimento = useMenosMovimento();
  const [contraste, setContraste] = useState<PreferenciaContraste>('sistema');
  const [vibracaoLigada, setVibracaoLigada] = useState(true);

  useEffect(() => {
    if (!cofre) return;
    let vivo = true;
    void cofre.ler(CHAVE_PREFERENCIA).then((texto) => {
      if (vivo && texto && (PREFERENCIAS as readonly string[]).includes(texto)) setContraste(texto as PreferenciaContraste);
    }).catch(() => undefined);
    void cofre.ler(CHAVE_VIBRACAO).then((texto) => {
      if (vivo && texto === 'desligada') setVibracaoLigada(false);
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [cofre]);

  const definirContraste = useCallback((preferencia: PreferenciaContraste) => {
    setContraste(preferencia);
    void cofre?.gravar(CHAVE_PREFERENCIA, preferencia).catch(() => undefined);
  }, [cofre]);

  const definirVibracao = useCallback((ligada: boolean) => {
    setVibracaoLigada(ligada);
    void cofre?.gravar(CHAVE_VIBRACAO, ligada ? 'ligada' : 'desligada').catch(() => undefined);
  }, [cofre]);

  const vibrarAdaptador = adaptadores?.vibrar;
  const vibrar = useCallback((tipo: Vibracao) => {
    if (!vibracaoLigada) return;
    try {
      vibrarAdaptador?.(tipo);
    } catch {
      // Vibração é enfeite: falhar nunca quebra a tela.
    }
  }, [vibrarAdaptador, vibracaoLigada]);

  const valor = useMemo<ValorTema>(() => {
    const tema = temaForcado ?? resolverTema(esquema, altoContraste ?? contrasteAtivo(contraste, sistema));
    const modo = modoDoTema[tema];
    const nome = nomeValido(chave);
    const cartela = gerarCartela(nome, modo);
    return { tema, modo, chave: nome, cartela, cores: coresLegadas(cartela), contraste, definirContraste, fontes, reduzirMovimento, vibrar, vibracaoLigada, definirVibracao };
  }, [esquema, altoContraste, temaForcado, contraste, sistema, definirContraste, chave, fontes, reduzirMovimento, vibrar, vibracaoLigada, definirVibracao]);
  // As classes do Tailwind leem a cartela por estas variáveis (ADR 0049).
  const variaveis = useMemo(() => vars(variaveisDaCartela(valor.cartela)), [valor.cartela]);
  return (
    <ContextoTema.Provider value={valor}>
      <View style={[estilos.raiz, variaveis]}>{children}</View>
    </ContextoTema.Provider>
  );
}

export function useTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (!valor) throw new Error('useTema precisa estar dentro de <ProvedorKit>.');
  return valor;
}

/**
 * Contorno de cartão: quando o cartão e o fundo da tela têm a mesma cor
 * (alto contraste), o cartão ganha borda para não sumir.
 */
export function contornoCartao(cores: CoresLegadas): { borderWidth: number; borderColor: string } | null {
  return cores.surface100 === cores.surface000 ? { borderWidth: 2, borderColor: cores.borderHairline } : null;
}

const estilos = StyleSheet.create({ raiz: { flex: 1 } });
