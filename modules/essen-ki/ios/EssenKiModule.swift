import ExpoModulesCore
import Foundation
import ImageIO

#if canImport(FoundationModels)
import FoundationModels
#endif

/// Schickt ein Foto an Apples Sprachmodell auf dem iPhone. Nichts verlässt das Gerät.
/// Beide Funktionen werfen nie, sie melden Fehler als Daten, damit die App den genauen Grund zeigen kann.
public final class EssenKiModule: Module {
  public func definition() -> ModuleDefinition {
    Name("EssenKi")

    AsyncFunction("stand") { () -> [String: Any] in
      return Stand.jetzt()
    }

    AsyncFunction("lies") { (uri: String) -> [String: Any] in
      guard let url = URL(string: uri) else { return ["fehler": "Adresse nicht lesbar"] }
      do { return ["zeilen": try Texterkennung.lies(url)] } catch { return ["fehler": Fehlertext.alles(error)] }
    }

    AsyncFunction("erkenne") { (uri: String, namen: [String], gefaesse: [String], anleitung: String) async -> [String: Any] in
      let beginn = Date()
      var aus = Stand.jetzt()
      #if canImport(FoundationModels) && compiler(>=6.4)
      if #available(iOS 27.0, *) {
        do {
          let (json, tokens) = try await Erkennung.frage(uri: uri, namen: namen, gefaesse: gefaesse, anleitung: anleitung)
          aus["json"] = json
          aus["tokens"] = tokens
        } catch {
          aus["fehler"] = Fehlertext.kurz(error)
          aus["details"] = Fehlertext.alles(error)
        }
      } else {
        aus["fehler"] = "zu-alt"
      }
      #else
      aus["fehler"] = "ohne-sdk"
      #endif
      aus["ms"] = Int(Date().timeIntervalSince(beginn) * 1000)
      return aus
    }
  }
}

enum Stand {
  static func jetzt() -> [String: Any] {
    let v = ProcessInfo.processInfo.operatingSystemVersion
    var s: [String: Any] = [
      "ios": "\(v.majorVersion).\(v.minorVersion).\(v.patchVersion)",
      "region": Locale.current.region?.identifier ?? "?",
      "sprache": Locale.preferredLanguages.first ?? "?",
      "modell": "zu-alt",
    ]
    #if canImport(FoundationModels)
    if #available(iOS 26.0, *) {
      let m = SystemLanguageModel.default
      switch m.availability {
      case .available: s["modell"] = "bereit"
      case .unavailable(.deviceNotEligible): s["modell"] = "geraet"
      case .unavailable(.appleIntelligenceNotEnabled): s["modell"] = "aus"
      case .unavailable(.modelNotReady): s["modell"] = "laedt"
      case .unavailable(let grund): s["modell"] = "unbekannt: \(grund)"
      }
      s["deutsch"] = m.supportsLocale(Locale(identifier: "de_DE"))
      #if compiler(>=6.4)
      if #available(iOS 27.0, *) {
        s["bilder"] = m.capabilities.contains(.vision)
        s["kontext"] = m.contextSize
      }
      #endif
    }
    #endif
    return s
  }
}

enum Fehlertext {
  static func alles(_ error: Error) -> String {
    var zeilen: [String] = []
    var offen: [Error] = [error]
    var tiefe = 0
    while let e = offen.first, tiefe < 6 {
      offen.removeFirst()
      tiefe += 1
      let n = e as NSError
      zeilen.append("\(String(reflecting: type(of: e))) · \(n.domain) \(n.code)")
      zeilen.append(e.localizedDescription)
      zeilen.append(String(String(reflecting: e).prefix(700)))
      if let u = n.userInfo[NSUnderlyingErrorKey] as? Error { offen.append(u) }
      if let m = n.userInfo[NSMultipleUnderlyingErrorsKey] as? [Error] { offen.append(contentsOf: m) }
    }
    return zeilen.joined(separator: "\n")
  }

