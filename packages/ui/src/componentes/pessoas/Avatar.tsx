/**
 * Rosto no app (ADR 0039): todo mundo tem um avatar gerado, com a inicial e
 * uma tinta calculada pelo nome, sempre a mesma para a mesma pessoa.
 * Foto real só aparece com `fotoAprovada` (papel público, consentimento e
 * aprovação da organização) e vem com o selo de verificado. Participante
 * nunca vê a foto de outro participante: quem chama não passa a foto.
 */
import { Image, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { corCheia } from './coresCheias.ts';

/** Iniciais: primeira letra do primeiro e do último nome, ignorando "de", "da", "dos"... */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter((parte) => parte && !/^(d[aeo]s?|e)$/i.test(parte));
  if (!partes.length) return '?';
  const primeira = partes[0]?.[0] ?? '';
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : '';
  return (primeira + ultima).toLocaleUpperCase('pt-BR');
}

export function Avatar({ nome, tamanho = 40, foto, fotoAprovada = false }: {
  readonly nome: string;
  readonly tamanho?: number;
  /** Endereço da foto curada. Ignorada sem `fotoAprovada`. */
  readonly foto?: string | null;
  readonly fotoAprovada?: boolean;
}) {
  const { cartela } = useTema();
  const circulo = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };
  const mostrarFoto = Boolean(foto && fotoAprovada);
  return (
    <View style={circulo} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden testID={mostrarFoto ? 'avatar-foto' : 'avatar-gerado'}>
      {mostrarFoto ? (
        <Image source={{ uri: foto ?? '' }} style={[circulo, { backgroundColor: cartela.superficieSuave }]} resizeMode="cover" />
      ) : (
        <View style={[circulo, estilos.gerado, { backgroundColor: corCheia(nome) }]}>
          <Texto variante={tamanho >= 56 ? 'tituloGrande' : 'subtitulo'} maxFontSizeMultiplier={1.2} style={{ color: '#ffffff' }}>{iniciais(nome).slice(0, 1)}</Texto>
        </View>
      )}
      {mostrarFoto ? (
        <View style={[estilos.selo, { backgroundColor: cartela.marca, borderColor: cartela.superficie }]}>
          <Icone nome="verificado" tamanho={12} cor={cartela.sobreMarca} />
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  gerado: { alignItems: 'center', justifyContent: 'center' },
  selo: { position: 'absolute', right: -2, bottom: -2, width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
