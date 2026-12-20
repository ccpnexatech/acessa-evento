import { Tabs } from 'expo-router';
import { estiloDeTipo, Icone, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';

/** Barra de navegação de 4 abas (ADR 0043): ícone de traço fino sempre com o nome escrito. */
export default function Abas() {
  const { cartela: c, fontes, modo } = useTema();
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
        tabBarStyle: { backgroundColor: c.superficie, borderTopColor: modo === 'alto-contraste' ? c.texto : c.borda, borderTopWidth: modo === 'alto-contraste' ? 2 : 1, minHeight: 64 },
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
