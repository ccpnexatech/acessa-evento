/** O ingresso do evento que está nascendo: o nome aparece enquanto a pessoa escreve, e ao criar ele ganha os furos e solta confete (ADR 0060). */
import { Image, StyleSheet, View } from 'react-native';
import { ARTES } from '../../artes/artes.ts';
import type { NomeDaArte } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { CanhotoDoRascunho } from './CanhotoDoRascunho.tsx';
import { FurosDoIngresso } from './FurosDoIngresso.tsx';
import { letraDoNome } from './letraDoNome.ts';

interface Props {
  readonly nome: string;
  /** Sem arte ainda, o ingresso fica cinza, à espera do tipo. */
  readonly arte: NomeDaArte | null;
  /** Foto no lugar do desenho; um véu escuro garante a leitura do nome. */
  readonly foto?: string;
  readonly lugar?: string;
  readonly hora?: string;
  readonly dia?: string;
  /** Já foi criado: tem os furos. */
  readonly criado?: boolean;
  /** Acabou de ser criado: os furos caem como confete. */
  readonly novo?: boolean;
  readonly aoTrocarArte?: () => void;
}

export function BilheteDoRascunho({ nome, arte, foto, lugar = '', hora = '', dia = '', criado = false, novo = false, aoTrocarArte }: Props) {
  const { fontes } = useTema();
  // Sem tipo escolhido, o ingresso espera no cinza dos arcos.
  const desenho = ARTES[arte ?? 'arcos'];
  const tamanho = letraDoNome(nome);
  const descricao = `Ingresso: ${[nome || 'sem nome ainda', dia && `${dia}, ${hora}`, lugar].filter(Boolean).join(', ')}`;
  return (
    <View style={estilos.fora} testID="bilhete-do-rascunho">
      <View accessible accessibilityRole="image" accessibilityLabel={descricao} style={[estilos.bilhete, { backgroundColor: desenho.fundo }]}>
        <Image source={foto ? { uri: foto } : desenho.imagem} resizeMode="cover" style={estilos.imagem} accessible={false} />
        {foto ? <View style={estilos.veu} /> : null}
        <Texto variante="titulo" peso="700" maxFontSizeMultiplier={1.2} style={[estilos.nome, { fontSize: tamanho, lineHeight: tamanho * 1.06 + 1, color: nome ? '#ffffff' : '#cdd3dd', ...(fontes ? {} : { fontWeight: '700' }) }]}>{nome || 'Nome do evento'}</Texto>
        {lugar ? <Anima key={lugar} jeito="entra" style={estilos.lugar}><Texto variante="legenda" peso="500" tom="branco" maxFontSizeMultiplier={1.2} style={estilos.letraDoLugar}>{lugar}</Texto></Anima> : null}
        <CanhotoDoRascunho cores={desenho} hora={hora} dia={dia} />
      </View>
      {criado ? <FurosDoIngresso confete={novo} /> : null}
      {aoTrocarArte ? <View style={estilos.lapis}><BotaoRedondo icone="lapis" rotulo="Trocar a arte" onPress={aoTrocarArte} /></View> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fora: { height: 168 },
  bilhete: { flex: 1, borderRadius: 28, overflow: 'hidden', boxShadow: '0 10px 28px rgba(20, 20, 30, 0.10)' },
  veu: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20, 8, 24, 0.55)' },
  imagem: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  nome: { position: 'absolute', left: 20, top: 18, width: 138, letterSpacing: -0.7 },
  lugar: { position: 'absolute', left: 20, bottom: 18, width: 104 },
  letraDoLugar: { fontSize: 14, lineHeight: 17 },
  lapis: { position: 'absolute', right: 110, bottom: 10 },
});