  static func kurz(_ error: Error) -> String {
    if error is CocoaError { return "bild" }
    #if canImport(FoundationModels) && compiler(>=6.4)
    if #available(iOS 27.0, *) {
      if let e = error as? SystemLanguageModel.Error {
        switch e {
        case .assetsUnavailable: return "modell-fehlt"
        @unknown default: return "modell"
        }
      }
      if let e = error as? LanguageModelError {
        switch e {
        case .contextSizeExceeded: return "zu-lang"
        case .rateLimited: return "gebremst"
        case .guardrailViolation, .refusal: return "abgelehnt"
        case .unsupportedCapability, .unsupportedTranscriptContent: return "keine-bilder"
        case .unsupportedGenerationGuide: return "schema"
        case .unsupportedLanguageOrLocale: return "sprache"
        case .timeout: return "zeit"
        @unknown default: return "modell"
        }
      }
    }
    #endif
    return "unbekannt"
  }
}

#if canImport(FoundationModels) && compiler(>=6.4)
@available(iOS 27.0, *)
enum Erkennung {
  /// namen: feste Lebensmittelliste. Leer heißt freie Antwort, das braucht weniger Platz im Modell.
  static func frage(uri: String, namen: [String], gefaesse: [String], anleitung: String) async throws -> (String, Int) {
    guard let url = URL(string: uri),
      let quelle = CGImageSourceCreateWithURL(url as CFURL, nil),
      let bild = CGImageSourceCreateImageAtIndex(quelle, 0, nil)
    else { throw CocoaError(.fileReadCorruptFile) }
    let info = CGImageSourceCopyPropertiesAtIndex(quelle, 0, nil) as? [CFString: Any]
    let lage = CGImagePropertyOrientation(rawValue: (info?[kCGImagePropertyOrientation] as? UInt32) ?? 1) ?? .up

    var felder = [
      DynamicGenerationSchema.Property(
        name: "gesehen", description: "Was auf dem Foto zu sehen ist, auf Deutsch, ein bis drei Wörter",
        schema: DynamicGenerationSchema(type: String.self))
    ]
    if !namen.isEmpty {
      felder.append(
        DynamicGenerationSchema.Property(
          name: "lebensmittel", description: "Der Eintrag, der genau dazu passt, sonst der letzte Eintrag",
          schema: DynamicGenerationSchema(name: "Lebensmittel", anyOf: namen)))
    }
    felder.append(
      DynamicGenerationSchema.Property(
        name: "gefaess", description: "Bei Getränken das Gefäß. Kleine Flasche: kurz und gedrungen, etwa 0,33 Liter. Große Flasche: hoch und schlank, ab 0,5 Liter.",
        schema: DynamicGenerationSchema(name: "Gefaess", anyOf: gefaesse)))
    let teil = DynamicGenerationSchema(name: "Teil", properties: felder)
    let wurzel = DynamicGenerationSchema(
      name: "Mahlzeit",
      properties: [
        DynamicGenerationSchema.Property(
          name: "teile", description: "Jedes sichtbare Lebensmittel und Getränk genau einmal. Leer, wenn kein Essen zu sehen ist.",
          schema: DynamicGenerationSchema(arrayOf: teil, minimumElements: 0, maximumElements: 6))
      ])
    let schema = try GenerationSchema(root: wurzel, dependencies: [])
    let sitzung = LanguageModelSession(model: SystemLanguageModel.default, instructions: anleitung)
    let anhang = Attachment(bild, orientation: lage)
    let frage = Prompt {
      "Welche Lebensmittel und Getränke sind auf diesem Foto im Vordergrund?"
      anhang
    }
    let antwort = try await sitzung.respond(to: frage, schema: schema, options: GenerationOptions(samplingMode: .greedy, maximumResponseTokens: 400))
    return (antwort.content.jsonString, antwort.usage.input.totalTokenCount)
  }
}
#endif
