// @ts-check
/**
 * Plugin de configuração do Expo que prepara o build Android para o Detox.
 * Só entra no build quando E2E=1 (ver app.config.ts): o app da loja não leva
 * nada disto, nem o tráfego sem TLS liberado para o emulador.
 *
 * Por que um plugin próprio e não o @config-plugins/detox (ADR 0032):
 * - o pacote da comunidade declara suporte até o Expo 53, e o app está no 58;
 * - ele procura `proguard-android.txt` no build.gradle, mas o Expo 58 gera
 *   `proguard-android-optimize.txt`: as regras do Detox não entram, o build de
 *   release sai minificado e o Detox trava sem erro claro.
 * Em vez de editar o Gradle com expressões regulares, este plugin acrescenta
 * blocos no fim dos arquivos. O Groovy junta blocos `android {}` repetidos, então
 * a mudança não depende do formato que o Expo gera em cada versão.
 *
 * Passos do guia do Detox (docs/introduction/project-setup):
 *   1. repositório Maven local do Detox no build.gradle do projeto;
 *   2. runner de instrumentação, dependência e regras do ProGuard no app;
 *   3. classe DetoxTest em androidTest;
 *   4. tráfego sem TLS só para o host do emulador (10.0.2.2) e localhost;
 *   5. mais memória para o Gradle (R8 + dex do APK de teste).
 */
const { AndroidConfig, withAndroidManifest, withAppBuildGradle, withDangerousMod, withGradleProperties, withProjectBuildGradle } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

const MARCA = '// acessa-evento: detox';

/** Acrescenta `bloco` ao fim de `texto` uma vez só (idempotente entre prebuilds). */
function acrescentar(texto, bloco) {
  if (texto.includes(MARCA)) return texto;
  return `${texto.trimEnd()}\n\n${MARCA}\n${bloco.trim()}\n`;
}

const caminhoDetox = `new File(["node", "--print", "require.resolve('detox/package.json')"].execute(null, rootDir).text.trim()).getParentFile()`;

/** 1. O Detox publica o .aar numa pasta Maven dentro do pacote npm. */
const comMavenDoDetox = (config) =>
  withProjectBuildGradle(config, (c) => {
    if (c.modResults.language !== 'groovy') throw new Error('com-detox: build.gradle do projeto precisa ser Groovy.');
    c.modResults.contents = acrescentar(c.modResults.contents, `
def pastaDetox = ${caminhoDetox}
allprojects { repositories { maven { url(new File(pastaDetox, "Detox-android")) } } }`);
    return c;
  });

/** 2. Runner, dependência e regras do ProGuard (o release é minificado). */
const comDetoxNoApp = (config) =>
  withAppBuildGradle(config, (c) => {
    if (c.modResults.language !== 'groovy') throw new Error('com-detox: build.gradle do app precisa ser Groovy.');
    c.modResults.contents = acrescentar(c.modResults.contents, `
def pastaDetoxApp = ${caminhoDetox}
android {
    defaultConfig {
        testBuildType System.getProperty('testBuildType', 'debug')
        testInstrumentationRunner 'androidx.test.runner.AndroidJUnitRunner'
    }
    buildTypes {
        release {
            proguardFile(new File(pastaDetoxApp, "android/detox/proguard-rules-app.pro"))
            proguardFile(file("proguard-detox.pro"))
        }
    }
}
dependencies {
    androidTestImplementation('com.wix:detox:+')
    implementation('androidx.appcompat:appcompat:1.7.1')
}`);
    return c;
  });

/**
 * 2b. Regras extras do ProGuard. O APK de teste (Detox) roda no mesmo processo
 * do app e usa a biblioteca padrão do Kotlin que está DENTRO do app. Minificado,
 * o app perde o que só o Detox usa: no CI, o teste caiu com NoClassDefFoundError
 * em kotlin.coroutines.intrinsics.IntrinsicsKt. As regras do Detox não cobrem isso.
 */
const comRegrasDoKotlin = (config) =>
  withDangerousMod(config, [
    'android',
    async (c) => {
      fs.writeFileSync(path.join(c.modRequest.platformProjectRoot, 'app/proguard-detox.pro'), `# Gerado por plugins/com-detox.js (só no build E2E).
-keep class kotlin.** { *; }
-keep class kotlinx.coroutines.** { *; }
-dontwarn kotlin.**
-dontwarn kotlinx.coroutines.**
`);
      return c;
    },
  ]);

/** 3. O Detox precisa de um teste nativo "vazio" que ele mesmo dirige. */
const comClasseDeTeste = (config) =>
  withDangerousMod(config, [
    'android',
    async (c) => {
      const pacote = c.android?.package;
      if (!pacote) throw new Error('com-detox: defina android.package no app.json.');
      const pasta = path.join(c.modRequest.platformProjectRoot, 'app/src/androidTest/java', ...pacote.split('.'));
      fs.mkdirSync(pasta, { recursive: true });
      fs.writeFileSync(path.join(pasta, 'DetoxTest.java'), `package ${pacote};

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.filters.LargeTest;
import androidx.test.rule.ActivityTestRule;
import com.wix.detox.Detox;
import com.wix.detox.config.DetoxConfig;
import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Gerado por plugins/com-detox.js. Não edite: o prebuild recria. */
@RunWith(AndroidJUnit4.class)
@LargeTest
public class DetoxTest {
    @Rule
    public ActivityTestRule<MainActivity> regra = new ActivityTestRule<>(MainActivity.class, false, false);

    @Test
    public void runDetoxTests() {
        DetoxConfig config = new DetoxConfig();
        config.idlePolicyConfig.masterTimeoutSec = 90;
        config.idlePolicyConfig.idleResourceTimeoutSec = 60;
        config.rnContextLoadTimeoutSec = BuildConfig.DEBUG ? 180 : 60;
        Detox.runTests(regra, config);
    }
}
`);
      return c;
    },
  ]);

/** 4. O Detox fala com o Node por HTTP local, e o app com a API do teste em 10.0.2.2. */
const comRedeDoEmulador = (config) => {
  const comArquivo = withDangerousMod(config, [
    'android',
    async (c) => {
      const pasta = path.join(c.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      fs.mkdirSync(pasta, { recursive: true });
      // Sem espaço antes do <?xml: o AAPT recusa.
      fs.writeFileSync(path.join(pasta, 'network_security_config.xml'), `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="false">10.0.2.2</domain>
    <domain includeSubdomains="false">localhost</domain>
  </domain-config>
</network-security-config>
`);
      return c;
    },
  ]);
  return withAndroidManifest(comArquivo, (c) => {
    AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults).$['android:networkSecurityConfig'] = '@xml/network_security_config';
    return c;
  });
};

/**
 * 5. Memória do Gradle. O R8 do release mais o dex do APK de teste estouram os
 * 2 GB que o Expo põe no gradle.properties (o primeiro build no CI caiu por isso).
 */
const comMemoriaDoGradle = (config) =>
  withGradleProperties(config, (c) => {
    const jvm = { type: 'property', key: 'org.gradle.jvmargs', value: '-Xmx6g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8' };
    c.modResults = c.modResults.filter((p) => !(p.type === 'property' && p.key === 'org.gradle.jvmargs'));
    c.modResults.push(jvm);
    return c;
  });

/** @param {import('expo/config').ExpoConfig} config */
module.exports = function comDetox(config) {
  return comMemoriaDoGradle(comRedeDoEmulador(comClasseDeTeste(comRegrasDoKotlin(comDetoxNoApp(comMavenDoDetox(config))))));
};
