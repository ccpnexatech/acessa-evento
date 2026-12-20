/** Metro do app: o padrão do Expo, com o CSS do Tailwind compilado pelo NativeWind (ADR 0049). */
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

module.exports = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });
