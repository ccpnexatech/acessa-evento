/** Antes da primeira lista: o portão precisa de internet uma vez, depois funciona sem conexão. */
import { Botao, Carregando, EstadoTela, Tela } from '@acessa-evento/ui';

interface Props {
  readonly titulo: string;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly onBaixar: () => void;
  readonly onSair: () => void;
}

export function TelaSemLista({ titulo, carregando, erro, onBaixar, onSair }: Props) {
  return (
    <Tela titulo={titulo} voltar={onSair} {...(carregando ? {} : { rodape: <Botao rotulo="Baixar a lista" onPress={onBaixar} /> })}>
      {carregando ? <Carregando rotulo="Baixando a lista do evento" /> : null}
      {!carregando && erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir a lista" texto={erro} /> : null}
      {carregando || erro ? null : <EstadoTela tipo="semInternet" titulo="Falta baixar a lista" texto="Precisa de internet só uma vez. Depois, o leitor funciona sem conexão." />}
    </Tela>
  );
}
