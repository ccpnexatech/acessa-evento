/** Botão sobre o vinho da marca: claro e cheio na ação principal, só texto nas outras. Na chegada do ingresso, a cheia é branca. */
import { POENTE } from '../../marca.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function BotaoDaAbertura({ rotulo, onPress, cheio = false, branco = false }: { readonly rotulo: string; readonly onPress: () => void; readonly cheio?: boolean; readonly branco?: boolean }) {
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} vibracao={cheio ? 'leve' : undefined} onPress={onPress}
      style={{ minHeight: cheio ? 58 : 50, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: branco ? '#ffffff' : cheio ? POENTE.papel : 'transparent' }}>
      <Texto variante="subtitulo" peso={cheio ? '600' : '500'} centro style={{ color: branco ? '#111113' : cheio ? POENTE.vinho : POENTE.papel }}>{rotulo}</Texto>
    </Tocavel>
  );
}
