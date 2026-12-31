/** Ação só com ícone num círculo de 48 pt. O nome vai para o leitor de tela; `ligado` vira estado de alternar. */
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly icone: NomeIcone;
  readonly rotulo: string;
  readonly onPress: () => void;
  readonly ligado?: boolean;
}

export function BotaoRedondo({ icone, rotulo, onPress, ligado }: Props) {
  const { cartela } = useTema();
  const alternar = ligado === undefined ? { accessibilityRole: 'button' as const } : { accessibilityRole: 'togglebutton' as const, accessibilityState: { checked: ligado } };
  return (
    <Tocavel {...alternar} accessibilityLabel={rotulo} vibracao="leve" onPress={onPress}
      style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: ligado ? cartela.marca : cartela.superficie }}>
      <Icone nome={icone} cor={ligado ? cartela.sobreMarca : cartela.texto} />
    </Tocavel>
  );
}
