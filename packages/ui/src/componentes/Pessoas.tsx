/**
 * Rosto no app (ADR 0039): todo mundo tem um avatar gerado, com iniciais e
 * uma tinta calculada pelo nome, sempre a mesma para a mesma pessoa.
 * Foto real só aparece com `fotoAprovada` (papel público, consentimento e
 * aprovação da organização) e vem com o selo de verificado. Participante
 * nunca vê a foto de outro participante: quem chama não passa a foto.
 */
import { Image, StyleSheet, View } from 'react-native';
import { useTema } from '../tema/ProvedorKit.tsx';
import { Icone } from './Icone.tsx';
import { Texto } from './Texto.tsx';

/** Iniciais: primeira letra do primeiro e do último nome, ignorando "de", "da", "dos"... */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter((p) => p && !/^(d[aeo]s?|e)$/i.test(p));
  if (!partes.length) return '?';
  const primeira = partes[0]?.[0] ?? '';
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : '';
  return (primeira + ultima).toLocaleUpperCase('pt-BR');
}

/** Índice de 0 a 4 da tinta, estável para o mesmo nome (FNV-1a). */
export function tintaDoNome(nome: string): 0 | 1 | 2 | 3 | 4 {
  let h = 0x811c9dc5;
  for (const ch of nome.trim().toLocaleLowerCase('pt-BR')) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h % 5) as 0 | 1 | 2 | 3 | 4;
}

export function Avatar({ nome, tamanho = 40, foto, fotoAprovada = false }: {
  readonly nome: string;
  readonly tamanho?: number;
  /** Endereço da foto curada. Ignorada sem `fotoAprovada`. */
  readonly foto?: string | null;
  readonly fotoAprovada?: boolean;
}) {
  const { cartela: c } = useTema();
  const tinta = c.tintas[tintaDoNome(nome)];
  const circulo = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };
  const mostrarFoto = Boolean(foto && fotoAprovada);
  return (
    <View style={circulo} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden testID={mostrarFoto ? 'avatar-foto' : 'avatar-gerado'}>
      {mostrarFoto ? (
        <Image source={{ uri: foto ?? '' }} style={[circulo, { backgroundColor: c.superficieSuave }]} resizeMode="cover" />
      ) : (
        <View style={[circulo, estilos.gerado, { backgroundColor: tinta?.fundo }]}>
          <Texto variante={tamanho >= 56 ? 'titulo' : 'rotulo'} style={{ color: tinta?.texto }}>{iniciais(nome)}</Texto>
        </View>
      )}
      {mostrarFoto ? (
        <View style={[estilos.selo, { backgroundColor: c.marca, borderColor: c.superficie }]}>
          <Icone nome="verificado" tamanho={12} cor={c.sobreMarca} />
        </View>
      ) : null}
    </View>
  );
}

/** Foto curada: proporção fixa, cantos do kit, descrição obrigatória e nada escrito por cima. */
export function Foto({ uri, descricao, proporcao = 16 / 9 }: { readonly uri: string; readonly descricao: string; readonly proporcao?: number }) {
  const { cartela: c } = useTema();
  return (
    <Image
      source={{ uri }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={descricao}
      resizeMode="cover"
      style={{ width: '100%', aspectRatio: proporcao, borderRadius: 20, backgroundColor: c.superficieSuave }}
    />
  );
}

const estilos = StyleSheet.create({
  gerado: { alignItems: 'center', justifyContent: 'center' },
  selo: { position: 'absolute', right: -2, bottom: -2, width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
