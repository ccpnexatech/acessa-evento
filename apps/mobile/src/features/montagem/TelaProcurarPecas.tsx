/** "O que o evento precisa?": todas as peças, por assunto, com busca. Tocar coloca; tocar de novo tira. */
import { useState } from 'react';
import { View } from 'react-native';
import { Bloco, Botao, CampoBusca, LinhaComSinal, MensagemErro, Paragrafo, Secao, Tela, Titulo } from '@acessa-evento/ui';
import { semAcento } from '../../shared/texto';
import { useMontagem } from './ProvedorDaMontagem';
import { PECAS } from './textos';
import { usePecas } from './usePecas';

interface Props { readonly onPedir: (texto: string) => void; readonly onVoltar: () => void }

export function TelaProcurarPecas({ onPedir, onVoltar }: Props) {
  const { evento, falha } = useMontagem();
  const { alternar } = usePecas();
  const [busca, setBusca] = useState('');
  const procurada = semAcento(busca.trim());
  const achadas = PECAS.filter(({ nome, texto, busca: palavras }) => semAcento(`${nome} ${texto} ${palavras}`).includes(procurada));
  const grupos = [...new Set(achadas.map(({ grupo }) => grupo))];
  return (
    <Tela titulo="O que o evento precisa?" voltar={onVoltar}>
      <CampoBusca rotulo="Procurar" value={busca} onChangeText={setBusca} placeholder="Cupom, idade, certificado" />
      <MensagemErro texto={falha} />
      {grupos.map((grupo) => (
        <Secao key={grupo} titulo={grupo}>
          <Bloco>{achadas.filter((peca) => peca.grupo === grupo).map(({ id, nome, texto, icone }) => {
            const tem = evento.pecas.includes(id);
            return <LinhaComSinal key={id} nome={nome} detalhe={texto} icone={icone} sinal={tem ? 'certo' : 'mais'} ligada={tem} rotulo={nome} onPress={() => alternar(id)} />;
          })}</Bloco>
        </Secao>
      ))}
      {grupos.length ? null : (
        <View className="mt-10 items-center gap-2" accessibilityLiveRegion="polite">
          <Titulo nivel="secao">Ainda não temos isso</Titulo>
          <Paragrafo secundario>Conte para nós o que o seu evento precisa.</Paragrafo>
          <Botao rotulo={`Pedir “${busca.trim()}”`} onPress={() => onPedir(busca.trim())} />
        </View>
      )}
    </Tela>
  );
}
