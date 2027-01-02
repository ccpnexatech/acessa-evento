import { Stack } from 'expo-router';
import { useOpcoesDaPilha } from '../../shared/navegacao/useOpcoesDaPilha';

/** Um painel por evento. Sem esta pilha, abrir outro evento por um link cairia no painel que já estava aberto. */
export default function PaineisDosEventos() {
  return <Stack screenOptions={useOpcoesDaPilha()} />;
}
