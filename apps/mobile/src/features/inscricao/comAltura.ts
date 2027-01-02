/** Diz em que altura da tela está o que a pessoa tocou, para a próxima cena sair dali. Sem medida, segue sem ela. */
import type { GestureResponderEvent, HostInstance } from 'react-native';

export function comAltura({ currentTarget }: GestureResponderEvent, depois: (altura?: number) => void) {
  const peca = currentTarget as unknown as Partial<HostInstance> | null;
  if (typeof peca?.measureInWindow === 'function') peca.measureInWindow((_lado, altura) => depois(altura));
  else depois();
}
