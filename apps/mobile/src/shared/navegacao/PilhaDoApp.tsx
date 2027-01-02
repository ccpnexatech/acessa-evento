/**
 * As rotas do app numa pilha: agenda, ingresso, inscrição e as áreas de quem
 * trabalha no evento só para quem entrou; a vitrine, a ajuda, o assistente e os textos legais para todos.
 * Quem abre uma rota fechada vai para a entrada: sem dizer o destino, o Expo Router escolheria a primeira rota aberta.
 */
import { Stack } from 'expo-router';
import { useTema } from '@acessa-evento/ui';

export function PilhaDoApp({ logado }: { readonly logado: boolean }) {
  const { reduzirMovimento } = useTema();
  // Cada página vem da direita, como no protótipo; quem pediu menos movimento troca sem deslizar.
  return (
    <Stack screenOptions={{ headerShown: false, animation: reduzirMovimento ? 'none' : 'slide_from_right' }}>
      <Stack.Protected guard={logado} redirectTo="/entrar">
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
        <Stack.Screen name="avisos" />
        <Stack.Screen name="programacao" />
        <Stack.Screen name="o-que-ajuda" />
        <Stack.Screen name="seus-dados" />
        <Stack.Screen name="salvos" />
        <Stack.Screen name="escolher-avisos" />
        <Stack.Screen name="ja-foi" />
        <Stack.Screen name="pagamento" />
        <Stack.Screen name="desistir/index" />
        <Stack.Screen name="desistir/[slug]" />
        <Stack.Screen name="denunciar/[slug]" />
        <Stack.Screen name="opiniao/[slug]" />
        <Stack.Screen name="meus-eventos" />
        {/* Um painel por evento: abrir outro por um link não pode cair no que já estava aberto. */}
        <Stack.Screen name="conduzir/[slug]" dangerouslySingular={(_rota, parametros) => String(parametros['slug'])} />
      </Stack.Protected>
      <Stack.Protected guard={!logado} redirectTo="/">
        <Stack.Screen name="entrar" />
      </Stack.Protected>
      <Stack.Screen name="eventos" />
      <Stack.Screen name="buscar" />
      <Stack.Screen name="evento/[slug]" />
      <Stack.Screen name="assistente" />
      <Stack.Screen name="ajuda" />
      <Stack.Screen name="letra-e-contraste" />
      <Stack.Screen name="termos" />
      <Stack.Screen name="privacidade" />
    </Stack>
  );
}
