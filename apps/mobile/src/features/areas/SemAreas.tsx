/** Quem ainda não faz parte de nenhuma equipe: gravura e o que vai acontecer. */
import { View } from 'react-native';
import { Paragrafo } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';

export function SemAreas() {
  return (
    <>
      <View className="items-center py-2"><Xilo nome="nadaPorAqui" largura={200} decorativa /></View>
      <Paragrafo>Você ainda não faz parte da equipe de nenhum evento. Quando alguém convidar o seu e-mail, o convite aparece aqui.</Paragrafo>
    </>
  );
}
