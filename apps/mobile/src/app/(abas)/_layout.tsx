import { Tabs } from 'expo-router';
import { useTema } from '../../shared/tema/TemaProvider';

export default function Abas() {
  const { cores } = useTema();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
        tabBarLabelStyle: { fontSize: 16, fontWeight: '700' },
        tabBarActiveTintColor: cores.primary700,
        tabBarInactiveTintColor: cores.ink600,
        tabBarStyle: { backgroundColor: cores.surface000 },
      }}
    >
      {/* O id só serve aos testes E2E: o texto da aba se repete no título da tela (ADR 0032). */}
      <Tabs.Screen name="index" options={{ title: 'Agenda', tabBarButtonTestID: 'aba-agenda' }} />
      <Tabs.Screen name="ingresso" options={{ title: 'Ingresso', tabBarButtonTestID: 'aba-ingresso' }} />
      <Tabs.Screen name="ajuda" options={{ title: 'Ajuda', tabBarButtonTestID: 'aba-ajuda' }} />
    </Tabs>
  );
}
