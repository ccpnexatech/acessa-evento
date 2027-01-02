/** Como o certificado fica, com a faixa da arte do evento e as horas que aparecem ou somem conforme o ajuste. */
import { Image, StyleSheet, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';

interface Props {
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly pessoa: string;
  readonly frase: string;
  readonly horas: string | null;
}

export function CertificadoDeAmostra({ arte, tipo, pessoa, frase, horas }: Props) {
  const { cartela } = useTema();
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Como o certificado fica: ${pessoa} ${frase}${horas ? ` ${horas}` : ''}`} style={[estilos.certificado, { backgroundColor: cartela.superficie }]}>
      <View style={[estilos.faixa, { backgroundColor: desenho.fundo }]}><Image source={desenho.imagem} resizeMode="cover" accessible={false} style={estilos.imagem} /></View>
      <View style={estilos.texto}>
        <Texto variante="legenda" tom="suave">Certificado de participação</Texto>
        <Texto variante="chamada" peso="700">{pessoa}</Texto>
        <Texto variante="corpo">{frase}</Texto>
        <Texto variante="legenda" peso="600" style={estilos.horas}>{horas ?? ' '}</Texto>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  certificado: { minHeight: 210, borderRadius: 26, flexDirection: 'row', overflow: 'hidden' },
  faixa: { width: 74, overflow: 'hidden' },
  imagem: { position: 'absolute', left: -241, bottom: 0, width: 438, height: 210 },
  texto: { flex: 1, gap: 8, paddingVertical: 22, paddingHorizontal: 20 },
  horas: { marginTop: 'auto' },
});
