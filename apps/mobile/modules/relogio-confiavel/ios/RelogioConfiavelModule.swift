import Darwin
import ExpoModulesCore

/// Relógio que a pessoa não consegue mexer: tempo desde o boot, contando o
/// aparelho dormindo (CLOCK_MONOTONIC no Darwin continua durante o sono),
/// mais um id do boot atual. O JS ancora isso na hora do servidor (ADR 0033).
public class RelogioConfiavelModule: Module {
  static let desconhecido = "desconhecido"

  public func definition() -> ModuleDefinition {
    Name("RelogioConfiavel")

    // Síncrono: é uma leitura de relógio, mais barata que a ida e volta de uma Promise.
    Function("lerMarco") { () -> [String: Any] in
      return [
        "decorridoMs": Double(clock_gettime_nsec_np(CLOCK_MONOTONIC)) / 1_000_000.0,
        "boot": RelogioConfiavelModule.idDoBoot()
      ]
    }
  }

  /// UUID da sessão de boot do kernel: muda a cada reinício e não depende da hora do aparelho.
  static func idDoBoot() -> String {
    var tamanho = 0
    guard sysctlbyname("kern.bootsessionuuid", nil, &tamanho, nil, 0) == 0, tamanho > 1 else {
      return desconhecido
    }
    var buffer = [UInt8](repeating: 0, count: tamanho)
    guard sysctlbyname("kern.bootsessionuuid", &buffer, &tamanho, nil, 0) == 0 else {
      return desconhecido
    }
    let bytes = buffer.prefix { $0 != 0 }
    let uuid = String(decoding: bytes, as: UTF8.self)
    return uuid.isEmpty ? desconhecido : "ios-\(uuid)"
  }
}
