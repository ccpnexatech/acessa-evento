/** Passo 2: vibração ao tocar e o que o app faz com "Reduzir movimento". */
import { Aviso, CaixaMarcar, Texto, useTema } from '@acessa-evento/ui';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';

export function EtapaSentir(props: PropsPasso) {
  const { vibracaoLigada, definirVibracao, reduzirMovimento, vibrar } = useTema();
  const mudarVibracao = (ligada: boolean) => {
    definirVibracao(ligada);
    if (ligada) vibrar('sucesso');
  };
  return (
    <MolduraDoPasso {...props} titulo="Movimento e vibração">
      <CaixaMarcar rotulo="Vibrar de leve ao tocar" dica="A vibração sempre vem junto de um aviso na tela, nunca sozinha." marcado={vibracaoLigada} onMudar={mudarVibracao} />
      <Aviso tom={reduzirMovimento ? 'sucesso' : 'info'} titulo={reduzirMovimento ? 'Seu celular pede menos movimento, e o app obedece.' : 'Animações curtas e sem piscar.'}>
        <Texto>{reduzirMovimento ? 'As transições ficam paradas.' : 'Se preferir sem animação, ligue "Reduzir movimento" nos ajustes de acessibilidade do celular.'}</Texto>
      </Aviso>
    </MolduraDoPasso>
  );
}
