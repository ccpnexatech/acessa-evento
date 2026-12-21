/** Moldura comum dos passos: título, "Passo N de 4" com barra, e os botões no rodapé. */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Botao, Tela } from '@acessa-evento/ui';
import { contagem, progressoDoPasso } from './modelo';
import type { Passo } from './modelo';

export interface PropsPasso {
  readonly passo: Passo;
  readonly onVoltar: () => void;
  readonly onContinuar: () => void;
  readonly onPular: () => void;
}

export function MolduraDoPasso({ passo, titulo, onVoltar, onContinuar, onPular, children }: PropsPasso & { readonly titulo: string; readonly children: ReactNode }) {
  const texto = contagem(passo);
  const progresso = progressoDoPasso(passo);
  const rodape = (
    <>
      <Botao rotulo="Continuar" onPress={onContinuar} />
      <Botao variante="texto" rotulo="Pular as boas-vindas" onPress={onPular} />
    </>
  );
  return (
    <Tela titulo={titulo} {...(texto ? { sobretitulo: texto } : {})} voltar={onVoltar} rodape={rodape}>
      {progresso ? (
        <View className="h-1.5 overflow-hidden rounded-pilula bg-superficie-suave" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <View className="h-1.5 rounded-pilula bg-marca" style={{ width: `${(progresso.numero / progresso.total) * 100}%` }} />
        </View>
      ) : null}
      {children}
    </Tela>
  );
}
