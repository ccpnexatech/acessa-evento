/**
 * As rotas do app numa pilha: agenda, ingresso, inscrição e as áreas de quem
 * trabalha no evento só para quem entrou; a vitrine, o assistente e os textos legais para todos.
 */
import { Stack } from 'expo-router';

export function PilhaDoApp({ logado }: { readonly logado: boolean }) {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={logado}>
        <Stack.Screen name="(abas)" />
        <Stack.Screen name="atividade/[id]" />
        <Stack.Screen name="inscricao/[slug]" />
        <Stack.Screen name="credenciamento" />
        <Stack.Screen name="areas" />
        <Stack.Screen name="hoje/[slug]" />
        <Stack.Screen name="leitor/[slug]" />
        <Stack.Screen name="credenciais" />
        <Stack.Screen name="portal/[id]" />
        <Stack.Screen name="organizar" />
        <Stack.Screen name="boas-vindas" />
      </Stack.Protected>
      <Stack.Protected guard={!logado}>
        <Stack.Screen name="entrar" />
      </Stack.Protected>
      <Stack.Screen name="eventos" />
      <Stack.Screen name="evento/[slug]" />
      <Stack.Screen name="assistente" />
      <Stack.Screen name="termos" />
      <Stack.Screen name="privacidade" />
    </Stack>
  );
}
