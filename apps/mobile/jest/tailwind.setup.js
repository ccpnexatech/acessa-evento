/** Registra no NativeWind o CSS que o globalSetup compilou (ADR 0049). */
const fs = require('node:fs');
const { registerCSS, setupAllComponents } = require('react-native-css-interop/test');
const { cssToReactNativeRuntimeOptions } = require('nativewind/dist/metro/common');

setupAllComponents();
registerCSS(fs.readFileSync(process.env.ACESSA_TAILWIND_CSS, 'utf8'), cssToReactNativeRuntimeOptions);
