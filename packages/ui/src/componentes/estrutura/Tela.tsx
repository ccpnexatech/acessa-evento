/**
 * Moldura de toda tela: barra do topo fixa (Voltar sempre no canto superior
 * esquerdo, com seta e texto; relatório U5), título grande que rola com o
 * conteúdo e rodapé ancorado para a ação principal.
 *
 * Respeita as áreas do sistema: a barra protege o relógio e a bateria, com o
 * estilo de ícones do tema do app (D2), e o rodapé soma a margem da barra de
 * gestos (D3).
 */
import { useContext } from 'react';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import { Texto, Titulo } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

const SEM_MARGEM = { top: 0, bottom: 0, left: 0, right: 0 };

/** Margens do sistema; fora de um SafeAreaProvider (testes), zero. */
export function useMargensSeguras() {
  return useContext(SafeAreaInsetsContext) ?? SEM_MARGEM;
}

export function BarraDeStatus() {
  const { modo } = useTema();
  // Edge-to-edge: a barra é transparente; só o estilo dos ícones segue o tema do app.
  return <StatusBar barStyle={modo === 'escuro' ? 'light-content' : 'dark-content'} />;
}

export interface PropsTela {
  readonly titulo: string;
  /** Texto pequeno acima do título (nome do evento, passo 2 de 3). */
  readonly sobretitulo?: string;
  readonly rodape?: ReactNode;
  /** Mostra "Voltar" no topo. Sem ele, a tela é raiz (aba). */
  readonly voltar?: () => void;
  readonly rotuloVoltar?: string;
  /** Ação à direita da barra do topo. */
  readonly acao?: ReactNode;
  readonly children: ReactNode;
}

export function Tela({ titulo, sobretitulo, rodape, voltar, rotuloVoltar = 'Voltar', acao, children }: PropsTela) {
  const { cartela: c } = useTema();
  const margens = useMargensSeguras();
  return (
    <KeyboardAvoidingView style={[estilos.tela, { backgroundColor: c.fundo }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BarraDeStatus />
      <View style={[estilos.barra, { paddingTop: margens.top + espaco['2'], backgroundColor: c.fundo }]}>
        {voltar ? (
          <Tocavel accessibilityRole="button" accessibilityLabel={rotuloVoltar} onPress={voltar} style={estilos.voltar} testID="tela-voltar">
            <Icone nome="voltar" cor={c.marcaForte} />
            <Texto variante="corpoForte" tom="forte">{rotuloVoltar}</Texto>
          </Tocavel>
        ) : <View />}
        {acao ?? null}
      </View>
      <ScrollView contentContainerStyle={[estilos.conteudo, { paddingBottom: rodape ? espaco['6'] : margens.bottom + espaco['8'] }]} keyboardShouldPersistTaps="handled">
        <View style={estilos.cabecalho}>
          {sobretitulo ? <Texto variante="rotulo" tom="suave">{sobretitulo}</Texto> : null}
          <Titulo>{titulo}</Titulo>
        </View>
        {children}
      </ScrollView>
      {rodape ? (
        <View style={[estilos.rodape, { paddingBottom: margens.bottom + espaco['4'], borderTopColor: c.borda, backgroundColor: c.fundo }]}>{rodape}</View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espaco['2'], minHeight: 56 },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], minHeight: 48, paddingHorizontal: espaco['2'], borderRadius: 24 },
  conteudo: { paddingHorizontal: espaco['4'], gap: espaco['4'] },
  cabecalho: { gap: espaco['1'], paddingTop: espaco['2'] },
  rodape: { paddingHorizontal: espaco['4'], paddingTop: espaco['3'], gap: espaco['2'], borderTopWidth: StyleSheet.hairlineWidth },
});
