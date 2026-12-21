/**
 * Provedor do kit: resolve o modo (claro, escuro ou alto contraste), gera a
 * cartela pela chave do evento e entrega tipo, cor e adaptadores às peças.
 * As regras do modo estão em resolucao.ts; as escolhas guardadas, em usePreferenciasDoKit.
 */
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';
import { vars } from 'nativewind';
import type { Tema } from '@acessa-evento/tokens';
import { gerarCartela, nomeValido } from '../cor/gerar.ts';
import { coresLegadas, modoDoTema } from '../cor/legado.ts';
import type { Adaptadores, Guarda } from '../adaptadores.ts';
import { useContrasteDoSistema, useMenosMovimento } from './acessibilidadeDoAparelho.ts';
import { ContextoTema } from './contexto.ts';
import type { ValorTema } from './contexto.ts';
import { contrasteAtivo, resolverTema } from './resolucao.ts';
import { usePreferenciasDoKit } from './usePreferenciasDoKit.ts';
import { variaveisDaCartela } from './variaveis.ts';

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
  const { contraste, definirContraste, vibrar, vibracaoLigada, definirVibracao } = usePreferenciasDoKit(cofre, adaptadores);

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

const estilos = StyleSheet.create({ raiz: { flex: 1 } });
