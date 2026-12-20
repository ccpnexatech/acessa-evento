import { Tabs } from 'expo-router/js-tabs';
import { RodapeDeAbas } from '../../shared/navegacao/RodapeDeAbas';
import { abas } from '../../shared/navegacao/abas';

/** As quatro abas do app com o rodapé flutuante do design (ADR 0049). */
export default function Abas() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <RodapeDeAbas {...props} />}>
      {abas.map((aba) => <Tabs.Screen key={aba.rota} name={aba.rota} options={{ title: aba.rotulo }} />)}
    </Tabs>
  );
}
