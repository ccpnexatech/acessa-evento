/** O nome do evento na letra da arte, e o lugar embaixo. */
import { View } from 'react-native';
import type { Arte } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';

/** Dentro do desenho a letra cresce até aqui; quem usa maior recebe o texto também fora dele. */
export const LETRA_MAXIMA = 1.3;

/** Nome comprido usa letra menor, para o ingresso não virar um cartaz. */
export const escalaDoNome = (nome: string): number => (nome.length > 48 ? 0.72 : nome.length > 28 ? 0.86 : 1);

/** A letra da arte, quando já carregou; antes disso, a do kit. */
export const letraDaArte = (arte: Arte, fontes: boolean, escala = 1) => ({
  color: arte.texto, fontSize: arte.tamanho * escala, lineHeight: arte.linha * escala, letterSpacing: 0,
  ...(arte.fonte && fontes ? { fontFamily: arte.fonte } : {}),
});

export function NomeNaArte({ arte, nome, onde }: { readonly arte: Arte; readonly nome: string; readonly onde: string }) {
  const { fontes } = useTema();
  return (
    <View className="flex-1 justify-between gap-2 pb-4 pl-5 pr-2" style={{ paddingTop: 18 }}>
      <Texto variante="titulo" peso="800" maxFontSizeMultiplier={LETRA_MAXIMA} style={[letraDaArte(arte, fontes, escalaDoNome(nome)), { maxWidth: arte.largura + 2, marginTop: arte.topo }]}>{nome}</Texto>
      <Texto variante="legenda" peso="500" maxFontSizeMultiplier={LETRA_MAXIMA} style={{ color: arte.texto, maxWidth: arte.largura > 180 ? 132 : 114, fontSize: 14, lineHeight: 17 }}>{onde}</Texto>
    </View>
  );
}
