import { Tabs } from 'expo-router';
import { estiloDeTipo, Icone, useFaixa, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';

/**
 * Barra de navegação de 4 abas (ADR 0043): ícone de traço fino sempre com o
 * nome escrito. Com o dobrável aberto deitado ou no tablet (faixa expandida),
 * a barra vira um trilho à esquerda, perto do polegar e longe da dobra (ADR 0046).
 */
export default function Abas() {
  const { cartela: c, fontes, modo } = useTema();
  const lateral = useFaixa() === 'expandida';
  const linha = modo === 'alto-contraste' ? { cor: c.texto, largura: 2 } : { cor: c.borda, largura: 1 };
  const icone = (nome: NomeIcone) => function IconeDaAba({ focused }: { focused: boolean }) {
    return <Icone nome={nome} cor={focused ? c.marcaForte : c.textoSuave} />;
  };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelStyle: estiloDeTipo('rotulo', fontes),
        tabBarActiveTintColor: c.marcaForte,
        tabBarInactiveTintColor: c.textoSuave,
        tabBarActiveBackgroundColor: c.marcaClara,
        tabBarPosition: lateral ? 'left' : 'bottom',
        tabBarVariant: lateral ? 'material' : 'uikit',
        tabBarStyle: lateral
          ? { backgroundColor: c.superficie, borderRightColor: linha.cor, borderRightWidth: linha.largura }
          : { backgroundColor: c.superficie, borderTopColor: linha.cor, borderTopWidth: linha.largura, minHeight: 64 },
      }}
    >
      {/* O id só serve aos testes E2E: o texto da aba se repete no título da tela (ADR 0032). */}
      <Tabs.Screen name="index" options={{ title: 'Agenda', tabBarIcon: icone('agenda'), tabBarButtonTestID: 'aba-agenda' }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar', tabBarIcon: icone('explorar'), tabBarButtonTestID: 'aba-explorar' }} />
      <Tabs.Screen name="ingresso" options={{ title: 'Ingresso', tabBarIcon: icone('ingresso'), tabBarButtonTestID: 'aba-ingresso' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('pessoa'), tabBarButtonTestID: 'aba-perfil' }} />
    </Tabs>
  );
}
