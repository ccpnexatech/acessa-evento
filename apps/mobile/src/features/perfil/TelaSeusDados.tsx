/** Seus dados (LGPD): quem está na conta, baixar tudo e excluir. */
import { View } from 'react-native';
import { Bloco, Tela, Texto } from '@acessa-evento/ui';
import { SeusDados } from './SeusDados';
import type { AcoesDosDados } from './SeusDados';

interface Props extends AcoesDosDados {
  readonly nome: string;
  readonly email: string;
  readonly onVoltar: () => void;
}

const Dado = ({ nome, valor }: { readonly nome: string; readonly valor: string }) => (
  <View accessible accessibilityLabel={`${nome}: ${valor}`} className="min-h-[60px] flex-row flex-wrap items-center justify-between gap-x-4 px-5 py-3"><Texto variante="rotulo" peso="400" tom="suave">{nome}</Texto><Texto variante="rotulo">{valor}</Texto></View>
);

export function TelaSeusDados({ nome, email, onVoltar, ...acoes }: Props) {
  return (
    <Tela titulo="Seus dados" voltar={onVoltar}>
      <Bloco><Dado nome="Nome" valor={nome || 'Sem nome ainda'} /><Dado nome="E-mail" valor={email} /></Bloco>
      <Texto variante="legenda" tom="suave" className="px-1.5">O nome sai no crachá e no ingresso. Só a portaria do evento vê o que você pediu para participar.</Texto>
      <SeusDados {...acoes} />
    </Tela>
  );
}
