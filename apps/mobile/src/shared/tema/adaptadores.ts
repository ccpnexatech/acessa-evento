/**
 * Liga as portas do kit aos pacotes do aparelho. A vibração acompanha um
 * sinal visível; nunca é o único aviso.
 */
import * as Haptics from 'expo-haptics';
import type { Adaptadores, Vibracao } from '@acessa-evento/ui';

function vibrar(tipo: Vibracao): void {
  const tarefa = tipo === 'leve' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    : tipo === 'selecao' ? Haptics.selectionAsync()
      : Haptics.notificationAsync(
        tipo === 'sucesso' ? Haptics.NotificationFeedbackType.Success
          : tipo === 'aviso' ? Haptics.NotificationFeedbackType.Warning
            : Haptics.NotificationFeedbackType.Error,
      );
  void tarefa.catch(() => undefined);
}

export const adaptadoresDoApp: Adaptadores = { vibrar };
