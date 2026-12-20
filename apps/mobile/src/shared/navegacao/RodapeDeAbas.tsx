import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { NavegacaoFlutuante } from '@acessa-evento/ui';
import type { ItemDaNavegacao } from '@acessa-evento/ui';
import { abas, idDeTesteDaAba } from './abas';

/** Liga as rotas das abas ao rodapé flutuante do kit (ADR 0049). */
export function RodapeDeAbas({ state, navigateToTab }: BottomTabBarProps) {
  const rotaAtiva = state.routes[state.index]?.key;
  const itens = state.routes.flatMap((rota): ItemDaNavegacao[] => {
    const aba = abas.find((candidata) => candidata.rota === rota.name);
    if (!aba) return [];
    return [{
      chave: rota.key,
      rotulo: aba.rotulo,
      icone: aba.icone,
      central: aba.central,
      ativo: rota.key === rotaAtiva,
      testID: idDeTesteDaAba(aba),
      aoTocar: () => navigateToTab(rota.key),
    }];
  });
  return <NavegacaoFlutuante itens={itens} />;
}
