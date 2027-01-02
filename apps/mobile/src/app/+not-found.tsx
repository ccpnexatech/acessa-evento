/** Endereço que não existe no app (um link antigo, por exemplo): diz isso e mostra a saída. */
import { router } from 'expo-router';
import { EstadoTela, Tela } from '@acessa-evento/ui';

export default function RotaNaoEncontrada() {
  const sair = () => router.replace('/eventos');
  return (
    <Tela titulo="Não achamos esta página" voltar={sair} rotuloVoltar="Ir para os eventos">
      <EstadoTela tipo="vazio" titulo="O endereço mudou ou saiu do ar" texto="Os eventos abertos estão na lista." rotuloAcao="Ver eventos" onAcao={sair} />
    </Tela>
  );
}
