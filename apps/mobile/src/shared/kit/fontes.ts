/** Fontes do kit (Geist) e as letras das artes do ingresso (ADR 0056). Enquanto carregam, o texto usa a fonte do sistema. */
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
  Geist_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/geist';
import { AlfaSlabOne_400Regular } from '@expo-google-fonts/alfa-slab-one/400Regular';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Limelight_400Regular } from '@expo-google-fonts/limelight/400Regular';
import { PixelifySans_600SemiBold } from '@expo-google-fonts/pixelify-sans/600SemiBold';
import { SairaExtraCondensed_800ExtraBold } from '@expo-google-fonts/saira-extra-condensed/800ExtraBold';
import { Shrikhand_400Regular } from '@expo-google-fonts/shrikhand/400Regular';

export function useFontesDoKit(): boolean {
  const [carregadas] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    Geist_800ExtraBold,
    AlfaSlabOne_400Regular,
    BricolageGrotesque_800ExtraBold,
    Fredoka_600SemiBold,
    Limelight_400Regular,
    PixelifySans_600SemiBold,
    SairaExtraCondensed_800ExtraBold,
    Shrikhand_400Regular,
  });
  return carregadas;
}
