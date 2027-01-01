/** A tela do cinema de ponta a ponta, atrás do pedido de e-mail. */
import { Image } from 'react-native';
import { Cena } from './Cena.tsx';
import { CINEMA } from './imagens.ts';

export const CenaDoCinema = () => <Cena altura={492} fundo="#1c0d3a"><Image source={CINEMA} style={{ width: 390, height: 492 }} /></Cena>;
