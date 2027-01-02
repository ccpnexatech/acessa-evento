#!/usr/bin/env bash
# Instala o APK que vai para download num emulador vazio, abre e confere que a abertura apareceu.
# Uso: bash scripts/conferir-apk.sh caminho/do/app.apk
set -uo pipefail

APK="$1"
PACOTE=br.com.ccpnexatech.acessaevento

mostrar_falha() {
  echo "::error::$1"
  adb logcat -d -b crash | tail -80
  adb logcat -d | grep -iE 'AndroidRuntime|FATAL|DEBUG +:|linker|SoLoader|ReactNative|hermes' | tail -80
  exit 1
}

adb shell settings put global hide_error_dialogs 1
adb uninstall "$PACOTE" > /dev/null 2>&1
adb logcat -c
adb install -r "$APK" || mostrar_falha "O APK não instala"
adb shell monkey -p "$PACOTE" -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1

for _ in $(seq 1 20); do
  sleep 3
  adb shell uiautomator dump /sdcard/tela.xml > /dev/null 2>&1
  if adb shell cat /sdcard/tela.xml 2> /dev/null | grep -q 'Começar'; then
    adb shell pidof "$PACOTE" > /dev/null || mostrar_falha "O app fechou"
    echo "O app abriu e mostrou a abertura."
    exit 0
  fi
done
adb shell pidof "$PACOTE" > /dev/null && mostrar_falha "O app ficou aberto, mas a abertura não apareceu"
mostrar_falha "O app fechou ao abrir"
