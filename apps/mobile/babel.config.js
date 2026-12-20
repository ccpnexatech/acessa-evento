/** Babel do app: o Expo de sempre, mais o JSX do NativeWind para as classes do Tailwind (ADR 0049). */
module.exports = function configurar(api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
