/** O que as pessoas escreveram, com a nota; quem só deu nota entra numa linha no fim. */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import { LinhaDeNumero } from './LinhaDeNumero';
import { semComentario } from './numeros';
import type { Semana } from './numeros';

const NOTA = ['', 'Muito ruim', 'Ruim', 'Mais ou menos', 'Bom', 'Muito bom'] as const;

export function OQueAcharam({ opinioes }: Pick<Semana, 'opinioes'>) {
  const escritas = opinioes.filter(({ texto }) => texto);
  const resto = semComentario(opinioes);
  if (!opinioes.length) return null;
  return (
    <Secao forte titulo="O que acharam">
      {escritas.length ? <Bloco>{escritas.map(({ nota, texto }, posicao) => <LinhaDeNumero key={posicao} nome={texto ?? ''} valor={NOTA[nota] ?? ''} />)}</Bloco> : null}
      {resto ? <View className="px-1.5"><Texto variante="legenda" tom="suave">{resto}</Texto></View> : null}
    </Secao>
  );
}
