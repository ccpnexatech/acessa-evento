/** Botão sobre o vinho da marca: claro e cheio na ação principal, só texto nas outras. */
import { POENTE } from '../../marca.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function BotaoDaAbertura({ rotulo, onPress, cheio = false }: { readonly rotulo: string; readonly onPress: () => void; readonly cheio?: boolean }) {
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} vibracao={cheio ? 'leve' : undefined} onPress={onPress}
      style={{ minHeight: cheio ? 56 : 48, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: cheio ? POENTE.claro : 'transparent' }}>
      <Texto variante="corpoForte" peso="700" centro style={{ color: cheio ? POENTE.vinho : POENTE.claro }}>{rotulo}</Texto>
    </Tocavel>
  );
}
