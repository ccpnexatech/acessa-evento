package expo.modules.relogioconfiavel

import android.os.SystemClock
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

/**
 * Relógio que a pessoa não consegue mexer: tempo desde o boot, contando o
 * aparelho dormindo (elapsedRealtime), mais um id do boot atual. O JS ancora
 * isso na hora do servidor (ADR 0033).
 */
class RelogioConfiavelModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("RelogioConfiavel")

    // Síncrono: é uma leitura de relógio, mais barata que a ida e volta de uma Promise.
    Function("lerMarco") {
      mapOf(
        "decorridoMs" to SystemClock.elapsedRealtimeNanos() / 1_000_000.0,
        "boot" to idDoBoot(),
      )
    }
  }

  /** Muda a cada reinício: BOOT_COUNT (API 24+); se faltar, o boot_id do kernel. */
  private fun idDoBoot(): String {
    val contador = appContext.reactContext?.contentResolver?.let {
      Settings.Global.getInt(it, Settings.Global.BOOT_COUNT, -1)
    } ?: -1
    if (contador >= 0) return "android-boot-$contador"
    val kernel = runCatching { File("/proc/sys/kernel/random/boot_id").readText().trim() }.getOrNull()
    return if (kernel.isNullOrEmpty()) DESCONHECIDO else "android-$kernel"
  }

  companion object {
    const val DESCONHECIDO = "desconhecido"
  }
}
