/** Seus dados (LGPD): quem está na conta, baixar tudo e excluir. */
import { Bloco, Tela } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import { SeusDados } from './SeusDados';
import type { AcoesDosDados } from './SeusDados';

interface Props extends AcoesDosDados {
  readonly nome: string;
  readonly email: string;
  readonly onVoltar: () => void;
}

export function TelaSeusDados({ nome, email, onVoltar, ...acoes }: Props) {
  return (
    <Tela titulo="Seus dados" voltar={onVoltar}>
      <Bloco>
        <LinhaDeInformacao titulo={nome || 'Sem nome ainda'} texto="Nome no crachá e no ingresso" icone="credencial" />
        <LinhaDeInformacao titulo={email} texto="E-mail da conta" icone="carta" />
      </Bloco>
      <SeusDados {...acoes} />
    </Tela>
  );
}
